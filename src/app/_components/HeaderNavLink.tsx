'use client';

import Link, { useLinkStatus } from 'next/link';
import { IconLoader2 } from '@tabler/icons-react';
import type { HeaderNavLinkProps } from './types/headerNav';

/**
 * The link's own pending state, read from the router rather than tracked by hand.
 *
 * `useLinkStatus` must run inside the `<Link>`, so the tab is its own component —
 * one hook per link, which is also why this is not inlined into the nav map.
 *
 * The previous version stored `{ href, from }` in the nav's state on click and
 * cleared it only by comparing `from` against the current pathname. That looks
 * self-clearing and is not: navigating A → B left `{href: A, from: B}` behind, so
 * the next time you visited B the Dashboard tab matched again and spun forever.
 * The framework's signal is true only while a navigation is actually in flight.
 */
export const HeaderNavLink = ({ item, activeTab }: HeaderNavLinkProps) => {
  const { pending } = useLinkStatus();

  return (
    <Link
      href={item.href}
      aria-current={activeTab ? 'page' : undefined}
      aria-busy={pending}
      className={`relative flex h-16 items-center gap-1.5 text-xs tracking-tight transition-colors ${
        activeTab ? 'text-ink font-bold' : 'text-ink-muted hover:text-ink font-semibold'
      }`}
    >
      {pending ? <IconLoader2 size={12} className="animate-spin" aria-hidden /> : null}
      <span className="relative">
        {item.title}
        {activeTab ? (
          <span
            aria-hidden
            className="bg-accent-strong rounded-pill absolute inset-x-0 -bottom-1.5 h-0.5"
          />
        ) : null}
      </span>
    </Link>
  );
};
