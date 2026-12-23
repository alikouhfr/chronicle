import { describe, expect, it } from 'vitest';
import type { Credits } from '@/features/credit';
import { buildCreditFollowGroups } from './creditFollowEntries';

/**
 * Real TMDB credit payloads are not fully populated: `profile_path` is null for
 * many people and a character can be an empty string. The follow rows must null
 * and blank safely rather than throwing out of `.trim()`.
 */
const nullableCredits = {
  cast: [
    {
      id: 501,
      name: 'Timothee Chalamet',
      order: 0,
      character: ' ',
      profilePath: null,
      knownForDepartment: 'Acting',
    },
    {
      id: 502,
      name: 'Zendaya',
      order: 1,
      character: 'Chani',
      profilePath: '/zendaya.jpg',
      knownForDepartment: 'Acting',
    },
  ],
  crew: [
    {
      id: 601,
      name: 'Denis Villeneuve',
      job: 'Director',
      profilePath: null,
      department: 'Directing',
    },
  ],
} as unknown as Credits;

describe('buildCreditFollowGroups', () => {
  it('survives null profile paths and blank characters', () => {
    const groups = buildCreditFollowGroups(nullableCredits);

    expect(groups.cast).toHaveLength(2);
    expect(groups.cast[0]?.person.profilePath).toBeNull();
    expect(groups.cast[0]?.role).toBe('Cast');
    expect(groups.cast[1]?.person.profilePath).toBe('/zendaya.jpg');
    expect(groups.crew[0]?.person.profilePath).toBeNull();
    expect(groups.crew[0]?.person.department).toBe('Directing');
    expect(groups.crew[0]?.role).toBe('Director');
  });
});
