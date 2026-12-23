import { IconChevronRight } from '@tabler/icons-react';
import { AvatarStack } from '@/features/user/components/AvatarStack';
import type { GraphRowProps } from '@/features/user/types/profileRail';
import { Button } from '@/shared/ui/Button';

/**
 * One Community row: the faces, the count and a chevron, opening the follow drawer.
 *
 * Always a button: the drawer is the only surface for the two lists now, so opening
 * it is not a navigation and must not look like one to assistive tech or to the
 * back button.
 */
export const GraphRow = ({ tab, faces, count, noun, onOpen }: GraphRowProps) => {
  const body = (
    <>
      <AvatarStack people={faces} />
      <span className="flex-1 text-left">
        <strong className="font-extrabold text-ink tabular-nums">{count}</strong> {noun}
      </span>
      <IconChevronRight size={13} className="shrink-0 text-ink-subtle" aria-hidden />
    </>
  );

  return (
    <Button
      type="button"
      variant="ghost"
      tone="neutral"
      size="sm"
      onClick={() => onOpen(tab)}
      aria-haspopup="dialog"
      aria-label={`${count} ${noun}`}
      className="min-h-10 w-full gap-2.5 rounded-xs pr-2 text-micro text-ink-muted"
    >
      {body}
    </Button>
  );
};
