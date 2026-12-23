import type { ThemeName } from '@/shared/lib/theme';

export type AccountMenuProps = {
  displayName: string;
  username: string | null;
  image: string | null;
  initialTheme: ThemeName;
};
