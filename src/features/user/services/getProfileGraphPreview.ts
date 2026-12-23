import 'server-only';

import { prisma } from '@/infra/db/prisma';
import { getTmdbImageUrl } from '@/infra/tmdb/images';
import { GRAPH_PREVIEW_LIMIT } from '@/features/user/constants';
import type {
  ProfileGraphPreview,
  ProfileGraphPreviewPerson,
} from '@/features/user/types/profileGraphPreview';

const PERSON = {
  select: { id: true, name: true, username: true, image: true },
} as const;

/**
 * The capped preview of both directions of one account's follow graph.
 *
 * The rail shows faces to make the counts legible; it never derives the count from
 * this list (see the type's note), and an empty graph simply renders no stack. The
 * following stack merges account edges with followed people (`person_follows`),
 * newest first, so a rail that reports "N following" shows the people the account
 * most recently followed rather than accounts only.
 */
export const getProfileGraphPreview = async (userId: string): Promise<ProfileGraphPreview> => {
  const [followers, accountFollowing, personFollowing] = await Promise.all([
    prisma.follow.findMany({
      where: { followingId: userId },
      orderBy: { createdAt: 'desc' },
      take: GRAPH_PREVIEW_LIMIT,
      select: { follower: PERSON },
    }),
    prisma.follow.findMany({
      where: { followerId: userId },
      orderBy: { createdAt: 'desc' },
      take: GRAPH_PREVIEW_LIMIT,
      select: { createdAt: true, following: PERSON },
    }),
    prisma.personFollow.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: GRAPH_PREVIEW_LIMIT,
      select: {
        personTmdbId: true,
        name: true,
        profilePath: true,
        department: true,
        createdAt: true,
      },
    }),
  ]);

  const mergedFollowing: Array<{ createdAt: Date; person: ProfileGraphPreviewPerson }> = [
    ...accountFollowing.map((row) => ({ createdAt: row.createdAt, person: row.following })),
    ...personFollowing.map((row) => ({
      createdAt: row.createdAt,
      person: {
        id: `person-${row.personTmdbId}`,
        name: row.name,
        username: row.department,
        image: getTmdbImageUrl(row.profilePath, 'avatar', 'w185'),
      },
    })),
  ].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

  return {
    followers: followers.map((row) => row.follower),
    following: mergedFollowing.slice(0, GRAPH_PREVIEW_LIMIT).map((entry) => entry.person),
  };
};
