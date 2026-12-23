import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  findUnique: vi.fn(),
  create: vi.fn(),
  remove: vi.fn(),
  requireUserId: vi.fn(),
}));

vi.mock('@/infra/db/prisma', () => ({
  prisma: {
    personFollow: {
      findUnique: mocks.findUnique,
      create: mocks.create,
      delete: mocks.remove,
    },
  },
}));
vi.mock('@/infra/tmdb/forUser', () => ({ requireUserId: mocks.requireUserId }));

import { togglePersonFollow } from '@/features/person-follow/actions/togglePersonFollow';

const snapshot = {
  tmdbId: 9,
  name: 'Denis Villeneuve',
  profilePath: '/d.jpg',
  department: 'Directing',
};

describe('togglePersonFollow', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.requireUserId.mockResolvedValue('user-1');
    mocks.findUnique.mockResolvedValue(null);
    mocks.create.mockResolvedValue({});
    mocks.remove.mockResolvedValue({});
  });

  it('requires a signed-in viewer', async () => {
    mocks.requireUserId.mockRejectedValue(new Error('Unauthorized'));

    const result = await togglePersonFollow(snapshot);

    expect(result.success).toBe(false);
    expect(result.error).toBe('You must be signed in to follow people.');
    expect(mocks.findUnique).not.toHaveBeenCalled();
  });

  it('rejects an invalid snapshot before touching the database', async () => {
    const result = await togglePersonFollow({ ...snapshot, tmdbId: -1 });

    expect(result.success).toBe(false);
    expect(mocks.findUnique).not.toHaveBeenCalled();
  });

  it('creates the edge when it does not exist, scoped to the viewer', async () => {
    const result = await togglePersonFollow(snapshot);

    expect(result).toEqual({ success: true, following: true });
    expect(mocks.create).toHaveBeenCalledWith({
      data: {
        userId: 'user-1',
        personTmdbId: 9,
        name: 'Denis Villeneuve',
        profilePath: '/d.jpg',
        department: 'Directing',
      },
    });
  });

  it('deletes the existing edge on a second toggle', async () => {
    mocks.findUnique.mockResolvedValue({ id: 'pf-1' });

    const result = await togglePersonFollow(snapshot);

    expect(result).toEqual({ success: true, following: false });
    expect(mocks.remove).toHaveBeenCalledWith({ where: { id: 'pf-1' } });
    expect(mocks.create).not.toHaveBeenCalled();
  });

  it('treats a unique race as already following (idempotent)', async () => {
    mocks.create.mockRejectedValue({ code: 'P2002' });

    const result = await togglePersonFollow(snapshot);

    expect(result).toEqual({ success: true, following: true });
  });
});
