import type { Credits } from '@/features/credit';
import type { CreditFollowEntry, CreditFollowGroups } from '@/features/library/types/creditFollow';
import { pickKeyCrew } from './pickKeyCrew';

const trimmedText = (value: string | null | undefined): string => (value ?? '').trim();

/**
 * TMDB sends `null` for `profile_path` on plenty of people, and occasionally an
 * empty `character`, so read every field defensively before trimming — a single
 * null path must not take the whole cast list down.
 */
const trimmedPath = (value: string | null | undefined): string | null => {
  const trimmed = trimmedText(value);
  return trimmed || null;
};

/**
 * Turns a title's credits into follow rows. Cast keeps its character label; crew is
 * narrowed to the key jobs, one row per person, labelled by their job.
 */
export const buildCreditFollowGroups = (credits: Credits): CreditFollowGroups => ({
  cast: credits.cast.map(
    (member): CreditFollowEntry => ({
      person: {
        tmdbId: member.id,
        name: member.name,
        profilePath: trimmedPath(member.profilePath),
        department: trimmedText(member.knownForDepartment) || 'Acting',
      },
      role: trimmedText(member.character) || 'Cast',
    }),
  ),
  crew: pickKeyCrew(credits.crew).map(
    (member): CreditFollowEntry => ({
      person: {
        tmdbId: member.id,
        name: member.name,
        profilePath: trimmedPath(member.profilePath),
        department: trimmedText(member.department) || trimmedText(member.job) || 'Crew',
      },
      role: trimmedText(member.job),
    }),
  ),
});
