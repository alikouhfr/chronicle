import { NextResponse } from 'next/server';
import { env } from '@/infra/env';
import { parseTmdbImageSegments } from '@/shared/lib/tmdbImagePath';
import { logWarn } from '@/infra/logging/logger';

/**
 * First-party artwork proxy.
 *
 * The browser never talks to TMDB or to a third-party image host: it asks this route
 * for `/api/images/<size>/<file>`, and the upstream fetch happens on the server.
 *
 * Two upstreams can serve the same file, and which one answers is decided here per
 * request, never at build time:
 *  - a configured image proxy (`TMDB_IMAGE_PROXY_URL`, legacy `NEXT_PUBLIC_` name),
 *    for networks where the CDN host itself is blocked;
 *  - TMDB's own CDN, which a deployment outside the filtered network reaches directly.
 *
 * The proxy is tried first when configured; if it fails (blocked, down, timed out,
 * non-image answer) the CDN is tried next, so a missing or stale proxy variable can
 * never take artwork down again.
 *
 * The route is deliberately narrow:
 *  - two segments, a size TMDB actually publishes and a hashed filename — anything
 *    else is a 404 before any socket opens (no open proxy, no path traversal);
 *  - a per-upstream deadline so a dead proxy costs a placeholder, not a hung page;
 *  - an 8MB ceiling and an `image/*` content-type check before streaming bytes back;
 *  - immutable caching, because a TMDB path is a content hash and can never change.
 */

const UPSTREAM_TIMEOUT_MS = 12_000;
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const CDN_BASE = 'https://image.tmdb.org/t/p';

const notFound = (): NextResponse => new NextResponse('Not found', { status: 404 });

const badGateway = (): NextResponse => new NextResponse('Image unavailable', { status: 502 });

type UpstreamOutcome =
  | { kind: 'ok'; body: ArrayBuffer; contentType: string }
  | { kind: 'unavailable' }
  | { kind: 'invalid' };

const loadUpstream = async (target: string): Promise<UpstreamOutcome> => {
  try {
    const response = await fetch(target, {
      cache: 'no-store',
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });
    if (!response.ok) return { kind: 'unavailable' };

    const contentType = response.headers.get('content-type') ?? '';
    if (!contentType.startsWith('image/')) return { kind: 'invalid' };

    const declaredLength = Number(response.headers.get('content-length') ?? 0);
    if (declaredLength > MAX_IMAGE_BYTES) return { kind: 'invalid' };

    const body = await response.arrayBuffer();
    if (body.byteLength === 0 || body.byteLength > MAX_IMAGE_BYTES) return { kind: 'invalid' };

    return { kind: 'ok', body, contentType };
  } catch (error) {
    logWarn({
      event: 'tmdbImageProxy.fetch',
      action: 'proxyImage',
      route: '/api/images/[...path]',
      error,
    });
    return { kind: 'unavailable' };
  }
};

const upstreamTargets = (upstreamPath: string): string[] => {
  const targets: string[] = [];
  const proxy = env.tmdbImageProxyUrl;
  if (proxy) {
    targets.push(`${proxy}/?url=${encodeURIComponent(`image.tmdb.org/t/p/${upstreamPath}`)}`);
  }
  targets.push(`${CDN_BASE}/${upstreamPath}`);
  return targets;
};

export const dynamic = 'force-dynamic';

export const GET = async (
  _request: Request,
  context: { params: Promise<{ path: string[] }> },
): Promise<NextResponse> => {
  const { path } = await context.params;
  const parsed = parseTmdbImageSegments(path);
  if (!parsed) return notFound();

  const upstreamPath = `${parsed.size}/${parsed.file}`;
  let sawInvalid = false;

  for (const target of upstreamTargets(upstreamPath)) {
    const outcome = await loadUpstream(target);
    if (outcome.kind === 'ok') {
      return new NextResponse(outcome.body, {
        status: 200,
        headers: {
          'Content-Type': outcome.contentType,
          'Content-Length': String(outcome.body.byteLength),
          'Cache-Control':
            'public, max-age=31536000, s-maxage=31536000, stale-while-revalidate=604800, immutable',
          'X-Content-Type-Options': 'nosniff',
        },
      });
    }
    if (outcome.kind === 'invalid') sawInvalid = true;
  }

  return sawInvalid ? badGateway() : notFound();
};
