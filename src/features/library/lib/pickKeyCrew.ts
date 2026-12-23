import type { Crew } from '@/features/credit';

/**
 * The crew jobs worth follow buttons on a title page, in credit order.
 *
 * TMDB returns dozens of crew rows (gaffers, assistants, sound mixers), most of
 * which nobody follows and which would push the cast off the card. These are the
 * roles a viewer actually looks for, one row per person (a director who also wrote
 * the film appears once, under the earlier role).
 */
export const KEY_CREW_JOBS = [
  'Director',
  'Screenplay',
  'Writer',
  'Producer',
  'Executive Producer',
  'Director of Photography',
  'Original Music Composer',
  'Editor',
  'Film Editor',
  'Casting',
  'Production Design',
] as const;

const KEY_CREW_LIMIT = 6;

export const pickKeyCrew = (crew: readonly Crew[]): Crew[] => {
  const seen = new Set<number>();
  const ranked = crew
    .map((member, index) => ({ member, rank: KEY_CREW_JOBS.indexOf(member.job as never), index }))
    .filter((entry) => entry.rank !== -1)
    .sort((a, b) => a.rank - b.rank || a.index - b.index);

  const picked: Crew[] = [];
  for (const { member } of ranked) {
    if (seen.has(member.id)) continue;
    seen.add(member.id);
    picked.push(member);
    if (picked.length >= KEY_CREW_LIMIT) break;
  }
  return picked;
};
