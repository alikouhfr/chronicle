'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { IconBell } from '@tabler/icons-react';
import { AccountMenu } from '@/app/_components/AccountMenu';
import { SearchCommandPalette } from '@/app/_components/SearchCommandPalette';
import { SearchPaletteTrigger } from '@/app/_components/SearchPaletteTrigger';
import { ThemeToggle } from '@/app/_components/ThemeToggle';
import type { HeaderActionsProps } from '@/app/_components/types/header';
import { MAX_UNREAD_BADGE } from '@/features/notifications';
import { ButtonLink } from '@/shared/ui/ButtonLink';

/**
 * Interactive account actions.
 *
 * Search owns the header's primary slot; Notifications became its own page and keeps
 * a bell icon with the unread count in its accessible name. The avatar opens the
 * account menu (profile, notes, settings, appearance, sign out).
 *
 * ⌘K is bound inside the palette, so the shortcut works wherever this header mounts.
 */
export const HeaderActions = ({
  isAuthenticated,
  theme,
  user,
  unreadCount,
}: HeaderActionsProps) => {
  const [paletteOpen, setPaletteOpen] = useState(false);

  // ⌘K lives here, not in the dialog: the dialog is unmounted when closed, so a
  // shortcut bound inside it could only ever close an already-open palette.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setPaletteOpen((current) => !current);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  const unreadLabel = unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications';
  const badgeLabel = unreadCount > MAX_UNREAD_BADGE ? `${MAX_UNREAD_BADGE}+` : String(unreadCount);

  return (
    <div className="flex items-center gap-2 md:gap-1.5">
      {isAuthenticated ? (
        <>
          <SearchPaletteTrigger onOpen={() => setPaletteOpen(true)} />
          <ThemeToggle initialTheme={theme} className="hidden md:inline-flex" />
          <Link
            href="/notifications"
            aria-label={unreadLabel}
            title="Notifications"
            className="btn btn--ghost btn--neutral relative size-9 p-0 after:absolute after:-inset-1 after:content-['']"
          >
            <IconBell size={17} aria-hidden />
            {unreadCount > 0 ? (
              <span
                aria-hidden
                className="border-accent-line bg-accent-soft text-accent-ink font-mono text-micro absolute top-1 right-1 grid h-4 min-w-4 place-items-center rounded-pill border px-0.5 leading-none font-semibold"
              >
                {badgeLabel}
              </span>
            ) : null}
          </Link>
          <AccountMenu
            displayName={user?.name?.trim() || user?.username || 'Account'}
            username={user?.username ?? null}
            image={user?.image ?? null}
            initialTheme={theme}
          />
        </>
      ) : (
        <>
          <ThemeToggle initialTheme={theme} />
          <ButtonLink
            href="/login"
            variant="solid"
            tone="accent"
            size="sm"
            className="max-sm:min-h-11"
          >
            Sign in
          </ButtonLink>
        </>
      )}

      <SearchCommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
    </div>
  );
};
