import { Columns2, UserRound } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { isLinkedInProfileUrl } from '@/lib/linkedinUrl';

import { CompareProfiles } from './CompareProfiles';
import { LinkedInLogo } from './LinkedInLogo';
import { ProfileActions } from './ProfileActions';
import { lookupProfile, type ViewState } from './profileLookup';
import { ProfileSearchForm } from './ProfileSearchForm';
import { ProfileStatus } from './ProfileStatus';
import { ProfileView } from './ProfileView';
import { PrintProfiles } from './PrintProfiles';

type PageMode = 'single' | 'compare';

// Owns the search flow: validate the URL, call the API, then render the matching state.
export function ProfilePage() {
  const [mode, setMode] = useState<PageMode>('single');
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
    setViewState(await lookupProfile(url));
  };

  return (
    <div
      className={`mx-auto flex w-full flex-col gap-6 ${
        mode === 'compare' ? 'max-w-6xl' : 'max-w-3xl'
      }`}
    >
      <div className="no-print space-y-2">
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <LinkedInLogo />
          <h1 className="min-w-0 font-heading text-xl leading-tight font-medium break-words sm:text-2xl">
            LinkedIn Profile Viewer
          </h1>
        </div>
        <p className="text-sm break-words text-muted-foreground">
          Paste a LinkedIn profile URL to view public professional information.
        </p>
      </div>

      <div className="no-print flex flex-wrap gap-2">
        <Button
          type="button"
          variant={mode === 'single' ? 'default' : 'outline'}
          onClick={() => {
            setMode('single');
          }}
        >
          <UserRound />
          Single profile
        </Button>
        <Button
          type="button"
          variant={mode === 'compare' ? 'default' : 'outline'}
          onClick={() => {
            setMode('compare');
          }}
        >
          <Columns2 />
          Compare two profiles
        </Button>
      </div>

      {mode === 'single' ? (
        <>
          <ProfileSearchForm
            isLoading={viewState.status === 'loading'}
            onSubmit={(url) => {
              void handleSubmit(url);
            }}
          />

          <div className="no-print">
            <ProfileStatus viewState={viewState} />
          </div>

          {viewState.status === 'success' ? (
            <div className="flex flex-col gap-3">
              <ProfileActions profiles={[viewState.profile]} />
              <div className="no-print">
                <ProfileView profile={viewState.profile} />
              </div>
              <PrintProfiles profiles={[viewState.profile]} />
            </div>
          ) : null}
        </>
      ) : (
        <CompareProfiles />
      )}
    </div>
  );
}
