import type { ReactNode } from 'react';

export type AuthShellProps = {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
  footer?: ReactNode;
  width?: 'sm' | 'md';
  /** Appearance control in the top-right corner, built by the page from the cookie. */
  themeAction?: ReactNode;
};
