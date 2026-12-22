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
    expect(profile.experience[0]?.companyLogoUrl).toBeNull();
    expect(profile.education[0]?.school).toBe('University of Sydney');
  });

  it('maps a company logo when the data source provides one', () => {
    const profile = mapProfile(
      {
        name: 'Jane Doe',
        experience: [
          {
            title: 'Engineer',
            company: 'Northwind',
            companyLogoUrl: 'https://example.com/northwind.png',
          },
        ],
        education: [],
        skills: [],
      },
      'https://www.linkedin.com/in/jane-doe',
    );

    expect(profile.experience[0]?.companyLogoUrl).toBe(
      'https://example.com/northwind.png',
    );
  });

  it('maps Monid avatarUrl onto photoUrl', () => {
    const profile = mapProfile(
      {
        name: 'Shengkun Y.',
        headline: 'Cofounder @ Monid',
        avatarUrl: 'https://example.com/avatar.png',
        experience: [],
        education: [],
        skills: ['SQL'],
      },
      'https://www.linkedin.com/in/shengkun-ye',
    );

    expect(profile.photoUrl).toBe('https://example.com/avatar.png');
  });
});
