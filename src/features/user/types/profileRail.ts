import type { LibraryAccess } from '@/features/user/types/libraryAccess';
import type { FollowCounts, FollowState } from '@/features/user/types/follow';
import type { ProfileView } from '@/features/user/types/profileView';
import type { ProfileGraphPreview } from '@/features/user/types/profileGraphPreview';
import type { FollowDrawerTab } from '@/shared/types/drawer';

/** The four counted facts the rail shows, already formatted for display. */
export type ProfileRailStats = {
  films: string;
  series: string;
  episodes: string;
  watched: string;
};

export type ProfileRailProps = {
  profile: ProfileView;
  /** Counted from the shelf; only rendered when the viewer may see it. */
  stats: ProfileRailStats;
  followState: FollowState;
  isOwner: boolean;
  libraryAccess: LibraryAccess;
  /** The two follow-graph counts the Community rows show. */
  graph: FollowCounts;
  /** Up to four faces per direction, for the Community rows. */
  graphPreview: ProfileGraphPreview;
  /** Opens the list in the drawer; the drawer is the only version of these lists. */
  onOpenGraph: (tab: FollowDrawerTab) => void;
  /** When the account joined, already formatted for display. */
  joinedLabel: string;
};

/** One Community row in the rail: a direction, its count, and how to open it. */
export type GraphRowProps = {
  tab: FollowDrawerTab;
  faces: ProfileGraphPreview['followers'];
  count: number;
  /** "follower" / "followers" / "following" — pluralised by the caller. */
  noun: string;
  onOpen: (tab: FollowDrawerTab) => void;
};
