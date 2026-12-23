'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { navigation } from '@/shared/lib/navigation';

/**
 * Interactive client leaf: mobile bottom navigation. Everything around it
 * (layout shell, page content) stays on the server.
 *
 * The flat bar ties to the quiet masthead: one hairline on top, 56px targets and a
 * 2px accent rule over the active item — no floating pill, no blur box, no glow.
 */
export const Footer = () => {
  const pathname = usePathname();
  const isActiveRoute = (href: string) =>
    href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <footer className="border-line bg-surface/95 fixed inset-x-0 bottom-0 z-40 border-t pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden">
      <nav aria-label="Mobile navigation" className="grid h-14 grid-cols-3">
        {navigation.map((item) => {
          const Icon = item.icon;
          const activeTab = isActiveRoute(item.href);

          return (
            <Link
              key={item.id}
              href={item.href}
              aria-current={activeTab ? 'page' : undefined}
              className={`text-micro relative flex flex-col items-center justify-center gap-1 font-semibold transition-colors ${
                activeTab ? 'text-accent-ink' : 'text-ink-subtle hover:text-ink'
              }`}
            >
              {activeTab ? (
                <span
                  aria-hidden
                  className="bg-accent-strong rounded-pill absolute inset-x-[22%] top-0 h-0.5"
                />
              ) : null}
              <Icon size={18} aria-hidden />
              <span>{item.title}</span>
            </Link>
          );
        })}
      </nav>
    </footer>
  );
};
