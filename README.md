# LinkedIn Profile Viewer

Take-home assignment skeleton. This repository currently contains project structure and configuration only. Profile features and the LinkedIn data source are not implemented yet.

## Stack

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS v4, shadcn/ui
- **Backend:** Express 5, TypeScript, Zod
- **Tooling:** npm, ESLint (flat config), Prettier, Vitest
- **Node:** current LTS (see `.nvmrc`)

## Repository layout

```text
/
├── frontend/                 React + Vite app
├── backend/                  Express API
├── .github/workflows/ci.yml  GitHub Actions pipeline
├── package.json              Root scripts only
├── .nvmrc                    Node LTS version
├── .gitignore
├── README.md
└── AI_USAGE.md
```

`frontend/` and `backend/` are independent apps. Each has its own `package.json`, TypeScript config, `.env` (gitignored), and `.env.example` (committed).

## Setup

1. Install Node.js 26 LTS (`nvm use` reads `.nvmrc`).
2. Copy environment files:

```bash
cp frontend/.env.example frontend/.env
cp backend/.env.example backend/.env
```

On Windows PowerShell:

```powershell
Copy-Item frontend/.env.example frontend/.env
Copy-Item backend/.env.example backend/.env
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
- Backend health: [http://localhost:3001/api/health](http://localhost:3001/api/health)

In development, leave `VITE_API_URL` empty so the Vite dev server proxies `/api` to `http://localhost:3001`.

## Root scripts

| Script                     | Purpose                                          |
| -------------------------- | ------------------------------------------------ |
| `npm run dev`              | Start frontend and backend together              |
| `npm run install:all`      | Install root, frontend, and backend dependencies |
| `npm run lint`             | Lint and Prettier-check both apps                |
| `npm run typecheck`        | Typecheck both apps                              |
| `npm test`                 | Run unit tests in both apps                      |
| `npm run test:integration` | Run integration tests                            |
| `npm run build`            | Build both apps                                  |

## Config files

### Root

- **`.nvmrc`**: Pins the current Node.js LTS major version used locally and in CI.
- **`package.json`**: Root-only scripts and `concurrently`. Application dependencies live in `frontend/` and `backend/`.
- **`.gitignore`**: Ignores `node_modules`, build output, coverage, and `.env` files while keeping `.env.example`.
- **`.prettierrc` / `.prettierignore`**: Shared Prettier defaults for the repo.
- **`.github/workflows/ci.yml`**: Runs on every push and pull request: `npm ci`, lint, typecheck, unit tests, integration tests, and build.

### Frontend

- **`frontend/package.json`**: React 18 app scripts and dependencies. React is pinned to 18.x.
- **`frontend/vite.config.ts`**: Vite + React + Tailwind v4, `@/` alias, port `5173`, and `/api` proxy to `http://localhost:3001`. Also holds Vitest config.
- **`frontend/tsconfig.json`**, **`tsconfig.app.json`**, **`tsconfig.node.json`**: Strict TypeScript project references and the `@/*` path alias.
- **`frontend/eslint.config.js`**: ESLint flat config for TypeScript, React Hooks, and Prettier compatibility.
- **`frontend/components.json`**: shadcn/ui generator config and aliases.
- **`frontend/.env.example`**: Documents `VITE_API_URL`. Leave it empty in development. Never put secrets in `VITE_` variables; Vite exposes them to the browser.
- **`frontend/src/index.css`**: Tailwind CSS v4 entry and shadcn theme tokens.

### Backend

- **`backend/package.json`**: Express app scripts. `dev` uses `tsx watch`.
- **`backend/tsconfig.json`**: Strict TypeScript config used for typecheck.
- **`backend/tsconfig.build.json`**: Emits compiled output to `dist/` for local production runs.
- **`backend/eslint.config.js`**: ESLint flat config for the Node/TypeScript API.
- **`backend/.env.example`**: `PORT=3001`, `NODE_ENV`, and `CORS_ORIGIN=http://localhost:5173`.
- **`backend/src/config/env.ts`**: Validates current environment variables with Zod at startup.
- **`backend/src/app.ts`**: Creates and default-exports the Express app (CORS, JSON parsing, `/api/health`, 404 handler, central error handler). This is the Vercel entrypoint.
- **`backend/src/server.ts`**: Calls `listen()` for local development.

## Testing

Tests do not require API keys.

- Frontend unit test: `frontend/src/App.test.tsx`
- Backend unit test: `backend/tests/unit/healthService.test.ts`
- Backend integration test: `backend/tests/integration/health.test.ts` (`GET /api/health`)

`frontend/scripts/vitest.mjs` and `backend/scripts/vitest.mjs` start Vitest with an uppercase Windows drive letter. Vitest 5 can load two runtime copies when the shell cwd uses a lowercase drive letter.

## Deployment notes

Deploy the frontend and backend as **two Vercel projects** from this repository.

- Frontend project root directory: `frontend`
- Backend project root directory: `backend`

The backend default-exports the Express app from `src/app.ts`, which Vercel can detect.

## Manual steps

These cannot be completed from the repository alone:

1. **Install Node.js 26 LTS** and run `nvm use` if you use nvm.
2. **Create the first commit and push** `main` (and `dev` if you use it). This repo currently has no commits, so `git push` will fail until the first commit exists.
3. **GitHub branch protection** for `main` (and `dev` if needed):
   - Require the `CI / build` status check
   - Require a pull request before merging
   - Optionally require branches to be up to date
4. **Vercel frontend project**
   - Import this GitHub repo
   - Set Root Directory to `frontend`
   - Framework preset: Vite
   - Build command: `npm run build`
   - Output directory: `dist`
   - Environment variable: `VITE_API_URL=https://<your-backend>.vercel.app`
5. **Vercel backend project**
   - Import the same GitHub repo
   - Set Root Directory to `backend`
   - Framework preset: Express
   - Environment variables:
     - `NODE_ENV=production`
     - `CORS_ORIGIN=https://<your-frontend>.vercel.app`
     - `PORT` is provided by Vercel; keep `3001` for local use
6. After the first Vercel deploy, update `CORS_ORIGIN` and `VITE_API_URL` to the real production URLs and redeploy both projects.
