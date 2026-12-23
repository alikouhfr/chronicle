import { auth } from '@/infra/auth/auth';
import { getPersonFollowedIds } from '@/features/person-follow/server';
import { CreditFollowRow } from '@/features/library/components/details/CreditFollowRow';
import { buildCreditFollowGroups } from '@/features/library/lib/creditFollowEntries';
import type { DetailsCastListProps } from '@/features/library/types/detailsCastList';

/**
 * The title page's cast & crew card.
 *
 * Key crew sits under the cast in the same scroll box, so the people a viewer
 * actually follows are reachable without leaving the title. Follow states are one
 * batched read for every visible person; signed-out readers get the same list
 * without the follow controls.
 */
export const DetailsCastList = async ({ credits }: DetailsCastListProps) => {
  if (!credits) return null;

  const groups = buildCreditFollowGroups(credits);
  if (groups.cast.length === 0 && groups.crew.length === 0) return null;

  const session = await auth().catch(() => null);
  const viewerId = session?.user?.id ?? null;
  const ids = [...groups.cast, ...groups.crew].map((entry) => entry.person.tmdbId);
  const followed = new Set(viewerId ? await getPersonFollowedIds(viewerId, ids) : []);
  const showFollow = Boolean(viewerId);

  return (
    <div className="flex w-full min-w-0 max-w-full flex-col space-y-3 lg:col-span-1 lg:h-[380px]">
      <div className="space-y-0.5">
        <h4 className="text-ink flex items-center gap-2 text-sm font-bold">
          <span className="bg-accent-strong h-2 w-2 rounded-pill" />
          <span>Cast &amp; crew</span>
        </h4>
        <p className="text-ink-muted text-xs">Follow cast and key crew</p>
      </div>

      <ul className="glass-card border-line min-h-0 space-y-0.5 rounded-card border p-2 lg:flex-1 lg:overflow-y-auto">
        {groups.cast.map((entry) => (
          <CreditFollowRow
            key={`cast-${entry.person.tmdbId}`}
            entry={entry}
            followed={followed.has(entry.person.tmdbId)}
            showFollow={showFollow}
          />
        ))}

        {groups.crew.length > 0 && (
          <li
            aria-hidden
            className="text-ink-subtle tracking-label flex items-center gap-2 px-2 pt-2 pb-1 text-micro font-semibold uppercase"
          >
            <span>Key crew</span>
            <span className="bg-line h-px flex-1" />
          </li>
        )}

        {groups.crew.map((entry) => (
          <CreditFollowRow
            key={`crew-${entry.person.tmdbId}`}
            entry={entry}
            followed={followed.has(entry.person.tmdbId)}
            showFollow={showFollow}
          />
        ))}
      </ul>
    </div>
  );
};
