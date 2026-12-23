import type { PersonFollowSnapshot } from '@/features/person-follow';

/** One cast or crew row on a title page: the person snapshot plus the role they played. */
export type CreditFollowEntry = {
  person: PersonFollowSnapshot;
  role: string;
};

export type CreditFollowGroups = {
  cast: CreditFollowEntry[];
  crew: CreditFollowEntry[];
};

export type CreditFollowRowProps = {
  entry: CreditFollowEntry;
  followed: boolean;
  showFollow: boolean;
};
