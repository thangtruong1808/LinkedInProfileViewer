import { HttpError } from '../errors/HttpError.js';
import { fixtureProfiles } from '../fixtures/profiles.js';
import type { LinkedInProfileUrl } from '../utils/linkedinUrl.js';
import type { ProfileProvider } from './types.js';

let fetchCount = 0;

export function getFixtureFetchCount(): number {
  return fetchCount;
}

export function resetFixtureFetchCount(): void {
  fetchCount = 0;
}

export const fixtureProvider: ProfileProvider = {
  async fetchRawProfile(profileUrl: LinkedInProfileUrl): Promise<unknown> {
    fetchCount += 1;

    if (profileUrl.slug === 'source-down') {
      throw new HttpError(
        502,
        'DATA_SOURCE_ERROR',
        'The profile data source is unavailable.',
      );
    }

    const fixture = fixtureProfiles[profileUrl.slug];
    if (!fixture) {
      throw new HttpError(404, 'PROFILE_NOT_FOUND', 'Profile not found.');
    }

    return fixture;
  },
};
