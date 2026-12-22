import { useState } from 'react';

type CompanyLogoProps = {
  company: string;
  logoUrl?: string | null;
};

// Show a company logo when the data source provides one, otherwise fall back to the company initial.
export function CompanyLogo({ company, logoUrl }: CompanyLogoProps) {
  const [failed, setFailed] = useState(false);
  const initial = company.trim().charAt(0).toUpperCase() || '?';

  if (logoUrl && !failed) {
    return (
      <img
        src={logoUrl}
        alt={`${company} logo`}
        className="size-10 shrink-0 rounded-md object-cover ring-1 ring-foreground/10"
        onError={() => {
          setFailed(true);
        }}
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className="flex size-10 shrink-0 items-center justify-center rounded-md bg-muted text-sm font-medium text-muted-foreground"
    >
      {initial}
    </div>
  );
}
