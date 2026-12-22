import { HttpError } from '../errors/HttpError.js';
import type {
  Profile,
  ProfileEducation,
  ProfileExperience,
} from '../types/profile.js';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function asString(value: unknown): string | null {
  if (typeof value !== 'string') {
    return null;
  }

  const trimmed = value.trim();
  return trimmed ? trimmed : null;
}

function firstString(
  record: Record<string, unknown>,
  keys: string[],
): string | null {
  for (const key of keys) {
    const value = asString(record[key]);
    if (value) {
      return value;
    }
  }

  return null;
}

function asArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

function unwrapProfilePayload(raw: unknown): Record<string, unknown> {
  if (!isRecord(raw)) {
    throw new HttpError(
      502,
      'DATA_SOURCE_ERROR',
      'The profile data source returned an unexpected payload.',
    );
  }

  const nestedKeys = ['profile', 'data', 'person', 'result'];
  for (const key of nestedKeys) {
    const nested = raw[key];
    if (isRecord(nested)) {
      return nested;
    }
  }

  return raw;
}

function mapExperience(value: unknown): ProfileExperience | null {
  if (!isRecord(value)) {
    return null;
  }

  const title = firstString(value, ['title', 'role', 'position']);
  const company = firstString(value, [
    'company',
    'companyName',
    'organization',
  ]);

  if (!title && !company) {
    return null;
  }

  return {
    title: title ?? 'Unknown role',
    company: company ?? 'Unknown company',
    companyLogoUrl: firstString(value, [
      'companyLogoUrl',
      'companyLogo',
      'logoUrl',
      'logo',
      'companyImage',
    ]),
    startDate: firstString(value, ['startDate', 'startsAt', 'start']),
    endDate: firstString(value, ['endDate', 'endsAt', 'end']),
    description: firstString(value, ['description', 'summary']),
  };
}

function mapEducation(value: unknown): ProfileEducation | null {
  if (!isRecord(value)) {
    return null;
  }

  const school = firstString(value, ['school', 'schoolName', 'institution']);
  if (!school) {
    return null;
  }

  return {
    school,
    degree: firstString(value, ['degree', 'degreeName']),
    field: firstString(value, ['field', 'fieldOfStudy', 'major']),
    startDate: firstString(value, ['startDate', 'startsAt', 'start']),
    endDate: firstString(value, ['endDate', 'endsAt', 'end']),
  };
}

function mapSkill(value: unknown): string | null {
  if (typeof value === 'string') {
    return asString(value);
  }

  if (isRecord(value)) {
    return firstString(value, ['name', 'skill', 'title']);
  }

  return null;
}

export function mapProfile(raw: unknown, profileUrl: string): Profile {
  const payload = unwrapProfilePayload(raw);
  const name =
    firstString(payload, ['name', 'fullName', 'full_name']) ??
    [asString(payload.firstName), asString(payload.lastName)]
      .filter((part): part is string => Boolean(part))
      .join(' ');

  if (!name) {
    throw new HttpError(
      502,
      'DATA_SOURCE_ERROR',
      'The profile data source did not return a name.',
    );
  }

  return {
    profileUrl,
    name,
    headline: firstString(payload, ['headline', 'title', 'occupation']),
    photoUrl: firstString(payload, [
      'photoUrl',
      'profilePictureUrl',
      'profile_picture',
      'avatar',
      'avatarUrl',
      'imageUrl',
    ]),
    location: firstString(payload, ['location', 'locationName']),
    experience: asArray(
      payload.experience ?? payload.experiences ?? payload.positions,
    )
      .map(mapExperience)
      .filter((item): item is ProfileExperience => item !== null),
    education: asArray(payload.education ?? payload.educations)
      .map(mapEducation)
      .filter((item): item is ProfileEducation => item !== null),
    skills: asArray(payload.skills)
      .map(mapSkill)
      .filter((item): item is string => item !== null),
  };
}
