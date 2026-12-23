/**
 * The snapshot a follow write carries. It is the minimum needed to render the
 * following list without calling TMDB again: a person page may be offline for a
 * network that cannot reach the catalogue.
 */
export type PersonFollowSnapshot = {
  tmdbId: number;
  name: string;
  profilePath: string | null;
  department: string | null;
};

export type TogglePersonFollowResult = {
  success: boolean;
  error?: string;
  following?: boolean;
};

/** One row in a profile's "Cast & crew" following list. */
export type FollowedPersonEntry = {
  tmdbId: number;
  name: string;
  profilePath: string | null;
  department: string | null;
  followedAt: Date;
};
