# AI usage

## Tools

- Cursor with Grok 4.7

## What AI was used for

- Project skeleton, TypeScript/Vite/Express configuration, linting, and CI
- Profile URL validation, provider/mapper structure, cache wiring, and UI states
- Unit/integration tests and README draft sections

## What AI was not used for

- Creating Monid, Upstash, Vercel, or GitHub accounts
- Recording the demo video or sending the submission email

## Example of rejecting or fixing AI output

The first cache suggestion was an in-memory `Map` on the Express server. That is unreliable on Vercel because the backend runs as serverless functions and memory is not shared across invocations. The implementation was changed to Upstash Redis for production, with an in-memory cache only in tests, a 24-hour TTL, fail-open behavior if Redis is down, and an `X-Cache` header so a repeated URL can be shown as a HIT.

Another fix: TypeScript `baseUrl` was removed after the editor reported it as deprecated. The `@/` alias still works through `paths` and the Vite resolve alias.

## Human review

Every submitted line should be reviewed before the interview. Check env files, that no secrets are committed, and that fixture mode is not used in production.
