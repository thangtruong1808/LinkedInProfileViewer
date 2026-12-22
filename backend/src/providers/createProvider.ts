import { env } from '../config/env.js';
import { fixtureProvider } from './fixtureProvider.js';
import { createMonidProvider } from './monidProvider.js';
import type { ProfileProvider } from './types.js';

export function createProvider(): ProfileProvider {
  if (env.PROFILE_PROVIDER === 'monid' && env.MONID_API_KEY) {
    return createMonidProvider(env.MONID_API_KEY);
  }

  return fixtureProvider;
}

export const profileProvider = createProvider();
