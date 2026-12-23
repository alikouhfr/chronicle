'use client';

import { useState, useTransition } from 'react';
import { signOut } from 'next-auth/react';
import { IconTrash } from '@tabler/icons-react';
import { deleteAccount } from '@/features/user/actions/deleteAccount';
import { PROFILE_SETTINGS_COPY } from '@/features/user/constants';
import type { ProfileSettingsDangerProps } from '@/features/user/types/profileSettingsDanger';
import { toastError } from '@/shared/lib/toast';
import { Button } from '@/shared/ui/Button';
import { ConfirmDialog } from '@/shared/ui/ConfirmDialog';
import { Input } from '@/shared/ui/Input';

/**
 * The account-deletion control: a danger row that opens a confirmation the user
 * must unlock by retyping their handle (or email). The confirm button stays
 * disabled until the typed value matches, so a single stray click cannot destroy
 * an account; on success the deleted session is signed out and sent to sign-in.
 */
export const ProfileSettingsDanger = ({ confirmationTarget }: ProfileSettingsDangerProps) => {
  const copy = PROFILE_SETTINGS_COPY.danger;
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const matches = typed.trim().toLowerCase() === confirmationTarget.trim().toLowerCase();

  const close = (): void => {
    if (pending) return;
    setOpen(false);
    setTyped('');
    setError(null);
  };

  const confirm = (): void => {
    if (!matches || pending) return;
    setError(null);

    startTransition(async () => {
      const result = await deleteAccount();

      if (!result.success) {
        setError(result.error ?? copy.failure);
        toastError(result.error, copy.failure);
        return;
      }

      await signOut({ redirectTo: '/login' });
    });
  };

  return (
    <div className="space-y-4">
      <div className="border-danger/30 bg-danger-soft rounded-card border p-4">
        <p className="text-danger text-sm leading-relaxed font-semibold">{copy.body}</p>
      </div>

      <Button
        type="button"
        variant="outline"
        tone="danger"
        size="md"
        icon={<IconTrash size={14} aria-hidden />}
        onClick={() => setOpen(true)}
      >
        {copy.button}
      </Button>

      <ConfirmDialog
        open={open}
        title={copy.dialogTitle}
        description={copy.dialogBody}
        confirmLabel={pending ? copy.deletingLabel : copy.confirmLabel}
        cancelLabel={copy.cancelLabel}
        pending={pending}
        confirmDisabled={!matches}
        leaving={false}
        onCancel={close}
        onConfirm={confirm}
        icon={IconTrash}
      >
        <div className="space-y-2">
          <label
            htmlFor="delete-account-confirm"
            className="text-ink-secondary block text-xs font-semibold"
          >
            {copy.confirmHintPrefix}{' '}
            <span className="text-ink font-mono">{confirmationTarget}</span>{' '}
            {copy.confirmHintSuffix}
          </label>
          <Input
            id="delete-account-confirm"
            type="text"
            value={typed}
            onChange={(event) => {
              setTyped(event.target.value);
              setError(null);
            }}
            placeholder={copy.confirmPlaceholder}
            autoComplete="off"
            size="md"
            variant="raised"
            invalid={Boolean(error)}
            disabled={pending}
          />
          {error ? (
            <p role="alert" className="text-danger text-xs">
              {error}
            </p>
          ) : null}
        </div>
      </ConfirmDialog>
    </div>
  );
};
