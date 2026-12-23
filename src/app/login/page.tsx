import { cookies } from 'next/headers';
import { ThemeToggle } from '@/app/_components/ThemeToggle';
import { AuthShell } from '@/shared/ui/AuthShell';
import { availableProviders, demoLogin } from '@/infra/auth/auth';
import { LoginForm } from '@/features/auth';
import type { LoginPageProps } from '@/features/auth';
import { LOGIN_ERROR_MESSAGES } from '@/app/login/constants';
import { parseTheme, THEME_COOKIE } from '@/shared/lib/theme';

const LoginPage = async ({ searchParams }: LoginPageProps) => {
  const { callbackUrl, error } = await searchParams;
  const target = callbackUrl ?? '/';
  const cookieStore = await cookies();
  const theme = parseTheme(cookieStore.get(THEME_COOKIE)?.value);

  return (
    <AuthShell
      eyebrow="Welcome back"
      title="Sign in to Chronicle"
      description="Access your personal movie and TV show tracker."
      footer="Your library, watch history, and TMDB token stay private to your account."
      themeAction={<ThemeToggle initialTheme={theme} />}
    >
      <LoginForm
        providers={availableProviders}
        callbackUrl={target}
        demoLogin={demoLogin}
        authError={error ? (LOGIN_ERROR_MESSAGES[error] ?? 'Something went wrong. Please try again.') : null}
      />
    </AuthShell>
  );
};

export default LoginPage;
