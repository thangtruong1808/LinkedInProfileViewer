import { useState } from 'react';

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { ApiError, fetchProfile } from '@/lib/api';
import { isLinkedInProfileUrl } from '@/lib/linkedinUrl';
import type { Profile } from '@/types/profile';

import { ProfileSearchForm } from './ProfileSearchForm';
import { ProfileView } from './ProfileView';

type ViewState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'invalid'; message: string }
  | { status: 'not_found'; message: string }
  | { status: 'error'; message: string }
  | { status: 'success'; profile: Profile };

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

export function ProfilePage() {
  const [viewState, setViewState] = useState<ViewState>({ status: 'idle' });

  const handleSubmit = async (url: string) => {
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

      {viewState.status === 'loading' ? (
        <div className="space-y-3" aria-live="polite" aria-busy="true">
          <p>Loading profile...</p>
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      ) : null}

      {viewState.status === 'invalid' ? (
        <Alert variant="destructive">
          <AlertTitle>Invalid URL</AlertTitle>
          <AlertDescription>{viewState.message}</AlertDescription>
        </Alert>
      ) : null}

      {viewState.status === 'not_found' ? (
        <Alert>
          <AlertTitle>Profile not found</AlertTitle>
          <AlertDescription>{viewState.message}</AlertDescription>
        </Alert>
      ) : null}

      {viewState.status === 'error' ? (
        <Alert variant="destructive">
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
