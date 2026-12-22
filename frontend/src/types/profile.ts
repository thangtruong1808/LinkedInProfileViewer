export type ProfileExperience = {
  title: string;
  company: string;
  companyLogoUrl?: string | null;
  startDate: string | null;
  endDate: string | null;
  description: string | null;
};

export type ProfileEducation = {
  school: string;
  degree: string | null;
  field: string | null;
  startDate: string | null;
  endDate: string | null;
};

export type Profile = {
  profileUrl: string;
  name: string;
  headline: string | null;
  photoUrl: string | null;
  location: string | null;
  experience: ProfileExperience[];
  education: ProfileEducation[];
  skills: string[];
};

export type ApiErrorCode =
  'INVALID_URL' | 'PROFILE_NOT_FOUND' | 'DATA_SOURCE_ERROR' | 'INTERNAL_ERROR';
