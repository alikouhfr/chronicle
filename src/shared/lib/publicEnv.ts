/**
 * The only place that reads `NEXT_PUBLIC_*` values.
 *
 * No `server-only` here on purpose: these are inlined into the client bundle by
 * Next, and getters (not constants) keep tests that assign `process.env` after
 * import working.
 *
 * Artwork upstreams deliberately do not live here: the browser only ever requests
 * the same-origin image route, so the proxy/CDN choice is server configuration
 * (`infra/env.ts` → `tmdbImageProxyUrl`).
 */

const APP_URL_FALLBACK = 'http://localhost:3000';

const normalize = (value: string): string => value.replace(/\/$/, '');

export const publicEnv = {
  /** Canonical origin, with the localhost fallback applied. */
  get appUrl(): string {
    return normalize(process.env.NEXT_PUBLIC_APP_URL ?? APP_URL_FALLBACK);
  },

  /** The configured origin only — callers that prefer the request host need this. */
  get configuredAppUrl(): string | undefined {
    const value = process.env.NEXT_PUBLIC_APP_URL;
    return value ? normalize(value) : undefined;
  },
};
