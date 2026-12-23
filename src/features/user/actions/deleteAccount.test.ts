import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  findUnique: vi.fn(),
  removeUser: vi.fn(),
  removeFile: vi.fn(),
  requireUserId: vi.fn(),
}));

vi.mock('@/infra/db/prisma', () => ({
  prisma: { user: { findUnique: mocks.findUnique, delete: mocks.removeUser } },
}));
vi.mock('@/infra/tmdb/forUser', () => ({ requireUserId: mocks.requireUserId }));
vi.mock('@/infra/storage/storage', () => ({
  getCommentStorage: () => ({ remove: mocks.removeFile }),
}));

import { deleteAccount } from '@/features/user/actions/deleteAccount';

const AVATAR_URL = '/api/profile/avatar/user-1/1700000000-abcd1234.jpg';

describe('deleteAccount', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.requireUserId.mockResolvedValue('user-1');
    mocks.findUnique.mockResolvedValue({ id: 'user-1', image: AVATAR_URL });
    mocks.removeUser.mockResolvedValue({ id: 'user-1' });
    mocks.removeFile.mockResolvedValue(undefined);
  });

  it('requires a signed-in account', async () => {
    mocks.requireUserId.mockRejectedValue(new Error('Unauthorized'));

    const result = await deleteAccount();

    expect(result.success).toBe(false);
    expect(result.error).toBe('You must be signed in to delete your account.');
    expect(mocks.removeUser).not.toHaveBeenCalled();
  });

  it('deletes the signed-in row only, then removes the portrait object', async () => {
    const result = await deleteAccount();

    expect(result).toEqual({ success: true });
    expect(mocks.findUnique).toHaveBeenCalledWith({
      where: { id: 'user-1' },
      select: { id: true, image: true },
    });
    expect(mocks.removeUser).toHaveBeenCalledWith({ where: { id: 'user-1' } });
    expect(mocks.removeFile).toHaveBeenCalledWith('avatars/user-1/1700000000-abcd1234.jpg');
  });

  it('keeps the deletion successful when the portrait object cannot be removed', async () => {
    mocks.removeFile.mockRejectedValue(new Error('storage down'));

    const result = await deleteAccount();

    expect(result).toEqual({ success: true });
    expect(mocks.removeUser).toHaveBeenCalledWith({ where: { id: 'user-1' } });
  });

  it('reports a failed delete without claiming success', async () => {
    mocks.removeUser.mockRejectedValue(new Error('db down'));

    const result = await deleteAccount();

    expect(result.success).toBe(false);
    expect(result.error).toBe('Could not delete your account. Please try again.');
    expect(mocks.removeFile).not.toHaveBeenCalled();
  });

  it('does not delete anything for an account that no longer exists', async () => {
    mocks.findUnique.mockResolvedValue(null);

    const result = await deleteAccount();

    expect(result.success).toBe(false);
    expect(mocks.removeUser).not.toHaveBeenCalled();
  });
});
