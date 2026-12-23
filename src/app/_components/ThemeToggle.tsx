'use client';

import { useEffect, useState } from 'react';
import { IconMoon, IconSun } from '@tabler/icons-react';
import { setTheme, subscribeToTheme, type ThemeName } from '@/shared/lib/theme';
import type { ThemeToggleProps } from '@/app/_components/types/themeToggle';

/**
 * The theme control, in two shapes: a single header icon and the 2-segment row
 * inside the account menu. Both read the same cookie-backed contract and listen
 * for the theme event, so changing it in one place flips the other without a
 * refresh.
 */
export const ThemeToggle = ({ initialTheme, variant = 'icon', className }: ThemeToggleProps) => {
  const [theme, setThemeState] = useState<ThemeName>(initialTheme);

  useEffect(() => subscribeToTheme(setThemeState), []);

  const select = (next: ThemeName): void => {
    setTheme(next);
    setThemeState(next);
  };

  if (variant === 'menu') {
    return (
      <div
        role="group"
        aria-label="Appearance"
        className="grid grid-cols-2 gap-1 px-2 pb-1"
      >
        {(
          [
            { id: 'light', label: 'Light', icon: IconSun },
            { id: 'dark', label: 'Dark', icon: IconMoon },
          ] as const
        ).map((option) => {
          const active = theme === option.id;
          const Icon = option.icon;
          return (
            <button
              key={option.id}
              type="button"
              role="menuitemradio"
              aria-checked={active}
              onClick={() => select(option.id)}
              className={`flex h-8 items-center justify-center gap-1.5 rounded-xs border text-xs font-semibold transition-colors ${
                active
                  ? 'border-line-control bg-selected text-on-selected'
                  : 'border-line bg-surface-soft text-ink-muted hover:border-line-strong hover:text-ink'
              }`}
            >
              <Icon size={13} aria-hidden />
              {option.label}
            </button>
          );
        })}
      </div>
    );
  }

  const next: ThemeName = theme === 'dark' ? 'light' : 'dark';
  const label = next === 'light' ? 'Switch to light theme' : 'Switch to dark theme';

  return (
    <button
      type="button"
      onClick={() => select(next)}
      aria-label={label}
      title={label}
      className={`after:absolute after:-inset-1 after:content-[''] btn btn--ghost btn--neutral relative size-9 p-0 ${className ?? ''}`}
    >
      {theme === 'dark' ? (
        <IconSun size={17} aria-hidden />
      ) : (
        <IconMoon size={17} aria-hidden />
      )}
    </button>
  );
};
