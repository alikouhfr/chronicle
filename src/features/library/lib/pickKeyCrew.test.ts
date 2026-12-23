import { describe, expect, it } from 'vitest';
import { pickKeyCrew } from './pickKeyCrew';
import type { Crew } from '@/features/credit';

const crew = (id: number, job: string, name = `Crew ${id}`): Crew => ({
  id,
  job,
  name,
  profilePath: `/p${id}.jpg`,
  department: 'Directing',
});

describe('pickKeyCrew', () => {
  it('keeps only key jobs, ranked in the documented order and deduped by person', () => {
    const picked = pickKeyCrew([
      crew(1, 'Gaffer'),
      crew(2, 'Original Music Composer'),
      crew(3, 'Director'),
      crew(3, 'Writer'),
      crew(4, 'Producer'),
      crew(5, 'Sound Mixer'),
    ]);

    expect(picked.map((member) => member.id)).toEqual([3, 4, 2]);
    expect(picked[0]?.job).toBe('Director');
  });

  it('caps the crew rail at six people', () => {
    const picked = pickKeyCrew([
      crew(1, 'Director'),
      crew(2, 'Writer'),
      crew(3, 'Producer'),
      crew(4, 'Executive Producer'),
      crew(5, 'Editor'),
      crew(6, 'Casting'),
      crew(7, 'Production Design'),
    ]);

    expect(picked).toHaveLength(6);
    expect(picked.map((member) => member.id)).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it('returns nothing for a crew list with no key jobs', () => {
    expect(pickKeyCrew([crew(1, 'Gaffer'), crew(2, 'Best Boy')])).toEqual([]);
  });
});
