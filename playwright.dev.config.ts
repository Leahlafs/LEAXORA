import { defineConfig } from '@playwright/test';
import base from './playwright.config';
export default defineConfig({ ...base, testMatch: 'dev-smoke.spec.ts', testIgnore: [], outputDir: 'test-results-dev',
  use: { ...base.use, baseURL: 'http://127.0.0.1:5180' },
  webServer: { command: 'npm run dev', url: 'http://127.0.0.1:5180', reuseExistingServer: true },
});
