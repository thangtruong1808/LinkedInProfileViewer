import { HttpError } from '../errors/HttpError.js';
import type { LinkedInProfileUrl } from '../utils/linkedinUrl.js';
import type { ProfileProvider } from './types.js';

const MONID_BASE_URL = 'https://api.monid.ai';
const TERMINAL_STATUSES = new Set([
  'COMPLETED',
  'FAILED',
  'BLOCKED',
  'STOPPED',
  'TIMED_OUT',
]);

type MonidRun = {
  runId?: string;
  status?: string;
  output?: unknown;
  providerResponse?: {
    httpStatus?: number;
    error?: { message?: string };
  };
  reason?: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

async function readJson(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    throw new HttpError(
      502,
      'DATA_SOURCE_ERROR',
      'The profile data source returned invalid JSON.',
    );
  }
}

function asRun(value: unknown): MonidRun {
  return isRecord(value) ? (value as MonidRun) : {};
}

async function pollRun(apiKey: string, runId: string): Promise<MonidRun> {
  for (let attempt = 0; attempt < 20; attempt += 1) {
    const response = await fetch(`${MONID_BASE_URL}/v1/runs/${runId}`, {
      headers: { Authorization: `Bearer ${apiKey}` },
    });
    const run = asRun(await readJson(response));

    if (run.status && TERMINAL_STATUSES.has(run.status)) {
      return run;
    }

    await new Promise((resolve) => {
      setTimeout(resolve, 1000);
    });
  }

  throw new HttpError(
    504,
    'DATA_SOURCE_ERROR',
    'The profile data source timed out.',
  );
}

function throwForRun(run: MonidRun, httpStatus: number): never {
  const providerStatus = run.providerResponse?.httpStatus ?? httpStatus;

  if (providerStatus === 404 || httpStatus === 404) {
    throw new HttpError(404, 'PROFILE_NOT_FOUND', 'Profile not found.');
  }

  throw new HttpError(
    502,
    'DATA_SOURCE_ERROR',
    'The profile data source could not return this profile.',
  );
}

export function createMonidProvider(apiKey: string): ProfileProvider {
  return {
    async fetchRawProfile(profileUrl: LinkedInProfileUrl): Promise<unknown> {
      let response: Response;
      try {
        response = await fetch(`${MONID_BASE_URL}/v1/run`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            provider: 'sft',
            endpoint: '/free/linkedin/enrich',
            input: { url: profileUrl.canonicalUrl },
          }),
        });
      } catch {
        throw new HttpError(
          502,
          'DATA_SOURCE_ERROR',
          'The profile data source could not be reached.',
        );
      }

      const payload = await readJson(response);
      let run = asRun(payload);

      if (response.status === 202 && run.runId) {
        run = await pollRun(apiKey, run.runId);
      }

      if (response.status === 401 || response.status === 403) {
        throw new HttpError(
          502,
          'DATA_SOURCE_ERROR',
          'The profile data source rejected the request.',
        );
      }

      if (
        run.status &&
        run.status !== 'COMPLETED' &&
        TERMINAL_STATUSES.has(run.status)
      ) {
        throwForRun(run, response.status);
      }

      const providerStatus =
        run.providerResponse?.httpStatus ?? response.status;
      if (providerStatus === 404 || response.status === 404) {
        throw new HttpError(404, 'PROFILE_NOT_FOUND', 'Profile not found.');
      }

      if (!response.ok && response.status !== 202) {
        throwForRun(run, response.status);
      }

      if (providerStatus >= 400) {
        throwForRun(run, providerStatus);
      }

      if (run.output === undefined || run.output === null) {
        throw new HttpError(404, 'PROFILE_NOT_FOUND', 'Profile not found.');
      }

      return run.output;
    },
  };
}
