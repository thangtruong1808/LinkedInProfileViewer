import { config as loadEnv } from 'dotenv';
import { z } from 'zod';

loadEnv();

const emptyToUndefined = (value: unknown): unknown =>
  value === '' || value === undefined ? undefined : value;

const envSchema = z.object({
  PORT: z.preprocess(
    emptyToUndefined,
    z.coerce.number().int().positive().default(3001),
  ),
  NODE_ENV: z.preprocess(
    emptyToUndefined,
    z.enum(['development', 'test', 'production']).default('development'),
  ),
  CORS_ORIGIN: z.string().url(),
  PROFILE_PROVIDER: z.preprocess(
    emptyToUndefined,
    z.enum(['monid', 'fixture']).optional(),
  ),
  MONID_API_KEY: z.preprocess(emptyToUndefined, z.string().min(1).optional()),
  UPSTASH_REDIS_REST_URL: z.preprocess(
    emptyToUndefined,
    z.string().url().optional(),
  ),
  UPSTASH_REDIS_REST_TOKEN: z.preprocess(
    emptyToUndefined,
    z.string().min(1).optional(),
  ),
  CACHE_TTL_SECONDS: z.preprocess(
    emptyToUndefined,
    z.coerce.number().int().positive().default(86400),
  ),
});

export type Env = z.infer<typeof envSchema> & {
  PROFILE_PROVIDER: 'monid' | 'fixture';
};

function readEnv(): Env {
  const parsed = envSchema.safeParse({
    PORT: process.env.PORT,
    NODE_ENV: process.env.NODE_ENV,
    CORS_ORIGIN: process.env.CORS_ORIGIN,
    PROFILE_PROVIDER: process.env.PROFILE_PROVIDER,
    MONID_API_KEY: process.env.MONID_API_KEY,
    UPSTASH_REDIS_REST_URL: process.env.UPSTASH_REDIS_REST_URL,
    UPSTASH_REDIS_REST_TOKEN: process.env.UPSTASH_REDIS_REST_TOKEN,
    CACHE_TTL_SECONDS: process.env.CACHE_TTL_SECONDS,
  });

  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid environment variables: ${details}`);
  }

  const profileProvider =
    parsed.data.PROFILE_PROVIDER ??
    (parsed.data.MONID_API_KEY ? 'monid' : 'fixture');

  if (profileProvider === 'monid' && !parsed.data.MONID_API_KEY) {
    throw new Error(
      'Invalid environment variables: MONID_API_KEY is required when PROFILE_PROVIDER=monid',
    );
  }

  return {
    ...parsed.data,
    PROFILE_PROVIDER: profileProvider,
  };
}

export const env = readEnv();
