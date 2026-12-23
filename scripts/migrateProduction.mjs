import { execFileSync } from 'node:child_process';

/**
 * Applies pending Prisma migrations on Vercel production builds only.
 *
 * Local builds skip (the local chain is maintained by hand), and preview builds
 * skip because preview deployments have no production DATABASE_URL. The command
 * is `prisma migrate deploy`, which is idempotent: already-applied migrations are
 * recorded in `_prisma_migrations` and skipped on every later build.
 */
if (process.env.VERCEL_ENV !== 'production') {
  console.log(`[migrateProduction] skipped (VERCEL_ENV=${process.env.VERCEL_ENV ?? 'unset'})`);
  process.exit(0);
}

console.log('[migrateProduction] applying pending Prisma migrations to the production database');
execFileSync('npx', ['prisma', 'migrate', 'deploy'], { stdio: 'inherit' });
