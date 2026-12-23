import Image from 'next/image';
import type { AuthShellProps } from '@/shared/types/authShell';

export const AuthShell = ({
  eyebrow,
  title,
  description,
  children,
  footer,
  width = 'sm',
  themeAction,
}: AuthShellProps) => {
  return (
    <main className="font-sans relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 py-16">
      <div className="ambient-glow pointer-events-none fixed top-0 left-1/2 z-0 h-96 w-full max-w-7xl -translate-x-1/2 opacity-60" />

      {themeAction ? (
        <div className="absolute top-4 right-4 z-20 sm:top-6 sm:right-6">{themeAction}</div>
      ) : null}

      <div
        className={`animate-fade-in relative z-10 w-full ${width === 'md' ? 'max-w-md' : 'max-w-sm'}`}
      >
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="group border-line bg-surface-raised mb-4 flex h-12 w-12 items-center justify-center overflow-hidden rounded-control border p-1 shadow-card">
            <Image width={44} height={44} alt="Chronicle Logo" src="/icons/logo.png" />
          </div>
          <div className="apple-badge border-accent-line bg-accent-bright/15 text-micro text-accent-ink mb-3 border">
            <span className="bg-accent-strong h-1.5 w-1.5 rounded-pill" />
            {eyebrow}
          </div>
          <h1 className="page-title">{title}</h1>
          <p className="text-ink-muted mt-1.5 max-w-xs text-xs leading-relaxed font-normal sm:text-sm">
            {description}
          </p>
        </div>

        <div className="glass-panel rounded-card p-6 sm:p-7">{children}</div>

        {footer && (
          <p className="text-ink-subtle mt-5 text-center text-xs leading-relaxed">{footer}</p>
        )}
      </div>
    </main>
  );
};
