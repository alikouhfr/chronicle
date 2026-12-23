import Image from 'next/image';
import Link from 'next/link';
import { IconChevronRight } from '@tabler/icons-react';
import { getTmdbImageUrl } from '@/infra/tmdb/images';
import { getMonogram } from '@/shared/lib/monogram';
import { PersonFollowButton } from '@/features/person-follow';
import type { CreditFollowRowProps } from '@/features/library/types/creditFollow';

/**
 * One person row inside the cast & crew card: portrait, name, role, and a follow
 * control when someone is signed in. The link wraps only the identity block, so
 * the follow button is a sibling control rather than a nested interactive element.
 */
export const CreditFollowRow = ({ entry, followed, showFollow }: CreditFollowRowProps) => {
  const { person, role } = entry;

  return (
    <li className="group/row hover:border-line hover:bg-surface-soft flex items-center gap-2 rounded-control border border-transparent px-2 py-1.5 transition-colors">
      <Link
        href={`/person/${person.tmdbId}`}
        className="flex min-w-0 flex-1 items-center gap-3 select-none"
      >
        <span className="border-line bg-surface-strong text-ink-secondary relative flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-pill border text-xs font-bold">
          {person.profilePath ? (
            <Image
              fill
              alt={person.name}
              sizes="36px"
              className="object-cover"
              unoptimized
              src={getTmdbImageUrl(person.profilePath, 'avatar', 'w300') ?? ''}
            />
          ) : (
            getMonogram(person.name)
          )}
        </span>
        <span className="min-w-0">
          <span className="text-ink group-hover/row:text-accent-ink block truncate text-xs font-bold transition-colors">
            {person.name}
          </span>
          <span className="text-ink-muted text-micro block truncate">{role}</span>
        </span>
      </Link>

      {showFollow ? (
        <PersonFollowButton
          person={person}
          initialFollowing={followed}
          size="sm"
          variant="inline"
          className="max-sm:min-h-11 shrink-0"
        />
      ) : (
        <IconChevronRight
          size={14}
          className="text-ink-subtle group-hover/row:text-accent-ink shrink-0 transition-colors"
          aria-hidden
        />
      )}
    </li>
  );
};
