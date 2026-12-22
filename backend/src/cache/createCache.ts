import { env } from '../config/env.js';
import { createMemoryCache } from './memoryCache.js';
import type { ProfileCache } from './types.js';
import { createUpstashCache } from './upstashCache.js';

export function createCache(): ProfileCache {
  if (
    env.NODE_ENV !== 'test' &&
    env.UPSTASH_REDIS_REST_URL &&
    env.UPSTASH_REDIS_REST_TOKEN
  ) {
    return createUpstashCache(
      env.UPSTASH_REDIS_REST_URL,
      env.UPSTASH_REDIS_REST_TOKEN,
    );
  }

  return createMemoryCache();
}

export const profileCache = createCache();
