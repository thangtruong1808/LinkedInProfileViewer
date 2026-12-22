import { defineConfig, devices } from '@playwright/test';

const frontendPort = 5175;
const backendPort = 3011;
const frontendUrl = `http://localhost:${frontendPort}`;
const backendUrl = `http://localhost:${backendPort}`;

// Browser e2e uses dedicated ports and the fixture provider, so local `npm run dev`
// and Monid/Upstash keys are not required.
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: frontendUrl,
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: [
    {
      command: 'npm run e2e:server',
      cwd: './backend',
      url: `${backendUrl}/api/health`,
      reuseExistingServer: false,
      env: {
        PORT: String(backendPort),
        NODE_ENV: 'test',
        CORS_ORIGIN: frontendUrl,
        PROFILE_PROVIDER: 'fixture',
        MONID_API_KEY: '',
        UPSTASH_REDIS_REST_URL: '',
        UPSTASH_REDIS_REST_TOKEN: '',
        CACHE_TTL_SECONDS: '86400',
      },
    },
    {
      command: `npm run dev --prefix frontend -- --port ${frontendPort} --strictPort --bypass-lock`,
      url: frontendUrl,
      reuseExistingServer: false,
      env: {
        VITE_API_URL: backendUrl,
      },
    },
  ],
});
