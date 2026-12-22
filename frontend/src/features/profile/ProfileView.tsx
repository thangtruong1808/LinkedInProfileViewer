import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import type { Profile } from '@/types/profile';

function formatRange(startDate: string | null, endDate: string | null): string {
  if (!startDate && !endDate) {
    return '';
  }

  return `${startDate ?? 'Unknown'} – ${endDate ?? 'Present'}`;
}

type ProfileViewProps = {
  profile: Profile;
};

export function ProfileView({ profile }: ProfileViewProps) {
  return (
    <div className="flex flex-col gap-4">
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

      <Card>
        <CardHeader>
          <CardTitle>Experience</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {profile.experience.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No experience listed.
            </p>
          ) : (
            profile.experience.map((item) => (
              <div key={`${item.company}-${item.title}-${item.startDate}`}>
                <p className="font-medium break-words">{item.title}</p>
                <p className="text-sm break-words">{item.company}</p>
                <p className="text-sm text-muted-foreground">
                  {formatRange(item.startDate, item.endDate)}
                </p>
                {item.description ? (
                  <p className="mt-1 text-sm break-words">{item.description}</p>
                ) : null}
              </div>
            ))
          )}
        </CardContent>
      </Card>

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
