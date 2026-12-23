import type { ReactNode } from 'react';
import { cookies } from 'next/headers';
import { Footer } from '@/app/_components/Footer';
import { Header } from '@/app/_components/Header';
import { Toaster } from 'react-hot-toast';
import { auth } from '@/infra/auth/auth';
import { countUnreadNotifications } from '@/features/notifications/server';
import { getProfileSummary } from '@/features/user/server';
import { parseTheme, THEME_COOKIE } from '@/shared/lib/theme';

const MainLayout = async ({
  children,
}: Readonly<{
  children: ReactNode;
}>) => {
  const session = await auth();
  const userId = session?.user?.id ?? null;

  const [cookieStore, profile, unreadCount] = await Promise.all([
    cookies(),
    userId ? getProfileSummary(userId).catch(() => null) : Promise.resolve(null),
    userId ? countUnreadNotifications(userId).catch(() => 0) : Promise.resolve(0),
  ]);

  const theme = parseTheme(cookieStore.get(THEME_COOKIE)?.value);
  const user = userId
    ? {
        name: profile?.name ?? session?.user?.name ?? null,
        username: profile?.username ?? null,
        image: profile?.image ?? session?.user?.image ?? null,
      }
    : null;

  return (
    <div className="font-sans text-ink flex min-h-screen flex-col antialiased selection:bg-accent-bright/30 selection:text-accent-tint">
      <div className="ambient-glow pointer-events-none fixed top-0 left-1/2 z-0 h-96 w-full max-w-7xl -translate-x-1/2 opacity-60" />
      <Toaster
        position="bottom-center"
        gutter={12}
        containerClassName="chronicle-toaster"
        toastOptions={{
          duration: 3500,
        }}
      />
      <Header
        isAuthenticated={Boolean(userId)}
        theme={theme}
        user={user}
        unreadCount={unreadCount}
      />
      <main className="relative z-10 mx-auto w-full max-w-7xl flex-1 px-4 pt-8 pb-22 sm:px-6 lg:px-8">
        {children}
      </main>
      <Footer />
    </div>
  );
};

export default MainLayout;
