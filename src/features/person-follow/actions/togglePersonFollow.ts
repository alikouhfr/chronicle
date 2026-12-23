'use server';

import { prisma } from '@/infra/db/prisma';
import { requireUserId } from '@/infra/tmdb/forUser';
import { logError } from '@/infra/logging/logger';
import { parsePersonFollowSnapshot } from '@/features/person-follow/lib/writeContract';
import { PERSON_FOLLOW_COPY } from '@/features/person-follow/constants';
import type { TogglePersonFollowResult } from '@/features/person-follow/types/personFollow';

const isUniqueViolation = (error: unknown): boolean =>
  typeof error === 'object' && error !== null && (error as { code?: string }).code === 'P2002';

/**
 * Follow or unfollow one person. The existing edge decides the verb, so the
 * primary key makes a double-click a no-op in either direction; a unique-constraint
 * race is treated as "already following", the same idempotent outcome.
 */
export const togglePersonFollow = async (input: unknown): Promise<TogglePersonFollowResult> => {
  let userId: string;
  try {
    userId = await requireUserId();
  } catch {
    return { success: false, error: PERSON_FOLLOW_COPY.signedOutError };
  }

  const parsed = parsePersonFollowSnapshot(input);
  if (!parsed.ok) return { success: false, error: parsed.error };

  const { tmdbId, name, profilePath, department } = parsed.value;

  try {
    const existing = await prisma.personFollow.findUnique({
      where: { userId_personTmdbId: { userId, personTmdbId: tmdbId } },
      select: { id: true },
    });

    if (existing) {
      await prisma.personFollow.delete({ where: { id: existing.id } });
      return { success: true, following: false };
    }

    await prisma.personFollow.create({
      data: { userId, personTmdbId: tmdbId, name, profilePath, department },
    });
    return { success: true, following: true };
  } catch (error) {
    if (isUniqueViolation(error)) return { success: true, following: true };

    logError({ event: 'person.follow', action: 'togglePersonFollow', userId, error });
    return { success: false, error: PERSON_FOLLOW_COPY.failureError };
  }
};
