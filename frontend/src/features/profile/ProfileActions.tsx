import { Download, Printer } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { downloadProfilesJson, exportProfilePdf } from '@/lib/exportProfile';
import type { Profile } from '@/types/profile';

type ProfileActionsProps = {
  profiles: Profile[];
};

// One export bar for the loaded profile, or for a comparison of two profiles.
export function ProfileActions({ profiles }: ProfileActionsProps) {
  if (profiles.length === 0) {
    return null;
  }

  return (
    <div className="no-print flex flex-wrap gap-2">
      <Button
        type="button"
        variant="outline"
        onClick={() => {
          downloadProfilesJson(profiles);
        }}
      >
        <Download />
        Export JSON
      </Button>
      <Button
        type="button"
        variant="outline"
        onClick={() => {
          exportProfilePdf();
        }}
      >
        <Printer />
        Export PDF
      </Button>
    </div>
  );
}
