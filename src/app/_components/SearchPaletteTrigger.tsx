'use client';

import { IconSearch } from '@tabler/icons-react';
import { Button } from '@/shared/ui/Button';
import type { SearchPaletteTriggerProps } from '@/app/_components/types/palette';

/**
 * The palette's only visible affordance.
 *
 * A button, not an input: ⌘K is the real entry point, and a header input that looks
 * live but does nothing until you click it is a lie. Stating the shortcut here is
 * what makes the palette discoverable rather than folklore.
 *
 * Below `md` it is a SQUARE icon button (`size-9`, the same box as the bell and the
 * avatar); from `md` the label and shortcut appear and it widens into a quiet soft
 * pill. `after:-inset-1` is the touch target the 36px box alone does not meet.
 */
export const SearchPaletteTrigger = ({ onOpen }: SearchPaletteTriggerProps) => (
  <Button
    type="button"
    variant="ghost"
    tone="neutral"
    size="sm"
    onClick={onOpen}
    aria-label="Search (Command K)"
    className="text-ink-subtle after:absolute after:-inset-1 after:content-[''] relative size-9 gap-2 p-0 md:h-9 md:w-auto md:min-w-[172px] md:justify-start md:border md:border-line md:bg-surface-soft md:pr-2.5 md:pl-3"
  >
    <IconSearch size={15} aria-hidden />
    <span className="hidden flex-1 text-left md:inline">Search</span>
    <kbd className="border-line text-ink-muted bg-surface-soft font-mono text-micro hidden rounded-xs border px-1.5 py-0.5 md:inline">
      ⌘K
    </kbd>
  </Button>
);
