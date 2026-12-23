import 'server-only';

import { prisma } from '@/infra/db/prisma';
import type { FollowedPersonEntry } from '@/features/person-follow/types/personFollow';

/** Which of these people the viewer already follows, for a title's cast/crew list. */
export const getPersonFollowedIds = async (
  userId: string | null,
  personTmdbIds: readonly number[],
): Promise<number[]> => {
  if (!userId) return [];
  const ids = [...new Set(personTmdbIds.filter((id) => Number.isInteger(id) && id > 0))];
  if (ids.length === 0) return [];

  const rows = await prisma.personFollow.findMany({
    where: { userId, personTmdbId: { in: ids } },
    select: { personTmdbId: true },
  });

  return rows.map((row) => row.personTmdbId);
};

/** One person's follow state for the viewer, on the person page. */
export const getPersonFollowState = async (
  userId: string | null,
  personTmdbId: number,
): Promise<boolean> => {
  if (!userId || !Number.isInteger(personTmdbId) || personTmdbId <= 0) return false;

  const row = await prisma.personFollow.findUnique({
    where: { userId_personTmdbId: { userId, personTmdbId } },
    select: { id: true },
  });

  return Boolean(row);
};

/** The people an account follows, newest edge first, with the stored snapshot. */
export const listFollowedPeople = async (userId: string): Promise<FollowedPersonEntry[]> => {
  const rows = await prisma.personFollow.findMany({
    where: { userId },
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    select: {
      personTmdbId: true,
      name: true,
      profilePath: true,
      department: true,
      createdAt: true,
    },
  });

  return rows.map((row) => ({
    tmdbId: row.personTmdbId,
    name: row.name,
    profilePath: row.profilePath,
    department: row.department,
    followedAt: row.createdAt,
  }));
};

export const countPersonFollows = async (userId: string): Promise<number> =>
  prisma.personFollow.count({ where: { userId } });
