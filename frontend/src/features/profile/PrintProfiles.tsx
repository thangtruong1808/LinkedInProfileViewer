import type { Profile } from '@/types/profile';

import { CompanyLogo } from './CompanyLogo';

function formatRange(startDate: string | null, endDate: string | null): string {
  if (!startDate && !endDate) {
    return '';
  }

  return `${startDate ?? 'Unknown'} – ${endDate ?? 'Present'}`;
}

function getInitials(name: string): string {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');

  return initials || '?';
}

type PrintableProfileProps = {
  profile: Profile;
};

// Compact one-page profile used only when printing or saving as PDF.
function PrintableProfile({ profile }: PrintableProfileProps) {
  return (
    <article className="print-profile-sheet">
      <header className="print-profile-header">
        {profile.photoUrl ? (
          <img
            src={profile.photoUrl}
            alt={`${profile.name} profile photo`}
            className="print-profile-photo"
          />
        ) : (
          <div className="print-profile-photo print-profile-initials">
            {getInitials(profile.name)}
          </div>
        )}
        <div>
          <h2>{profile.name}</h2>
          {profile.headline ? (
            <p className="print-profile-headline">{profile.headline}</p>
          ) : null}
          {profile.location ? <p>{profile.location}</p> : null}
          <p className="print-profile-url">{profile.profileUrl}</p>
        </div>
      </header>

      <section>
        <h3>Experience</h3>
        {profile.experience.length === 0 ? (
          <p>No experience listed.</p>
        ) : (
          <ul className="print-experience-list">
            {profile.experience.map((item) => (
              <li key={`${item.company}-${item.title}-${item.startDate}`}>
                <CompanyLogo
                  company={item.company}
                  logoUrl={item.companyLogoUrl}
                />
                <div>
                  <p className="print-item-title">{item.title}</p>
                  <p>{item.company}</p>
                  <p className="print-item-meta">
                    {formatRange(item.startDate, item.endDate)}
                  </p>
                  {item.description ? <p>{item.description}</p> : null}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h3>Education</h3>
        {profile.education.length === 0 ? (
          <p>No education listed.</p>
        ) : (
          <ul className="print-plain-list">
            {profile.education.map((item) => (
              <li key={`${item.school}-${item.degree}`}>
                <p className="print-item-title">{item.school}</p>
                <p>{[item.degree, item.field].filter(Boolean).join(', ')}</p>
                <p className="print-item-meta">
                  {formatRange(item.startDate, item.endDate)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h3>Skills</h3>
        {profile.skills.length === 0 ? (
          <p>No skills listed.</p>
        ) : (
          <ul className="print-skill-list">
            {profile.skills.map((skill) => (
              <li key={skill}>{skill}</li>
            ))}
          </ul>
        )}
      </section>
    </article>
  );
}

type PrintProfilesProps = {
  profiles: Profile[];
};

// Hidden on screen. Print and PDF export use this dedicated one-page layout.
export function PrintProfiles({ profiles }: PrintProfilesProps) {
  if (profiles.length === 0) {
    return null;
  }

  const isCompare = profiles.length > 1;

  return (
    <div className="print-only" hidden aria-hidden="true">
      <div className="print-banner">
        <p className="print-kicker">LinkedIn Profile Viewer</p>
        <p className="print-banner-title">
          {isCompare ? 'Profile comparison' : 'Professional profile'}
        </p>
      </div>
      <div className={isCompare ? 'print-compare-grid' : 'print-single-grid'}>
        {profiles.map((profile) => (
          <PrintableProfile key={profile.profileUrl} profile={profile} />
        ))}
      </div>
      <p className="print-footer">
        Public professional information exported from LinkedIn Profile Viewer
      </p>
    </div>
  );
}
