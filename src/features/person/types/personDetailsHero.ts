import type { ReactNode } from 'react';
import type { Person } from '@/features/person/types/person';

export type PersonDetailsHeroProps = {
  person: Person;
  combinedCreditsCount: number;
  /** The follow control, built by the page so the hero stays presentation-only. */
  followAction?: ReactNode;
};
