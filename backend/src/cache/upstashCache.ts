import { Redis } from '@upstash/redis';

import type { Profile } from '../types/profile.js';
import type { ProfileCache } from './types.js';

function isProfile(value: unknown): value is Profile {
  return (
    typeof value === 'object' &&
    value !== null &&
    'name' in value &&
    'profileUrl' in value
  );
}

export function createUpstashCache(url: string, token: string): ProfileCache {
  const redis = new Redis({ url, token });

  return {
    async get(key: string): Promise<Profile | null> {
      const value = await redis.get<unknown>(key);
      return isProfile(value) ? value : null;
    },
    async set(key: string, value: Profile, ttlSeconds: number): Promise<void> {
      await redis.set(key, value, { ex: ttlSeconds });
    },
    async clear(): Promise<void> {
      // Production cache is shared; tests use the in-memory cache instead.
    },
  };
}
