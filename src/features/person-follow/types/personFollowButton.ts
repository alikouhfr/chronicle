import type { PersonFollowSnapshot } from '@/features/person-follow/types/personFollow';

/** Props for the one follow control. Declared here so the component file holds only a component. */
export type PersonFollowButtonSize = 'sm' | 'md';

/** `primary` is the one accent control on the person page; `inline` is the quieter row control. */
export type PersonFollowButtonVariant = 'primary' | 'inline';

export type PersonFollowButtonProps = {
  person: PersonFollowSnapshot;
  initialFollowing: boolean;
  size?: PersonFollowButtonSize;
  variant?: PersonFollowButtonVariant;
  className?: string;
};
