'use client';

import { IconChevronRight } from '@tabler/icons-react';
import { AvatarStack } from '@/features/user/components/AvatarStack';
import type { ProfileSettingsGraphProps } from '@/features/user/types/profileSettings';
import type { FollowDrawerTab } from '@/shared/types/drawer';
import { Button } from '@/shared/ui/Button';

/**
 * Your two follow lists, as ways into the people on them.
 *
 * The sheet's row leads with a 32px number, then a two-line label (the name over
 * what that list means), then the most recent faces and an arrow. The number leads
 * because the count is the card's subject; the hint under the label is what stops
 * the row reading as a bare "Followers 3" with nothing to explain it.
 *
 * Tapping a row opens the list in a DRAWER: there is no followers/following page
 * to navigate to, so the row is a button whenever the account has a handle. An
 * account with no handle cannot load a profile drawer, so its rows stay inert
 * counts.
 */
export const ProfileSettingsGraph = ({
  rows,
  hasHandle,
  preview,
  onOpen,
}: ProfileSettingsGraphProps) => (
  <div>
    <div className="grid gap-2">
      {rows.map((row) => {
        const faces = row.id === 'followers' ? preview.followers : preview.following;
        const tab: FollowDrawerTab = row.id;
        const openable = Boolean(onOpen);

        const body = (
          <>
            <span className="min-w-[32px] text-lg font-extrabold text-ink tabular-nums">
              {row.count}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-micro font-bold text-ink-secondary">{row.label}</span>
              <span className="mt-px block text-micro text-ink-subtle">{row.hint}</span>
            </span>
            <AvatarStack people={faces} />
            {openable && (
              <IconChevronRight size={13} className="shrink-0 text-ink-subtle" aria-hidden />
            )}
          </>
        );

        const layout =
          'flex min-h-[54px] w-full items-center gap-3 rounded-control px-[14px] py-2 text-left';
        const surface = 'border border-line bg-surface-soft transition-colors';

        if (!onOpen) {
          return (
            <div key={row.id} className={`${layout} ${surface}`}>
              {body}
            </div>
          );
        }

        return (
          <Button
            key={row.id}
            type="button"
            variant="soft"
            tone="neutral"
            size="md"
            onClick={() => onOpen(tab)}
            aria-label={`${row.count} ${row.label.toLowerCase()} — ${row.hint}`}
            aria-haspopup="dialog"
            className={layout}
          >
            {body}
          </Button>
        );
      })}
    </div>

    {!hasHandle && (
      <p className="mt-2 text-micro leading-[1.6] text-ink-subtle">
        Set a handle above to open these lists.
      </p>
    )}
  </div>
);
