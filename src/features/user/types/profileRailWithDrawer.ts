import type { ProfileRailProps } from '@/features/user/types/profileRail';

/** The identity rail together with the follow-graph drawer it opens. */
export type ProfileRailWithDrawerProps = Omit<ProfileRailProps, 'onOpenGraph'> & {
  handle: string;
  /** Needed to tell "you follow" from "follows you" — see `FollowDrawerProps`. */
  viewerHandle: string | null;
};
