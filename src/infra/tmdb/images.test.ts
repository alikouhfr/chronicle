import { describe, expect, it } from 'vitest';
import { getTmdbImageUrl } from './images';

describe('getTmdbImageUrl', () => {
  it('returns a same-origin image route path for every poster', () => {
    // Same-origin on purpose: neither image.tmdb.org nor a third-party proxy may be
    // addressed by the browser, because both were measured to fail from Iran. The
    // route decides its upstream server-side instead of the URL builder deciding it
    // from a build-time env var.
    expect(getTmdbImageUrl('/abc.jpg', 'poster', 'w500')).toBe('/api/images/w500/abc.jpg');
    expect(getTmdbImageUrl('/abc.jpg', 'backdrop', 'w1280')).toBe('/api/images/w1280/abc.jpg');
    expect(getTmdbImageUrl('/abc.jpg', 'avatar')).toBe('/api/images/w185/abc.jpg');
  });

  it('strips a leading slash, so a TMDB path never produces a double slash', () => {
    expect(getTmdbImageUrl('abc.jpg', 'poster', 'w500')).toBe('/api/images/w500/abc.jpg');
  });

  it('refuses a size the image route would 404', () => {
    expect(getTmdbImageUrl('/abc.jpg', 'poster', 'w999' as never)).toBeNull();
  });

  it('is null without a path', () => {
    expect(getTmdbImageUrl(null)).toBeNull();
    expect(getTmdbImageUrl(undefined)).toBeNull();
    expect(getTmdbImageUrl('')).toBeNull();
  });
});
