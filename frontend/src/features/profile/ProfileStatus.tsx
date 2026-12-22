import { CloudOff, Link2Off, Loader2, SearchX } from 'lucide-react';

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

import { ProfileSkeleton } from './ProfileSkeleton';
import type { ViewState } from './profileLookup';

type ProfileStatusProps = {
  viewState: ViewState;
};

// Render loading, invalid URL, not found, and data-source error states.
export function ProfileStatus({ viewState }: ProfileStatusProps) {
  if (viewState.status === 'loading') {
    return (
      <div className="space-y-3" aria-live="polite" aria-busy="true">
        <p className="flex items-center gap-2">
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          Loading profile...
        </p>
        <ProfileSkeleton />
      </div>
    );
  }

  if (viewState.status === 'invalid') {
    return (
      <Alert variant="destructive">
        <Link2Off aria-hidden="true" />
        <AlertTitle>Invalid URL</AlertTitle>
        <AlertDescription>{viewState.message}</AlertDescription>
      </Alert>
    );
  }

  if (viewState.status === 'not_found') {
    return (
      <Alert>
        <SearchX aria-hidden="true" />
        <AlertTitle>Profile not found</AlertTitle>
        <AlertDescription>
          No public profile was found for this LinkedIn URL. Check the link and
          try again.
        </AlertDescription>
      </Alert>
    );
  }

  if (viewState.status === 'error') {
    return (
      <Alert variant="destructive">
        <CloudOff aria-hidden="true" />
        <AlertTitle>Could not load profile</AlertTitle>
        <AlertDescription>{viewState.message}</AlertDescription>
      </Alert>
    );
  }

  return null;
}
