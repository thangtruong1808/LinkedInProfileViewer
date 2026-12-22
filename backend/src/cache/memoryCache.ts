import type { Profile } from '../types/profile.js';
import type { ProfileCache } from './types.js';

type CacheEntry = {
  value: Profile;
  expiresAt: number;
};

export function createMemoryCache(): ProfileCache {
  const store = new Map<string, CacheEntry>();

  return {
    async get(key: string): Promise<Profile | null> {
      const entry = store.get(key);
      if (!entry) {
        return null;
      }

      if (entry.expiresAt <= Date.now()) {
        store.delete(key);
        return null;
      }

      return entry.value;
    },
    async set(key: string, value: Profile, ttlSeconds: number): Promise<void> {
      store.set(key, {
        value,
        expiresAt: Date.now() + ttlSeconds * 1000,
      });
    },
    async clear(): Promise<void> {
      store.clear();
    },
  };
}
