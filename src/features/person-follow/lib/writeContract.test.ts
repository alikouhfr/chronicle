import { describe, expect, it } from 'vitest';
import { parsePersonFollowSnapshot } from './writeContract';

describe('parsePersonFollowSnapshot', () => {
  it('accepts a complete snapshot and normalises optional fields', () => {
    expect(
      parsePersonFollowSnapshot({
        tmdbId: 123,
        name: ' Pedro Pascal ',
        profilePath: '/p.jpg',
        department: 'Acting',
      }),
    ).toEqual({
      ok: true,
      value: { tmdbId: 123, name: 'Pedro Pascal', profilePath: '/p.jpg', department: 'Acting' },
    });

    expect(
      parsePersonFollowSnapshot({ tmdbId: 4, name: 'Denis Villeneuve', profilePath: '', department: '' }),
    ).toEqual({
      ok: true,
      value: { tmdbId: 4, name: 'Denis Villeneuve', profilePath: null, department: null },
    });
  });

  it('rejects a missing or non-positive id', () => {
    expect(parsePersonFollowSnapshot({ tmdbId: 0, name: 'X' }).ok).toBe(false);
    expect(parsePersonFollowSnapshot({ tmdbId: -3, name: 'X' }).ok).toBe(false);
    expect(parsePersonFollowSnapshot({ tmdbId: 1.5, name: 'X' }).ok).toBe(false);
    expect(parsePersonFollowSnapshot({ name: 'X' }).ok).toBe(false);
    expect(parsePersonFollowSnapshot(null).ok).toBe(false);
    expect(parsePersonFollowSnapshot([]).ok).toBe(false);
  });

  it('rejects an empty or oversized name', () => {
    expect(parsePersonFollowSnapshot({ tmdbId: 1, name: '   ' }).ok).toBe(false);
    expect(parsePersonFollowSnapshot({ tmdbId: 1, name: 'x'.repeat(121) }).ok).toBe(false);
  });

  it('rejects a portrait path that is not a TMDB image filename', () => {
    expect(parsePersonFollowSnapshot({ tmdbId: 1, name: 'X', profilePath: '/evil.svg' }).ok).toBe(false);
    expect(parsePersonFollowSnapshot({ tmdbId: 1, name: 'X', profilePath: 'javascript:alert(1)' }).ok).toBe(false);
    expect(parsePersonFollowSnapshot({ tmdbId: 1, name: 'X', profilePath: '/../etc/passwd.jpg' }).ok).toBe(false);
  });

  it('rejects an oversized department', () => {
    expect(parsePersonFollowSnapshot({ tmdbId: 1, name: 'X', department: 'd'.repeat(61) }).ok).toBe(false);
  });
});
