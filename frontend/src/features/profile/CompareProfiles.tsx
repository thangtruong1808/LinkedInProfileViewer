import { useState } from 'react';

import type { Profile } from '@/types/profile';

import { CompareSearchForm } from './CompareSearchForm';
import { ProfileActions } from './ProfileActions';
import { lookupProfile, type ViewState } from './profileLookup';
import { ProfileStatus } from './ProfileStatus';
import { ProfileView } from './ProfileView';
import { PrintProfiles } from './PrintProfiles';

type CompareColumnProps = {
  viewState: ViewState;
};

function CompareColumn({ viewState }: CompareColumnProps) {
  return (
    <div className="min-w-0">
      <ProfileStatus viewState={viewState} />
      {viewState.status === 'success' ? (
        <ProfileView profile={viewState.profile} />
      ) : null}
    </div>
  );
}

function getSuccessfulProfiles(
  leftState: ViewState,
  rightState: ViewState,
): Profile[] {
  return [leftState, rightState]
    .filter((state) => state.status === 'success')
    .map((state) => state.profile);
}

// Load two profiles in parallel and show them side by side on desktop, stacked on a phone.
export function CompareProfiles() {
  const [leftState, setLeftState] = useState<ViewState>({ status: 'idle' });
  const [rightState, setRightState] = useState<ViewState>({ status: 'idle' });

  const isLoading =
    leftState.status === 'loading' || rightState.status === 'loading';
  const successfulProfiles = getSuccessfulProfiles(leftState, rightState);

  const handleSubmit = async (leftUrl: string, rightUrl: string) => {
    setLeftState({ status: 'loading' });
    setRightState({ status: 'loading' });

    const [leftResult, rightResult] = await Promise.all([
      lookupProfile(leftUrl),
      lookupProfile(rightUrl),
    ]);

    setLeftState(leftResult);
    setRightState(rightResult);
  };

  return (
    <div className="flex flex-col gap-6">
      <CompareSearchForm
        isLoading={isLoading}
        onSubmit={(leftUrl, rightUrl) => {
          void handleSubmit(leftUrl, rightUrl);
        }}
      />
      {successfulProfiles.length > 0 ? (
        <ProfileActions profiles={successfulProfiles} />
      ) : null}
      <div className="no-print grid gap-6 lg:grid-cols-2">
        <CompareColumn viewState={leftState} />
        <CompareColumn viewState={rightState} />
      </div>
      <PrintProfiles profiles={successfulProfiles} />
    </div>
  );
}
