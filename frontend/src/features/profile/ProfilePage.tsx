import { CloudOff, Link2Off, Loader2, SearchX } from 'lucide-react';
import { useState } from 'react';

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { ApiError, fetchProfile } from '@/lib/api';
import { isLinkedInProfileUrl } from '@/lib/linkedinUrl';
import type { Profile } from '@/types/profile';

import { ProfileSearchForm } from './ProfileSearchForm';
import { ProfileView } from './ProfileView';

// UI states required by the assignment: loading, invalid URL, not found, data-source error, success.
type ViewState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'invalid'; message: string }
  | { status: 'not_found'; message: string }
  | { status: 'error'; message: string }
  | { status: 'success'; profile: Profile };

// Map API error codes onto the matching on-screen state.
function getErrorState(error: unknown): ViewState {
  if (error instanceof ApiError) {
    if (error.code === 'INVALID_URL') {
      return { status: 'invalid', message: error.message };
    }
    if (error.code === 'PROFILE_NOT_FOUND') {
      return { status: 'not_found', message: error.message };
    }
    return { status: 'error', message: error.message };
  }

  return {
    status: 'error',
    message: 'Unable to load the profile. Please try again.',
  };
}

// Owns the search flow: validate the URL, call the API, then render the matching state.
export function ProfilePage() {
  const [viewState, setViewState] = useState<ViewState>({ status: 'idle' });

  const handleSubmit = async (url: string) => {
    // Reject invalid URLs on the client so the API is not called.
    if (!isLinkedInProfileUrl(url)) {
      setViewState({
        status: 'invalid',
        message: 'Enter a valid LinkedIn profile URL.',
      });
      return;
    }

    setViewState({ status: 'loading' });

    try {
      const profile = await fetchProfile(url);
      setViewState({ status: 'success', profile });
    } catch (error) {
      setViewState(getErrorState(error));
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <div className="space-y-2">
        <h1 className="font-heading text-2xl font-medium">
          LinkedIn Profile Viewer
        </h1>
        <p className="text-sm text-muted-foreground">
          Paste a LinkedIn profile URL to view public professional information.
        </p>
      </div>

      <ProfileSearchForm
        isLoading={viewState.status === 'loading'}
        onSubmit={(url) => {
          void handleSubmit(url);
        }}
      />

      {/* Loading: spinner, plain text, and skeleton placeholders while the API responds. */}
      {viewState.status === 'loading' ? (
        <div className="space-y-3" aria-live="polite" aria-busy="true">
          <p className="flex items-center gap-2">
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            Loading profile...
          </p>
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      ) : null}

      {/* Invalid URL: shown after client validation or a 400 from the API. */}
      {viewState.status === 'invalid' ? (
        <Alert variant="destructive">
          <Link2Off aria-hidden="true" />
          <AlertTitle>Invalid URL</AlertTitle>
          <AlertDescription>{viewState.message}</AlertDescription>
        </Alert>
      ) : null}

      {/* Profile not found: the URL is valid, but the data source has no profile. */}
      {viewState.status === 'not_found' ? (
        <Alert>
          <SearchX aria-hidden="true" />
          <AlertTitle>Profile not found</AlertTitle>
          <AlertDescription>
            No public profile was found for this LinkedIn URL. Check the link and
            try again.
          </AlertDescription>
        </Alert>
      ) : null}

      {/* Data-source error: the lookup failed for a reason other than not found. */}
      {viewState.status === 'error' ? (
        <Alert variant="destructive">
          <CloudOff aria-hidden="true" />
          <AlertTitle>Could not load profile</AlertTitle>
          <AlertDescription>{viewState.message}</AlertDescription>
        </Alert>
      ) : null}

      {viewState.status === 'success' ? (
        <ProfileView profile={viewState.profile} />
      ) : null}
    </div>
  );
}
