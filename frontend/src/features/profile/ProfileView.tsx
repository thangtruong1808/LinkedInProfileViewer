import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import type { Profile } from '@/types/profile';

import { CompanyLogo } from './CompanyLogo';

// Show a readable date range. A missing end date means the role or study is current.
function formatRange(startDate: string | null, endDate: string | null): string {
  if (!startDate && !endDate) {
    return '';
  }

  return `${startDate ?? 'Unknown'} – ${endDate ?? 'Present'}`;
}

type ProfileViewProps = {
  profile: Profile;
};

// Profile layout required by the assignment: header first, then experience, education, and skills.
export function ProfileView({ profile }: ProfileViewProps) {
  return (
    <div className="print-profile flex flex-col gap-4">
      {/* Header: photo if the data source returned one, then name, headline, and location. */}
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            {profile.photoUrl ? (
              <img
                src={profile.photoUrl}
                alt={`${profile.name} profile photo`}
                className="size-20 rounded-full object-cover"
              />
            ) : null}
            <div className="min-w-0">
              <CardTitle className="text-2xl break-words">
                {profile.name}
              </CardTitle>
              {profile.headline ? (
                <CardDescription className="break-words">
                  {profile.headline}
                </CardDescription>
              ) : null}
              {profile.location ? (
                <p className="text-sm text-muted-foreground">
                  {profile.location}
                </p>
              ) : null}
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Experience timeline: logo, title, company, dates, and description when available. */}
      <Card>
        <CardHeader>
          <CardTitle>Experience</CardTitle>
        </CardHeader>
        <CardContent>
          {profile.experience.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No experience listed.
            </p>
          ) : (
            <ol className="relative space-y-6 border-l border-border pl-6">
              {profile.experience.map((item) => (
                <li
                  key={`${item.company}-${item.title}-${item.startDate}`}
                  className="relative"
                >
                  <span className="absolute top-3 -left-[1.6rem] size-3 rounded-full bg-primary" />
                  <div className="flex gap-3">
                    <CompanyLogo
                      company={item.company}
                      logoUrl={item.companyLogoUrl}
                    />
                    <div className="min-w-0">
                      <p className="font-medium break-words">{item.title}</p>
                      <p className="text-sm break-words">{item.company}</p>
                      <p className="text-sm text-muted-foreground">
                        {formatRange(item.startDate, item.endDate)}
                      </p>
                      {item.description ? (
                        <p className="mt-1 text-sm break-words">
                          {item.description}
                        </p>
                      ) : null}
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </CardContent>
      </Card>

      {/* Education: school, degree or field, and dates. */}
      <Card>
        <CardHeader>
          <CardTitle>Education</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {profile.education.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No education listed.
            </p>
          ) : (
            profile.education.map((item) => (
              <div key={`${item.school}-${item.degree}`}>
                <p className="font-medium break-words">{item.school}</p>
                <p className="text-sm break-words">
                  {[item.degree, item.field].filter(Boolean).join(', ')}
                </p>
                <p className="text-sm text-muted-foreground">
                  {formatRange(item.startDate, item.endDate)}
                </p>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      {/* Skills: wrap as chips so the list stays readable on a phone. */}
      <Card>
        <CardHeader>
          <CardTitle>Skills</CardTitle>
        </CardHeader>
        <CardContent>
          {profile.skills.length === 0 ? (
            <p className="text-sm text-muted-foreground">No skills listed.</p>
          ) : (
            <ul className="flex flex-wrap gap-2">
              {profile.skills.map((skill) => (
                <li
                  key={skill}
                  className="rounded-full bg-muted px-3 py-1 text-sm break-words"
                >
                  {skill}
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
