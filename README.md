# LinkedIn Profile Viewer

![CI](https://github.com/thangtruong1808/LinkedInProfileViewer/actions/workflows/ci.yml/badge.svg)

Paste a LinkedIn profile URL and view that person's public professional information: name, headline, photo if available, experience, education, and skills.

## Live app

- **Frontend:** [https://linked-in-profile-viewer-g44r.vercel.app](https://linked-in-profile-viewer-g44r.vercel.app)
- **Backend:** [https://linked-in-profile-viewer.vercel.app](https://linked-in-profile-viewer.vercel.app)
- **Backend health:** [https://linked-in-profile-viewer.vercel.app/api/health](https://linked-in-profile-viewer.vercel.app/api/health)
- **GitHub:** [https://github.com/thangtruong1808/LinkedInProfileViewer](https://github.com/thangtruong1808/LinkedInProfileViewer)
- **CI:** [GitHub Actions](https://github.com/thangtruong1808/LinkedInProfileViewer/actions/workflows/ci.yml)

Open the frontend, paste a public LinkedIn profile URL such as `https://www.linkedin.com/in/<username>`, and submit. The page shows loading, invalid URL, profile not found, data-source error, or the profile. You can also compare two profiles, export JSON or PDF, and switch light, dark, or system theme.

## Stack

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS v4, shadcn/ui
- **Backend:** Express 5, TypeScript, Zod
- **Cache:** Upstash Redis on Vercel; in-memory cache in tests
- **Host:** two Vercel Hobby projects, frontend and backend
- **Tooling:** npm, ESLint, Prettier, Vitest, Playwright
- **Node:** current LTS (see `.nvmrc`)

## Setup

The live app is the main way to try this project. Local setup is for development and review.

1. Install Node.js 26 LTS (`nvm use` reads `.nvmrc`).
2. Copy environment files:

```bash
cp frontend/.env.example frontend/.env
cp backend/.env.example backend/.env
```

3. Install dependencies:

```bash
npm run install:all
npx playwright install chromium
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

Production uses Monid, so those fixture URLs are only for local/CI.

## Architecture

```text
Browser
  → frontend on Vercel
  → GET /api/profiles?url=...
  → validate and normalize the LinkedIn URL
  → cache lookup (Upstash Redis, TTL 24h)
  → provider (Monid in production, fixtures in tests)
  → map vendor JSON to the internal Profile model
  → return profile JSON + X-Cache: HIT|MISS
```

- `frontend/src/features/profile/` renders the form, UI states, and profile page.
- `backend/src/utils/linkedinUrl.ts` validates and normalizes profile URLs, including country hosts such as `vn.linkedin.com`.
- `backend/src/providers/` talks to Monid or local fixtures.
- `backend/src/services/profileMapper.ts` maps vendor JSON to the internal `Profile` model.
- `backend/src/cache/` stores mapped profiles for 24 hours.

`GET /api/profiles` returns:

- `200` profile JSON, plus `X-Cache: HIT` or `MISS`
- `400` invalid URL
- `404` profile not found
- `502` data-source error

`GET /` returns a short JSON summary of the API so the backend host URL is readable in a browser.

## Data

### Options investigated

- **Official LinkedIn API:** free Sign In with LinkedIn only returns the signed-in member. Looking up other people needs partner approval.
- **Direct scraping of public LinkedIn pages:** no API key, but it is brittle, often blocked, and conflicts with LinkedIn's terms.
- **Proxycurl:** shut down in 2025 after LinkedIn litigation.
- **Paid enrichment APIs** (Enrich Layer, ScrapIn, People Data Labs): usable, but the free allowance is a short trial or paid credits.
- **Monid free LinkedIn enrich:** `POST /v1/run` with provider `sft` and endpoint `/free/linkedin/enrich`. It returns name, headline, photo, location, experience, education, and skills. Free tier is 30 profile reads per day, no card required.

### Choice

Production uses **Monid**. Tests and local demo without a key use **fixtures**, so CI never needs secrets.

Monid was chosen because it can look up a public profile by URL, returns the fields this assignment needs, and has a free daily quota that fits a take-home demo.

### Risks and limits

- This is a third-party source, not an official LinkedIn API. Availability, field coverage, and rate limits can change.
- Free quota is 30 profile reads per day. After that, lookups fail until the quota resets.
- Some profiles are private, incomplete, or missing photo/skills.
- Cached personal data is kept for 24 hours only.
- Fixture mode is for tests and local demo. Production uses `PROFILE_PROVIDER=monid` and `MONID_API_KEY`.

## Cache

Vercel runs Express as serverless functions, so an in-memory `Map` is not reliable across invocations. Production cache uses Upstash Redis REST.

- Keys are normalized LinkedIn URLs
- TTL is 24 hours (`CACHE_TTL_SECONDS=86400`)
- If Redis fails or quota is exhausted, the API skips cache and calls the data source
- Tests use the in-memory cache and do not need Upstash keys
- Repeat the same URL twice and the second response should return `X-Cache: HIT`

## Stretch goals

- Cache is implemented, so a repeated URL does not call the data source twice
- A loaded profile can be exported as JSON, or printed from a dedicated one-page layout and saved as PDF
- Two profiles can be compared side by side, with one shared export bar
- Experience is shown as a timeline, company logos appear when the data source provides them, loading uses skeletons, and the theme selector defaults to the system preference

## Environment variables

Backend [`.env.example`](backend/.env.example):

- `PORT`, `NODE_ENV`, `CORS_ORIGIN`
- `PROFILE_PROVIDER` (`fixture` or `monid`)
- `MONID_API_KEY`
- `UPSTASH_REDIS_REST_URL`
- `UPSTASH_REDIS_REST_TOKEN`
- `CACHE_TTL_SECONDS`

Frontend [`frontend/.env.example`](frontend/.env.example):

- `VITE_API_URL` — empty in local development. On Vercel it is `https://linked-in-profile-viewer.vercel.app`. Never put secrets in `VITE_` variables.

Production values live in Vercel, not in the repo:

- Frontend `VITE_API_URL=https://linked-in-profile-viewer.vercel.app`
- Backend `CORS_ORIGIN=https://linked-in-profile-viewer-g44r.vercel.app`
- Backend `PROFILE_PROVIDER=monid` plus Monid and Upstash secrets

Do not add a trailing slash to these URLs. `CORS_ORIGIN` must match the browser origin exactly.

## Scripts

| Script                     | Purpose                                          |
| -------------------------- | ------------------------------------------------ |
| `npm run dev`              | Start frontend and backend together              |
| `npm run install:all`      | Install root, frontend, and backend dependencies |
| `npm run lint`             | Lint and Prettier-check both apps                |
| `npm run typecheck`        | Typecheck both apps                              |
| `npm test`                 | Run unit tests                                   |
| `npm run test:integration` | Run integration tests                            |
| `npm run test:e2e`         | Run Playwright browser tests                     |
| `npm run build`            | Build both apps                                  |

## Testing

All tests run without Monid or Upstash keys. External services are mocked or stubbed.

### Unit tests (required)

Core logic is covered with Vitest. External providers are not called.

- URL validation: [`backend/tests/unit/linkedinUrl.test.ts`](backend/tests/unit/linkedinUrl.test.ts) and [`frontend/src/lib/linkedinUrl.test.ts`](frontend/src/lib/linkedinUrl.test.ts)
- Profile mapping: [`backend/tests/unit/profileMapper.test.ts`](backend/tests/unit/profileMapper.test.ts)
- Cache, including fail-open behavior with a mocked provider: [`backend/tests/unit/profileCache.test.ts`](backend/tests/unit/profileCache.test.ts)
- Frontend UI states with `fetch` mocked: [`frontend/src/App.test.tsx`](frontend/src/App.test.tsx)

```bash
npm test
```

### Integration tests (required)

[`backend/tests/integration/profiles.test.ts`](backend/tests/integration/profiles.test.ts) runs a full API flow: LinkedIn URL → validation → fixture data source → mapped profile JSON. The data source is stubbed with local fixtures, so the tests do not need keys.

Covered cases: valid URL, invalid URL, not found, data-source error, and cache HIT on the second request.

```bash
npm run test:integration --prefix backend
```

### Browser end-to-end tests (bonus)

Playwright covers the browser flow in [`e2e/profile.spec.ts`](e2e/profile.spec.ts): load a profile, invalid URL, not found, data-source error, and compare two profiles. The suite starts a fixture backend on port `3011` and the frontend on port `5175`.

```bash
npx playwright install chromium
npm run test:e2e
```

## CI/CD

### CI (required)

GitHub Actions workflow [`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs on every push and pull request:

1. Install
2. Lint
3. Typecheck
4. Unit tests
5. Integration tests
6. Playwright end-to-end tests
7. Build

CI does not need Monid or Upstash secrets.

`main` is protected: a pull request is required, and the CI check `build` must pass before merge. A failing check blocks merging to `main`.

### CD (required)

Merging to `main` deploys automatically to Vercel:

- Frontend: [https://linked-in-profile-viewer-g44r.vercel.app](https://linked-in-profile-viewer-g44r.vercel.app)
- Backend: [https://linked-in-profile-viewer.vercel.app](https://linked-in-profile-viewer.vercel.app)

### Secrets

Keep secrets in GitHub and Vercel secret settings, never in the repo. `.env` files are gitignored. Only [`.env.example`](backend/.env.example) files are committed.

## Deploy

Two Vercel Hobby projects are connected to this repository.

- Frontend root: `frontend`, `VITE_API_URL` set to the backend URL
- Backend root: `backend`, `NODE_ENV=production`, `CORS_ORIGIN`, `PROFILE_PROVIDER=monid`, `MONID_API_KEY`, and the Upstash variables

Keep secrets in GitHub and Vercel secret settings, never in the repo.

## Trade-offs

- A third-party API is more reliable than scraping, but it adds quota, cost, and vendor risk.
- Fixtures keep tests and CI free of secrets, but they are not a substitute for live Monid data.
- Upstash Redis works on Vercel serverless; an in-memory cache would miss across invocations.
- Cache fail-open keeps the app usable if Redis is down, at the cost of extra data-source calls.
- Two Vercel projects keep frontend and backend independent, but CORS and `VITE_API_URL` must stay in sync.

## What I would do next

- Add a small usage note when the daily Monid quota is exhausted
- Fetch higher quality company logos when the data source does not provide them
