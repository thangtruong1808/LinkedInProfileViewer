# LinkedIn Profile Viewer

Paste a LinkedIn profile URL and view that person's public professional information: name, headline, photo if available, experience, education, and skills.

## Stack

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS v4, shadcn/ui
- **Backend:** Express 5, TypeScript, Zod
- **Cache:** Upstash Redis on Vercel; in-memory cache in tests
- **Tooling:** npm, ESLint, Prettier, Vitest
- **Node:** current LTS (see `.nvmrc`)

## Setup

1. Install Node.js 26 LTS (`nvm use` reads `.nvmrc`).
2. Copy environment files:

```bash
cp frontend/.env.example frontend/.env
cp backend/.env.example backend/.env
```

3. Install dependencies:

```bash
npm run install:all
```

4. Start both apps:

```bash
npm run dev
```

- Frontend: [http://localhost:5173](http://localhost:5173)
- Backend: [http://localhost:3001/api/health](http://localhost:3001/api/health)

Leave `VITE_API_URL` empty in development so Vite proxies `/api` to the backend.

Without `MONID_API_KEY`, the backend uses fixture profiles:

- `https://www.linkedin.com/in/jane-doe`
- `https://www.linkedin.com/in/alex-chen`
- `https://www.linkedin.com/in/missing-person` → not found
- `https://www.linkedin.com/in/source-down` → data-source error

## Architecture

```text
Browser → GET /api/profiles?url=...
       → validate LinkedIn URL
       → cache lookup
       → provider (Monid or fixture)
       → map to Profile JSON
```

- `frontend/src/features/profile/` renders the form, states, and profile page.
- `backend/src/utils/linkedinUrl.ts` validates and normalizes profile URLs.
- `backend/src/providers/` talks to Monid or local fixtures.
- `backend/src/services/profileMapper.ts` maps vendor JSON to the internal `Profile` model.
- `backend/src/cache/` stores mapped profiles for 24 hours.

`GET /api/profiles` returns:

- `200` profile JSON, plus `X-Cache: HIT` or `MISS`
- `400` invalid URL
- `404` profile not found
- `502` data-source error

## Data

### Options investigated

- **Official LinkedIn API:** free Sign In with LinkedIn only returns the signed-in member. Looking up other people needs partner approval.
- **Direct scraping of public LinkedIn pages:** no API key, but it is brittle, often blocked, and conflicts with LinkedIn's terms.
- **Proxycurl:** shut down in 2025 after LinkedIn litigation.
- **Paid enrichment APIs** (Enrich Layer, ScrapIn, People Data Labs): usable, but the free allowance is a short trial or paid credits.
- **Monid free LinkedIn enrich:** `POST /v1/run` with provider `sft` and endpoint `/free/linkedin/enrich`. Public docs describe headline, experience, education, and skills. Free tier is 30 profile reads per day, no card required.

### Choice

The backend uses **Monid** when `MONID_API_KEY` is set. Tests and local demo without a key use **fixtures**, so CI never needs secrets.

Monid was chosen because it can look up a public profile by URL, returns the fields this assignment needs, and has a permanent free daily quota that fits a take-home demo.

### Risks and limits

- This is a third-party source, not an official LinkedIn API. Availability, field coverage, and rate limits can change.
- Free quota is 30 profile reads per day. After that, lookups fail until the quota resets.
- Some profiles are private, incomplete, or missing photo/skills.
- Cached personal data is kept for 24 hours only.
- Fixture mode is for tests and local demo. Production should set `PROFILE_PROVIDER=monid` and `MONID_API_KEY`.

## Cache

Vercel runs Express as serverless functions, so an in-memory `Map` is not reliable across invocations. Production cache uses Upstash Redis REST.

- Keys are normalized LinkedIn URLs
- TTL is 24 hours (`CACHE_TTL_SECONDS=86400`)
- If Redis fails or quota is exhausted, the API skips cache and calls the data source
- Tests use the in-memory cache and do not need Upstash keys

## Environment variables

Backend [`.env.example`](backend/.env.example):

- `PORT`, `NODE_ENV`, `CORS_ORIGIN`
- `PROFILE_PROVIDER` (`fixture` or `monid`)
- `MONID_API_KEY`
- `UPSTASH_REDIS_REST_URL`
- `UPSTASH_REDIS_REST_TOKEN`
- `CACHE_TTL_SECONDS`

Frontend [`frontend/.env.example`](frontend/.env.example):

- `VITE_API_URL` — empty in local development. Never put secrets in `VITE_` variables.

## Scripts

| Script                     | Purpose                                          |
| -------------------------- | ------------------------------------------------ |
| `npm run dev`              | Start frontend and backend together              |
| `npm run install:all`      | Install root, frontend, and backend dependencies |
| `npm run lint`             | Lint and Prettier-check both apps                |
| `npm run typecheck`        | Typecheck both apps                              |
| `npm test`                 | Run unit tests                                   |
| `npm run test:integration` | Run integration tests                            |
| `npm run build`            | Build both apps                                  |

## Testing

Tests do not require API keys.

- URL validation and profile mapping unit tests
- Cache unit tests, including fail-open behavior
- Integration tests for valid URL, invalid URL, not found, data-source error, and cache HIT on the second request

## CI/CD

GitHub Actions runs install, lint, typecheck, unit tests, integration tests, and build on every push and pull request. CI does not need Monid or Upstash secrets.

![CI](https://github.com/thangtruong1808/LinkedInProfileViewer/actions/workflows/ci.yml/badge.svg)

Deployed URL: add after Vercel deploy.

Merging to `main` should auto-deploy both Vercel projects.

## Deploy

Create two Vercel Hobby projects from this repository.

- Frontend root: `frontend`, set `VITE_API_URL` to the backend URL
- Backend root: `backend`, set `NODE_ENV=production`, `CORS_ORIGIN`, `PROFILE_PROVIDER=monid`, `MONID_API_KEY`, and the Upstash variables

Keep secrets in Vercel and GitHub settings, never in the repo.

## What I would do next

- Verify a live Monid response and tighten the mapper to the exact payload
- Add Playwright coverage for the profile flow
- Add JSON export
- Show company logos and a timeline if the data source provides them

## Manual steps

1. Create a Monid API key and put it in local `backend/.env` and Vercel backend env.
2. Create a free Upstash Redis database and set the REST URL/token on the Vercel backend project.
3. Protect `main`: require the CI check and a pull request before merge.
4. Deploy both Vercel projects and update CORS / `VITE_API_URL`.
5. Record the 5–10 minute demo video and send the GitHub, deploy, and video links.
