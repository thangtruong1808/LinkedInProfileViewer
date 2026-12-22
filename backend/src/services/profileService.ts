import { profileCache } from '../cache/createCache.js';
import type { ProfileCache } from '../cache/types.js';
import { env } from '../config/env.js';
import { HttpError } from '../errors/HttpError.js';
import { profileProvider } from '../providers/createProvider.js';
import type { ProfileProvider } from '../providers/types.js';
import type { ProfileLookupResult } from '../types/profile.js';
import { parseLinkedInProfileUrl } from '../utils/linkedinUrl.js';
import { mapProfile } from './profileMapper.js';

type ProfileServiceDeps = {
  provider: ProfileProvider;
  cache: ProfileCache;
  ttlSeconds: number;
};

async function readCache(
  cache: ProfileCache,
  key: string,
): Promise<ProfileLookupResult['profile'] | null> {
  try {
    return await cache.get(key);
  } catch (error) {
    console.warn('Profile cache read failed; calling the data source.', error);
    return null;
  }
}

async function writeCache(
  cache: ProfileCache,
  key: string,
  profile: ProfileLookupResult['profile'],
  ttlSeconds: number,
): Promise<void> {
  try {
    await cache.set(key, profile, ttlSeconds);
  } catch (error) {
    console.warn(
      'Profile cache write failed; continuing without cache.',
      error,
    );
  }
}

export function createProfileService(deps: ProfileServiceDeps) {
  return {
    async getProfile(rawUrl: string): Promise<ProfileLookupResult> {
      const parsedUrl = parseLinkedInProfileUrl(rawUrl);
      if (!parsedUrl) {
        throw new HttpError(
          400,
          'INVALID_URL',
          'Enter a valid LinkedIn profile URL.',
        );
      }

      const cacheKey = `profile:${parsedUrl.canonicalUrl}`;
      const cached = await readCache(deps.cache, cacheKey);
      if (cached) {
        return { profile: cached, cache: 'HIT' };
      }

      const rawProfile = await deps.provider.fetchRawProfile(parsedUrl);
      const profile = mapProfile(rawProfile, parsedUrl.canonicalUrl);
      await writeCache(deps.cache, cacheKey, profile, deps.ttlSeconds);

      return { profile, cache: 'MISS' };
    },
  };
}

export const profileService = createProfileService({
  provider: profileProvider,
  cache: profileCache,
  ttlSeconds: env.CACHE_TTL_SECONDS,
});
