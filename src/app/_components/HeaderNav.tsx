'use client';

import { usePathname } from 'next/navigation';
import { navigation } from '@/shared/lib/navigation';
import { HeaderNavLink } from './HeaderNavLink';

/** Interactive navigation tabs: active route comes from the pathname; pending
 * state belongs to each link and is read by `HeaderNavLink`. */
export const HeaderNav = () => {
  const pathname = usePathname();

  const isActiveRoute = (href: string) =>
    href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <nav className="hidden items-center gap-6 md:flex" aria-label="Primary">
      {navigation.map((item) => (
        <HeaderNavLink key={item.id} item={item} activeTab={isActiveRoute(item.href)} />
      ))}
    </nav>
  );
};
