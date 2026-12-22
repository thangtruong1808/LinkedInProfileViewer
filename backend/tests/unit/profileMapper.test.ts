import { describe, expect, it } from 'vitest';

import { mapProfile } from '../../src/services/profileMapper.js';

describe('mapProfile', () => {
  it('maps vendor fields onto the internal profile model', () => {
    const profile = mapProfile(
      {
        fullName: 'Jane Doe',
        headline: 'Engineer',
        profilePictureUrl: 'https://example.com/jane.png',
        experience: [
          {
            title: 'Engineer',
            company: 'Northwind',
            startDate: '2022-03',
            endDate: null,
          },
        ],
        education: [{ school: 'University of Sydney', degree: 'BSc' }],
        skills: ['TypeScript', { name: 'React' }],
      },
      'https://www.linkedin.com/in/jane-doe',
    );

    expect(profile).toMatchObject({
      name: 'Jane Doe',
      headline: 'Engineer',
      photoUrl: 'https://example.com/jane.png',
      skills: ['TypeScript', 'React'],
    });
    expect(profile.experience).toHaveLength(1);
    expect(profile.education[0]?.school).toBe('University of Sydney');
  });
});
