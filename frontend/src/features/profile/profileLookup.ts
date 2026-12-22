import { ApiError, fetchProfile } from '@/lib/api';
import { isLinkedInProfileUrl } from '@/lib/linkedinUrl';
import type { Profile } from '@/types/profile';

// UI states required by the assignment: loading, invalid URL, not found, data-source error, success.
export type ViewState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'invalid'; message: string }
  | { status: 'not_found'; message: string }
  | { status: 'error'; message: string }
  | { status: 'success'; profile: Profile };

// Map API error codes onto the matching on-screen state.
export function getErrorState(error: unknown): ViewState {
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

export async function lookupProfile(url: string): Promise<ViewState> {
  // Reject invalid URLs on the client so the API is not called.
  if (!isLinkedInProfileUrl(url)) {
    return {
      status: 'invalid',
      message: 'Enter a valid LinkedIn profile URL.',
    };
  }

  try {
    const profile = await fetchProfile(url);
    return { status: 'success', profile };
  } catch (error) {
    return getErrorState(error);
  }
}
