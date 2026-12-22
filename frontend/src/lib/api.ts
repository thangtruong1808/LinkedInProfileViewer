import type { ApiErrorCode, Profile } from '@/types/profile';
import type { HealthResponse } from '@/types/health';

const apiBaseUrl = import.meta.env.VITE_API_URL ?? '';

export class ApiError extends Error {
  readonly status: number;
  readonly code: ApiErrorCode;

  constructor(status: number, code: ApiErrorCode, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

function isHealthResponse(value: unknown): value is HealthResponse {
  return (
    typeof value === 'object' &&
    value !== null &&
    'status' in value &&
    value.status === 'ok'
  );
}

function isProfile(value: unknown): value is Profile {
  return (
    typeof value === 'object' &&
    value !== null &&
    'name' in value &&
    typeof value.name === 'string' &&
    'experience' in value &&
    Array.isArray(value.experience) &&
    'education' in value &&
    Array.isArray(value.education) &&
    'skills' in value &&
    Array.isArray(value.skills)
  );
}

function readError(value: unknown): { code: ApiErrorCode; message: string } {
  if (
    typeof value === 'object' &&
    value !== null &&
    'error' in value &&
    typeof value.error === 'object' &&
    value.error !== null
  ) {
    const error = value.error as { code?: unknown; message?: unknown };
    const code =
      error.code === 'INVALID_URL' ||
      error.code === 'PROFILE_NOT_FOUND' ||
      error.code === 'DATA_SOURCE_ERROR'
        ? error.code
        : 'INTERNAL_ERROR';
    const message =
      typeof error.message === 'string'
        ? error.message
        : 'Something went wrong.';
    return { code, message };
  }

  return { code: 'INTERNAL_ERROR', message: 'Something went wrong.' };
}

export async function fetchHealth(): Promise<HealthResponse> {
  const response = await fetch(`${apiBaseUrl}/api/health`);

  if (!response.ok) {
    throw new Error(`Health check failed with status ${response.status}`);
  }

  const data: unknown = await response.json();

  if (!isHealthResponse(data)) {
    throw new Error('Unexpected health response');
  }

  return data;
}

export async function fetchProfile(url: string): Promise<Profile> {
  const response = await fetch(
    `${apiBaseUrl}/api/profiles?url=${encodeURIComponent(url)}`,
  );
  const data: unknown = await response.json();

  if (!response.ok) {
    const error = readError(data);
    throw new ApiError(response.status, error.code, error.message);
  }

  if (!isProfile(data)) {
    throw new ApiError(
      502,
      'DATA_SOURCE_ERROR',
      'The server returned an unexpected profile.',
    );
  }

  return data;
}
