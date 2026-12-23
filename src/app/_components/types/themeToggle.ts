import type { ThemeName } from '@/shared/lib/theme';

export type ThemeToggleVariant = 'icon' | 'menu';

export type ThemeToggleProps = {
  initialTheme: ThemeName;
  variant?: ThemeToggleVariant;
  className?: string;
};
