import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { defineConfig, devices } from '@playwright/test';

// On macOS 27, Firefox started from a terminal cannot use its data folder under
// ~/Library/Application Support and exits with "Could not find profile folder".
// https://bugzilla.mozilla.org/show_bug.cgi?id=2078511
const firefoxData = join(tmpdir(), 'hhkb-keycheck-firefox');
const firefoxEnv = { ...process.env, MOZ_APP_DATA: firefoxData, MOZ_LOCAL_APP_DATA: firefoxData };

// Runs on the browsers that `npx playwright install` downloads
export default defineConfig({
  testDir: 'tests',
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'], launchOptions: { env: firefoxEnv } } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } }
  ]
});
