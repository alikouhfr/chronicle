import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Theme guardrails.
 *
 * Light mode is a token block, not a per-component branch — which means a missing
 * token or a bad value is invisible until a screenshot looks wrong. These checks
 * read the actual `globals.css` tokens and compute WCAG contrast from them, the
 * same way the design sheet does:
 *
 *   - every `--color-*` token declared in `@theme` is re-declared in the light
 *     block (so a new token cannot silently stay dark);
 *   - text pairs clear 4.5:1 and `line-control` clears 3:1 on every substrate, in
 *     both themes.
 */

const css = readFileSync(join(process.cwd(), 'src/app/globals.css'), 'utf8');

const blockFor = (source: string, selector: string): string => {
  const start = source.indexOf(selector);
  if (start === -1) throw new Error(`selector not found: ${selector}`);
  const open = source.indexOf('{', start);
  let depth = 0;
  for (let i = open; i < source.length; i += 1) {
    if (source[i] === '{') depth += 1;
    else if (source[i] === '}') {
      depth -= 1;
      if (depth === 0) return source.slice(open + 1, i);
    }
  }
  throw new Error(`unclosed block: ${selector}`);
};

const tokensIn = (block: string): Map<string, string> => {
  const map = new Map<string, string>();
  for (const line of block.split('\n')) {
    const match = line.match(/^\s*(--[a-z0-9-]+)\s*:\s*([^;]+);/);
    if (match?.[1] && match[2]) map.set(match[1], match[2].trim());
  }
  return map;
};

const themeBlock = blockFor(css, '@theme');
const lightBlock = blockFor(css, "html[data-theme='light']");
const themeTokens = tokensIn(themeBlock);
const lightTokens = tokensIn(lightBlock);

const hexToRgb = (value: string): [number, number, number] | null => {
  const match = value.match(/^#([0-9a-fA-F]{3,6})$/);
  if (!match?.[1]) return null;
  const hex = match[1].length === 3 ? [...match[1]].map((c) => c + c).join('') : match[1];
  return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number];
};

const luminance = ([r, g, b]: [number, number, number]): number => {
  const channel = (c: number): number => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
};

const ratio = (foreground: string, background: string): number => {
  const fg = hexToRgb(foreground);
  const bg = hexToRgb(background);
  if (!fg || !bg) throw new Error(`non-hex pair: ${foreground} / ${background}`);
  const [hi, lo] = [luminance(fg), luminance(bg)].sort((a, b) => b - a) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
};

describe('theme tokens', () => {
  it('re-declares every --color-* token in the light theme', () => {
    const colorTokens = [...themeTokens.keys()].filter((name) => name.startsWith('--color-'));
    const missing = colorTokens.filter((name) => !lightTokens.has(name));

    expect(colorTokens.length).toBeGreaterThan(30);
    expect(missing).toEqual([]);
  });

  const THEMES: Array<{ name: string; tokens: Map<string, string> }> = [
    { name: 'dark', tokens: themeTokens },
    { name: 'light', tokens: new Map([...themeTokens, ...lightTokens]) },
  ];

  const SURFACES = [
    '--color-canvas',
    '--color-surface',
    '--color-surface-raised',
    '--color-surface-sunken',
  ];

  it.each(THEMES)('keeps body ink at 4.5:1 on every substrate ($name)', ({ tokens }) => {
    const inks = [
      '--color-ink',
      '--color-ink-secondary',
      '--color-ink-muted',
      '--color-ink-subtle',
      '--color-accent-ink',
    ];

    const failures: string[] = [];
    for (const surface of SURFACES) {
      for (const ink of inks) {
        const value = ratio(tokens.get(ink) ?? '', tokens.get(surface) ?? '');
        if (value < 4.5) failures.push(`${ink} on ${surface}: ${value.toFixed(2)}:1`);
      }
    }

    expect(failures).toEqual([]);
  });

  it.each(THEMES)('keeps status colours at 4.5:1 on canvas, surface and raised ($name)', ({ tokens }) => {
    // Status colours are documented against canvas / surface / raised; sunken wells
    // are for fields and composers where status text does not sit.
    const statuses = [
      '--color-success',
      '--color-warning',
      '--color-danger',
      '--color-info',
      '--color-rating',
    ];
    const failures: string[] = [];
    for (const surface of ['--color-canvas', '--color-surface', '--color-surface-raised']) {
      for (const status of statuses) {
        const value = ratio(tokens.get(status) ?? '', tokens.get(surface) ?? '');
        if (value < 4.5) failures.push(`${status} on ${surface}: ${value.toFixed(2)}:1`);
      }
    }
    expect(failures).toEqual([]);
  });

  it.each(THEMES)('keeps control boundaries at 3:1 and on-accent labels readable ($name)', ({ tokens }) => {
    const control = tokens.get('--color-line-control') ?? '';
    for (const surface of ['--color-canvas', '--color-surface', '--color-surface-raised']) {
      expect(ratio(control, tokens.get(surface) ?? '')).toBeGreaterThanOrEqual(3);
    }
    expect(ratio(tokens.get('--color-on-accent') ?? '#ffffff', tokens.get('--color-accent') ?? '')).toBeGreaterThanOrEqual(
      4.5,
    );
  });
});

describe('theme runtime', () => {
  it('treats anything but an explicit light cookie as the dark default', async () => {
    const { parseTheme } = await import('@/shared/lib/theme');
    expect(parseTheme('light')).toBe('light');
    expect(parseTheme('dark')).toBe('dark');
    expect(parseTheme(undefined)).toBe('dark');
    expect(parseTheme(null)).toBe('dark');
    expect(parseTheme('anything-else')).toBe('dark');
  });
});
