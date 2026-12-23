/**
 * Theme contract: one cookie, one DOM attribute, two values.
 *
 * The server resolves the cookie in the root layout and stamps `data-theme` on
 * `<html>`; the client toggle writes the same attribute immediately, so a theme
 * change never waits on a refresh. Dark stays the default for every unknown or
 * missing value.
 */
export const THEME_COOKIE = 'chronicle-theme';
export const THEME_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;
export const THEME_CHANGE_EVENT = 'chronicle:themechange';

export type ThemeName = 'dark' | 'light';

export const DEFAULT_THEME: ThemeName = 'dark';

export const parseTheme = (value: string | null | undefined): ThemeName =>
  value === 'light' ? 'light' : DEFAULT_THEME;

const isThemeName = (value: unknown): value is ThemeName => value === 'dark' || value === 'light';

/** Applies the theme to the document root. Pure DOM, no storage. */
export const applyTheme = (theme: ThemeName): void => {
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
};

export const writeThemeCookie = (theme: ThemeName): void => {
  document.cookie = `${THEME_COOKIE}=${theme}; Path=/; Max-Age=${THEME_COOKIE_MAX_AGE}; SameSite=Lax`;
};

/**
 * The one client-side writer: DOM attribute first (instant), cookie second (so a
 * reload keeps it), then a window event so any other mounted control agrees.
 */
export const setTheme = (theme: ThemeName): void => {
  applyTheme(theme);
  writeThemeCookie(theme);
  window.dispatchEvent(new CustomEvent<ThemeName>(THEME_CHANGE_EVENT, { detail: theme }));
};

export const subscribeToTheme = (listener: (theme: ThemeName) => void): (() => void) => {
  const handler = (event: Event): void => {
    const detail = (event as CustomEvent<unknown>).detail;
    if (isThemeName(detail)) listener(detail);
  };
  window.addEventListener(THEME_CHANGE_EVENT, handler);
  return () => window.removeEventListener(THEME_CHANGE_EVENT, handler);
};
