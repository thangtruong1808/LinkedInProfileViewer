import { describe, expect, it, vi } from 'vitest';

import { createMemoryCache } from '../../src/cache/memoryCache.js';
import { createProfileService } from '../../src/services/profileService.js';
import type { Profile } from '../../src/types/profile.js';

const sampleProfile: Profile = {
  profileUrl: 'https://www.linkedin.com/in/jane-doe',
  name: 'Jane Doe',
  headline: 'Engineer',
  photoUrl: null,
  location: null,
  experience: [],
  education: [],
  skills: [],
};

describe('profile cache', () => {
  it('returns a cached profile without calling the provider twice', async () => {
    const fetchRawProfile = vi.fn().mockResolvedValue({
      name: 'Jane Doe',
      headline: 'Engineer',
    });
    const service = createProfileService({
      provider: { fetchRawProfile },
      cache: createMemoryCache(),
      ttlSeconds: 86400,
    });

    const first = await service.getProfile(
      'https://www.linkedin.com/in/jane-doe',
    );
    const second = await service.getProfile(
      'https://www.linkedin.com/in/jane-doe',
    );

    expect(first.cache).toBe('MISS');
    expect(second.cache).toBe('HIT');
    expect(second.profile.name).toBe(sampleProfile.name);
    expect(fetchRawProfile).toHaveBeenCalledTimes(1);
  });

  it('falls back to the provider when the cache throws', async () => {
    const fetchRawProfile = vi.fn().mockResolvedValue({ name: 'Jane Doe' });
    const service = createProfileService({
      provider: { fetchRawProfile },
      cache: {
        get: async () => {
          throw new Error('redis down');
        },
        set: async () => {
          throw new Error('redis down');
        },
        clear: async () => undefined,
      },
      ttlSeconds: 86400,
    });

    const result = await service.getProfile(
      'https://www.linkedin.com/in/jane-doe',
    );

    expect(result.cache).toBe('MISS');
    expect(result.profile.name).toBe('Jane Doe');
    expect(fetchRawProfile).toHaveBeenCalledTimes(1);
  });
});
