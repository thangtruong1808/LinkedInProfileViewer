export const fixtureProfiles: Record<string, unknown> = {
  'jane-doe': {
    fullName: 'Jane Doe',
    headline: 'Staff Software Engineer at Northwind',
    profilePictureUrl: 'https://placehold.co/160x160/png?text=JD',
    location: 'Sydney, Australia',
    experience: [
      {
        title: 'Staff Software Engineer',
        company: 'Northwind',
        companyLogoUrl: 'https://placehold.co/80x80/png?text=N',
        startDate: '2022-03',
        endDate: null,
        description: 'Leads the profile platform team.',
      },
      {
        title: 'Senior Software Engineer',
        company: 'Contoso',
        companyLogoUrl: 'https://placehold.co/80x80/png?text=C',
        startDate: '2018-06',
        endDate: '2022-02',
        description: 'Built internal APIs and developer tools.',
      },
    ],
    education: [
      {
        school: 'University of Sydney',
        degree: 'Bachelor of Computer Science',
        field: 'Software Engineering',
        startDate: '2014',
        endDate: '2017',
      },
    ],
    skills: ['TypeScript', 'React', 'Node.js', 'System Design'],
  },
  'alex-chen': {
    name: 'Alex Chen',
    headline: 'Product Designer',
    photoUrl: null,
    location: 'Melbourne, Australia',
    experiences: [
      {
        title: 'Product Designer',
        companyName: 'Fabrikam',
        startsAt: '2021-01',
        endsAt: null,
      },
    ],
    education: [
      {
        schoolName: 'RMIT University',
        degreeName: 'Bachelor of Design',
      },
    ],
    skills: [{ name: 'Figma' }, { name: 'User Research' }],
  },
};
