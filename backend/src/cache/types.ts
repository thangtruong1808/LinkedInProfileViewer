import type { Profile } from '../types/profile.js';

export type ProfileCache = {
  get: (key: string) => Promise<Profile | null>;
  set: (key: string, value: Profile, ttlSeconds: number) => Promise<void>;
  clear: () => Promise<void>;
};
