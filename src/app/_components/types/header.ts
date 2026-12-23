import type { ThemeName } from '@/shared/lib/theme';

export type HeaderUser = {
  name: string | null;
  username: string | null;
  image: string | null;
};

export type HeaderProps = {
  isAuthenticated?: boolean;
  theme?: ThemeName;
  user?: HeaderUser | null;
  unreadCount?: number;
};

export type HeaderActionsProps = {
  isAuthenticated: boolean;
  theme: ThemeName;
  user: HeaderUser | null;
  unreadCount: number;
};
