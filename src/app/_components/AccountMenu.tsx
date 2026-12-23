'use client';

import { useRouter } from 'next/navigation';
import { signOut } from 'next-auth/react';
import { IconLogout, IconSettings, IconUser } from '@tabler/icons-react';
import { ThemeToggle } from '@/app/_components/ThemeToggle';
import type { AccountMenuProps } from '@/app/_components/types/accountMenu';
import { Avatar } from '@/shared/ui/Avatar';
import { Dropdown } from '@/shared/ui/Dropdown';
import { DropdownItem } from '@/shared/ui/DropdownItem';

/**
 * The account control: one avatar trigger, one panel.
 *
 * Identity first, then the two account destinations, the appearance switch and
 * sign-out — "Notes" is already a primary tab, so repeating it here would make the
 * menu look like a second navigation. The rows are the shared `DropdownItem`, so
 * the keyboard contract (arrows, Home/End, Escape back to the trigger) is the
 * product's one menu contract rather than a second implementation.
 */
export const AccountMenu = ({ displayName, username, image, initialTheme }: AccountMenuProps) => {
  const router = useRouter();
  const profileHref = username ? `/user/${username}` : '/settings/profile';

  return (
    <Dropdown
      label="Account"
      triggerLabel="Account menu"
      trigger={
        <span className="pointer-events-none inline-flex">
          <Avatar name={displayName} image={image} size="md" />
        </span>
      }
      triggerClassName="relative size-9 min-h-0 min-w-0 gap-0 rounded-pill border border-line bg-surface-raised p-0 hover:border-line-strong after:absolute after:-inset-1 after:content-['']"
      className="w-64 p-1.5"
    >
      <div className="border-line border-b px-2.5 pt-2 pb-2.5">
        <p className="text-ink tracking-compact truncate text-sm font-bold">{displayName}</p>
        {username ? (
          <p className="text-ink-muted font-mono text-micro mt-0.5">@{username}</p>
        ) : null}
      </div>

      <div role="separator" aria-hidden className="bg-line my-1.5 h-px" />
      {username ? (
        <DropdownItem icon={IconUser} onSelect={() => router.push(profileHref)}>
          Profile
        </DropdownItem>
      ) : null}
      <DropdownItem icon={IconSettings} onSelect={() => router.push('/settings/profile')}>
        Settings
      </DropdownItem>
      <div role="separator" aria-hidden className="bg-line my-1.5 h-px" />

      <p className="text-ink-subtle tracking-label text-micro px-2.5 pt-0.5 pb-1 font-semibold uppercase">
        Appearance
      </p>
      <ThemeToggle variant="menu" initialTheme={initialTheme} />
      <div role="separator" aria-hidden className="bg-line my-1.5 h-px" />

      <DropdownItem
        tone="danger"
        icon={IconLogout}
        onSelect={() => {
          void signOut({ redirectTo: '/login' });
        }}
      >
        Sign out
      </DropdownItem>
    </Dropdown>
  );
};
