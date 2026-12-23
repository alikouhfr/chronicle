import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { http, HttpResponse } from 'msw';
import { GET } from './route';
import { server } from '@/test/msw';

const callRoute = (path: string[]) =>
  GET(new Request('http://localhost/api/images'), { params: Promise.resolve({ path }) });

const imageResponse = (bytes = 3) =>
  new Response(new Uint8Array(bytes).fill(7), {
    status: 200,
    headers: { 'content-type': 'image/jpeg', 'content-length': String(bytes) },
  });

/** Counts real upstream requests that reached each host. */
let proxyCalls = 0;
let directCalls = 0;

const proxy = (respond: () => Response) =>
  http.get('https://images.weserv.nl/*', () => {
    proxyCalls += 1;
    return respond();
  });

const direct = (respond: () => Response) =>
  http.get('https://image.tmdb.org/*', () => {
    directCalls += 1;
    return respond();
  });

describe('GET /api/images/[...path]', () => {
  beforeEach(() => {
    proxyCalls = 0;
    directCalls = 0;
    vi.stubEnv('TMDB_IMAGE_PROXY_URL', '');
    vi.stubEnv('NEXT_PUBLIC_TMDB_IMAGE_PROXY_URL', 'https://images.weserv.nl');
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    server.use(proxy(() => imageResponse()), direct(() => imageResponse()));
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it('proxies a valid poster and marks it immutable', async () => {
    const response = await callRoute(['w500', 'abc.jpg']);

    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toBe('image/jpeg');
    expect(response.headers.get('cache-control')).toContain('immutable');
    expect(response.headers.get('x-content-type-options')).toBe('nosniff');
    expect(proxyCalls).toBe(1);
    expect(directCalls).toBe(0);
  });

  it('falls back to the CDN when the proxy fails, so a blocked proxy costs nothing', async () => {
    server.use(
      proxy(() => HttpResponse.error()),
      direct(() => imageResponse()),
    );

    const response = await callRoute(['w500', 'abc.jpg']);

    expect(response.status).toBe(200);
    expect(proxyCalls).toBe(1);
    expect(directCalls).toBe(1);
  });

  it('fetches the CDN directly when no proxy is configured (server outside the filtered network)', async () => {
    vi.stubEnv('TMDB_IMAGE_PROXY_URL', '');
    vi.stubEnv('NEXT_PUBLIC_TMDB_IMAGE_PROXY_URL', '');

    const response = await callRoute(['w500', 'abc.jpg']);

    expect(response.status).toBe(200);
    expect(proxyCalls).toBe(0);
    expect(directCalls).toBe(1);
  });

  it('404s an invalid path without opening a socket', async () => {
    expect((await callRoute(['w999', 'abc.jpg'])).status).toBe(404);
    expect((await callRoute(['w500', '../etc/passwd'])).status).toBe(404);
    expect((await callRoute(['w500', 'evil.svg'])).status).toBe(404);
    expect(proxyCalls).toBe(0);
    expect(directCalls).toBe(0);
  });

  it('502s an upstream that is not an image on both upstreams', async () => {
    const html = () =>
      new Response('<html>', {
        status: 200,
        headers: { 'content-type': 'text/html' },
      });
    server.use(proxy(html), direct(html));

    expect((await callRoute(['w500', 'abc.jpg'])).status).toBe(502);
  });

  it('502s an oversized body, by header and by actual bytes', async () => {
    const byHeader = () =>
      new Response(new Uint8Array(1), {
        status: 200,
        headers: { 'content-type': 'image/jpeg', 'content-length': String(9 * 1024 * 1024) },
      });
    server.use(proxy(byHeader), direct(byHeader));
    expect((await callRoute(['w500', 'abc.jpg'])).status).toBe(502);

    const byBytes = () =>
      new Response(new Uint8Array(9 * 1024 * 1024), {
        status: 200,
        headers: { 'content-type': 'image/jpeg' },
      });
    server.use(proxy(byBytes), direct(byBytes));
    expect((await callRoute(['w500', 'abc.jpg'])).status).toBe(502);
  });

  it('404s when every upstream fails or times out, so the placeholder stays', async () => {
    server.use(
      proxy(() => new Response('gone', { status: 404 })),
      direct(() => new Response('gone', { status: 404 })),
    );
    expect((await callRoute(['w500', 'abc.jpg'])).status).toBe(404);

    server.use(proxy(() => HttpResponse.error()), direct(() => HttpResponse.error()));
    expect((await callRoute(['w500', 'abc.jpg'])).status).toBe(404);
  });
});
