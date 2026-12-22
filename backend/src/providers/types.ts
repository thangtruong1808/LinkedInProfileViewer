import type { LinkedInProfileUrl } from '../utils/linkedinUrl.js';

export type ProfileProvider = {
  fetchRawProfile: (profileUrl: LinkedInProfileUrl) => Promise<unknown>;
};
