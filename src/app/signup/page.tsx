import { cookies } from 'next/headers';
import { ThemeToggle } from '@/app/_components/ThemeToggle';
import { AuthShell } from '@/shared/ui/AuthShell';
import { SignupForm } from '@/features/auth';
import type { SignupPageProps } from '@/features/auth';
import { parseTheme, THEME_COOKIE } from '@/shared/lib/theme';

const SignupPage = async ({ searchParams }: SignupPageProps) => {
  const { callbackUrl } = await searchParams;
  const cookieStore = await cookies();
  const theme = parseTheme(cookieStore.get(THEME_COOKIE)?.value);

  return (
    <AuthShell
      eyebrow="Get started"
      title="Create your account"
      description="One account for your library, watch history, and TMDB connection."
      footer="After signing up, you'll connect your own TMDB read-access token."
      themeAction={<ThemeToggle initialTheme={theme} />}
    >
      <SignupForm callbackUrl={callbackUrl ?? '/'} />
    </AuthShell>
  );
};

export default SignupPage;
