'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { clsx } from 'clsx';
import { IconUserCheck, IconUserPlus } from '@tabler/icons-react';
import { togglePersonFollow } from '@/features/person-follow/actions/togglePersonFollow';
import { PERSON_FOLLOW_COPY } from '@/features/person-follow/constants';
import type { PersonFollowButtonProps } from '@/features/person-follow/types/personFollowButton';
import { toastError } from '@/shared/lib/toast';
import { Button } from '@/shared/ui/Button';

/**
 * One person follow control, shared by the person page and every cast/crew row.
 *
 * The state follows the server's answer, never the click: a failed request leaves
 * the label where it was and surfaces the exact error. `router.refresh()` after a
 * success re-renders the surrounding server surfaces (following counts, the
 * following list) from the database instead of duplicating counts here.
 */
export const PersonFollowButton = ({
  person,
  initialFollowing,
  size = 'md',
  variant = 'primary',
  className,
}: PersonFollowButtonProps) => {
  const inline = variant === 'inline';
  const router = useRouter();
  const [following, setFollowing] = useState(initialFollowing);
  const [pending, startTransition] = useTransition();

  const toggle = (): void => {
    startTransition(async () => {
      const result = await togglePersonFollow(person);

      if (!result.success || result.following === undefined) {
        toastError(result.error, PERSON_FOLLOW_COPY.failureError);
        return;
      }

      setFollowing(result.following);
      router.refresh();
    });
  };

  return (
    <Button
      type="button"
      variant={inline ? (following ? 'outline' : 'soft') : following ? 'outline' : 'solid'}
      tone={following ? 'neutral' : 'accent'}
      size={size}
      onClick={toggle}
      disabled={pending}
      aria-busy={pending}
      aria-pressed={following}
      aria-label={
        following ? `Unfollow ${person.name}` : `Follow ${person.name}`
      }
      icon={
        following ? (
          <IconUserCheck size={13} aria-hidden />
        ) : (
          <IconUserPlus size={13} aria-hidden />
        )
      }
      className={clsx(inline && 'min-w-[5.25rem]', className)}
    >
      {following ? PERSON_FOLLOW_COPY.following : PERSON_FOLLOW_COPY.follow}
    </Button>
  );
};
