import { getGradientForTitle } from '@/shared/lib/getGradientForTitle';
import { buildTmdbImageSrc, isTmdbImageSegmentSize } from '@/shared/lib/tmdbImagePath';
import type { TmdbImageSize, TmdbImageType } from '@/infra/tmdb/types';

/**
 * The URL an `<img>` renders for a TMDB path.
 *
 * Every poster goes through the first-party route (`/api/images/<size>/<file>`),
 * unconditionally. Two independent failures proved that choosing the URL from a
 * build-time env var does not work:
 *
 *  - `image.tmdb.org` is blocked at the network level in Iran. A direct URL does
 *    not load, full stop — and a production environment without the proxy variable
 *    took exactly that branch, so every poster fell back to the monogram while the
 *    API (a server-side fetch) kept working.
 *  - A browser-side request to a third-party proxy is not reliable on the same
 *    network: measured here, `https://wsrv.nl/...` hung as an `<img>` for 20s+
 *    while the identical URL returned 200 in 0.4s from `curl`.
 *
 * Routing through our own origin takes both hosts out of the browser's path. The
 * route decides its upstream on the server (configured proxy, then the CDN), so the
 * client never has to know which network it is running on.
 */
export const getTmdbImageUrl = (
  path: string | null | undefined,
  type: TmdbImageType = 'poster',
  size?: TmdbImageSize,
): string | null => {
  if (!path) return null;
  const defaultSize = type === 'poster' ? 'w500' : type === 'backdrop' ? 'w1280' : 'w185';
  const selectedSize = size ?? defaultSize;
  try {
    if (!isTmdbImageSegmentSize(selectedSize)) return null;
    return buildTmdbImageSrc(selectedSize, path.replace(/^\//, ''));
  } catch {
    return null;
  }
};

export const getPosterPlaceholderColor = (title: string): string => {
  const safeTitle = typeof title === 'string' && title ? title : 'untitled';
  return getGradientForTitle(safeTitle) ?? 'from-zinc-800 to-zinc-900';
};
