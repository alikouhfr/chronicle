'use server';

import { prisma } from '@/infra/db/prisma';
import { requireUserId } from '@/infra/tmdb/forUser';
import { logError } from '@/infra/logging/logger';
import { getCommentStorage } from '@/infra/storage/storage';
import { avatarKeyFromUrl } from '@/shared/lib/avatarKey';
import { PROFILE_SETTINGS_COPY } from '@/features/user/constants';
import type { DeleteAccountResult } from '@/features/user/types/deleteAccount';

/**
 * Permanently deletes the signed-in account.
 *
 * Every relation to `User` cascades (library, tracking, rewatch logs, notes,
 * reviews, mentions, reports, notifications, follows and person follows, OAuth
 * accounts, sessions), so the delete is one owner-scoped `user.delete` rather than
 * a hand-ordered tear-down that could miss a table. The portrait object is removed
 * best-effort afterwards: the row is already gone and an orphaned object is
 * collectable, so a storage failure must never resurrect a deleted account.
 */
export const deleteAccount = async (): Promise<DeleteAccountResult> => {
  let userId: string;
  try {
    userId = await requireUserId();
  } catch {
    return { success: false, error: PROFILE_SETTINGS_COPY.danger.signedOut };
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, image: true },
    });
    if (!user) {
      return { success: false, error: 'This account no longer exists.' };
    }

    const avatarKey = avatarKeyFromUrl(user.image);

    await prisma.user.delete({ where: { id: userId } });

    if (avatarKey) {
      await getCommentStorage()
        .remove(avatarKey)
        .catch((error: unknown) =>
          logError({ event: 'user.account.deleteAvatar', action: 'deleteAccount', userId, error }),
        );
    }

    return { success: true };
  } catch (error) {
    logError({ event: 'user.account.delete', action: 'deleteAccount', userId, error });
    return { success: false, error: PROFILE_SETTINGS_COPY.danger.failure };
  }
};
