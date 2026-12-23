import type { PersonFollowSnapshot } from '@/features/person-follow/types/personFollow';

export type PersonFollowParseResult =
  | { ok: true; value: PersonFollowSnapshot }
  | { ok: false; error: string };

const MAX_NAME = 120;
const MAX_PATH = 200;
const MAX_DEPARTMENT = 60;

/** A TMDB image path: one hashed file name, optional leading slash. */
const PROFILE_PATH = /^\/?[A-Za-z0-9_-]{1,120}\.(?:jpe?g|png|webp)$/;

const asTrimmedString = (value: unknown): string | null =>
  typeof value === 'string' ? value.trim() : null;

/**
 * The write contract for a person follow.
 *
 * The client sends the snapshot it already renders, so the caller could send
 * anything: an id it does not own, a path that is not a TMDB image, a megabyte of
 * name. Validate at the action boundary instead of trusting the row shape, the same
 * way the library actions parse their ids.
 */
export const parsePersonFollowSnapshot = (input: unknown): PersonFollowParseResult => {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) {
    return { ok: false, error: 'Invalid person.' };
  }

  const record = input as Record<string, unknown>;
  const tmdbId = typeof record.tmdbId === 'number' ? record.tmdbId : Number(record.tmdbId);
  if (!Number.isInteger(tmdbId) || tmdbId <= 0) {
    return { ok: false, error: 'Invalid person id.' };
  }

  const name = asTrimmedString(record.name);
  if (!name || name.length > MAX_NAME) {
    return { ok: false, error: 'Invalid person name.' };
  }

  const rawPath = record.profilePath;
  let profilePath: string | null = null;
  if (rawPath !== null && rawPath !== undefined && rawPath !== '') {
    const candidate = asTrimmedString(rawPath);
    if (!candidate || candidate.length > MAX_PATH || !PROFILE_PATH.test(candidate)) {
      return { ok: false, error: 'Invalid portrait path.' };
    }
    profilePath = candidate;
  }

  const rawDepartment = record.department;
  let department: string | null = null;
  if (rawDepartment !== null && rawDepartment !== undefined && rawDepartment !== '') {
    const candidate = asTrimmedString(rawDepartment);
    if (candidate === null || candidate.length > MAX_DEPARTMENT) {
      return { ok: false, error: 'Invalid department.' };
    }
    department = candidate || null;
  }

  return { ok: true, value: { tmdbId, name, profilePath, department } };
};
