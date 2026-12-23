import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';

const mocks = vi.hoisted(() => ({
  toggle: vi.fn(),
  refresh: vi.fn(),
}));

vi.mock('@/features/person-follow/actions/togglePersonFollow', () => ({
  togglePersonFollow: mocks.toggle,
}));
vi.mock('next/navigation', () => ({
  useRouter: () => ({ refresh: mocks.refresh }),
}));
vi.mock('react-hot-toast', () => ({
  default: { custom: vi.fn(), dismiss: vi.fn() },
}));

import { PersonFollowButton } from './PersonFollowButton';
import type { PersonFollowSnapshot } from '@/features/person-follow/types/personFollow';

const person: PersonFollowSnapshot = {
  tmdbId: 123,
  name: 'Pedro Pascal',
  profilePath: '/p.jpg',
  department: 'Acting',
};

describe('PersonFollowButton', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('follows and reflects the server answer, then refreshes the page', async () => {
    mocks.toggle.mockResolvedValue({ success: true, following: true });
    render(<PersonFollowButton person={person} initialFollowing={false} />);

    const button = screen.getByRole('button', { name: 'Follow Pedro Pascal' });
    fireEvent.click(button);

    await waitFor(() => expect(screen.getByRole('button', { name: 'Unfollow Pedro Pascal' })).toBeTruthy());
    expect(screen.getByRole('button').textContent).toContain('Following');
    expect(screen.getByRole('button').getAttribute('aria-pressed')).toBe('true');
    expect(mocks.toggle).toHaveBeenCalledWith(person);
    expect(mocks.refresh).toHaveBeenCalledTimes(1);
  });

  it('keeps the old state when the write fails and surfaces the error', async () => {
    const toast = (await import('react-hot-toast')).default;
    mocks.toggle.mockResolvedValue({ success: false, error: 'Couldn’t update follow. Try again.' });
    render(<PersonFollowButton person={person} initialFollowing />);

    fireEvent.click(screen.getByRole('button', { name: 'Unfollow Pedro Pascal' }));

    await waitFor(() => expect(toast.custom).toHaveBeenCalled());
    expect(screen.getByRole('button', { name: 'Unfollow Pedro Pascal' })).toBeTruthy();
    expect(mocks.refresh).not.toHaveBeenCalled();
  });
});
