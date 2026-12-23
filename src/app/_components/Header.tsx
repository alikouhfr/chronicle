import Image from 'next/image';
import Link from 'next/link';
import type { HeaderProps } from '@/app/_components/types/header';
import { HeaderActions } from '@/app/_components/HeaderActions';
import { HeaderNav } from '@/app/_components/HeaderNav';

/**
 * Server Component: static masthead chrome. The two interactive islands
 * (navigation tabs and account actions) are the only client boundaries.
 *
 * The quiet masthead: a logo mark + wordmark, three plain-text tabs centred in the
 * bar, and quiet controls on the right. The old tagline, "Tracker" badge and
 * pill-framed nav are gone — they were the three pieces that made a 64px bar read
 * as crowded. Appearance, profile, notes and sign-out live in the avatar menu, so
 * this bar never grows a fourth visible control.
 */
export const Header = ({
  isAuthenticated = true,
  theme = 'dark',
  user = null,
  unreadCount = 0,
}: HeaderProps) => {
  return (
    <header className="bg-canvas/85 border-line sticky top-0 z-40 border-b backdrop-blur-xl">
      <div className="mx-auto grid h-16 w-full max-w-7xl grid-cols-[1fr_auto] items-center gap-3 px-4 sm:px-6 md:grid-cols-[1fr_auto_1fr] lg:px-8">
        <Link
          href="/"
          aria-label="Chronicle home"
          className="rounded-control group flex w-fit items-center gap-2.5 select-none"
        >
          <span className="border-line bg-surface-raised rounded-xs relative flex size-8 shrink-0 items-center justify-center overflow-hidden border">
            <Image
              width={28}
              height={28}
              alt=""
              aria-hidden
              src="/icons/logo.png"
              referrerPolicy="no-referrer"
            />
          </span>
          <span className="font-display text-ink group-hover:text-accent-ink tracking-compact text-base leading-none font-extrabold transition-colors">
            Chronicle
          </span>
        </Link>

        <HeaderNav />

        <div className="justify-self-end">
          <HeaderActions
            isAuthenticated={isAuthenticated}
            theme={theme}
            user={user}
            unreadCount={unreadCount}
          />
        </div>
      </div>
    </header>
  );
};
