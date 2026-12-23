import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';

const mocks = vi.hoisted(() => ({
  deleteAccount: vi.fn(),
  signOut: vi.fn(),
}));

vi.mock('@/features/user/actions/deleteAccount', () => ({
  deleteAccount: mocks.deleteAccount,
}));
vi.mock('next-auth/react', () => ({
  signOut: mocks.signOut,
}));
vi.mock('react-hot-toast', () => ({
  default: { custom: vi.fn(), dismiss: vi.fn() },
}));

import { ProfileSettingsDanger } from './ProfileSettingsDanger';

describe('ProfileSettingsDanger', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.deleteAccount.mockResolvedValue({ success: true });
    mocks.signOut.mockResolvedValue(undefined);
  });

  it('keeps the destructive button locked until the handle is retyped exactly', async () => {
    render(<ProfileSettingsDanger confirmationTarget="demo" />);

    fireEvent.click(screen.getByRole('button', { name: 'Delete account' }));
    const confirm = await screen.findByRole('button', { name: 'Delete my account' });
    expect(confirm).toBeDisabled();

    const field = screen.getByLabelText(/Type demo to confirm/);
    fireEvent.change(field, { target: { value: 'someone-else' } });
    expect(confirm).toBeDisabled();

    fireEvent.change(field, { target: { value: 'Demo' } });
    expect(confirm).toBeEnabled();
  });

  it('deletes and signs out after confirmation', async () => {
    render(<ProfileSettingsDanger confirmationTarget="demo" />);

    fireEvent.click(screen.getByRole('button', { name: 'Delete account' }));
    fireEvent.change(await screen.findByLabelText(/Type demo to confirm/), {
      target: { value: 'demo' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Delete my account' }));

    await waitFor(() => expect(mocks.deleteAccount).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(mocks.signOut).toHaveBeenCalledWith({ redirectTo: '/login' }));
  });

  it('stays on the page and shows the server error when deletion fails', async () => {
    mocks.deleteAccount.mockResolvedValue({
      success: false,
      error: 'Could not delete your account. Please try again.',
    });
    render(<ProfileSettingsDanger confirmationTarget="demo" />);

    fireEvent.click(screen.getByRole('button', { name: 'Delete account' }));
    fireEvent.change(await screen.findByLabelText(/Type demo to confirm/), {
      target: { value: 'demo' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Delete my account' }));

    expect(
      await screen.findByText('Could not delete your account. Please try again.'),
    ).toBeInTheDocument();
    expect(mocks.signOut).not.toHaveBeenCalled();
  });
});
