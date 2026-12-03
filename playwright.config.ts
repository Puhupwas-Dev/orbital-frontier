import { defineConfig, devices } from '@playwright/test';
import { existsSync } from 'node:fs';

const windowsChrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const executablePath = process.env.PLAYWRIGHT_CHROME_EXECUTABLE ?? (process.platform === 'win32' && existsSync(windowsChrome) ? windowsChrome : undefined);

export default defineConfig({
  testDir: './tests/e2e', timeout: 60_000, expect: { timeout: 10_000 },
  fullyParallel: false, workers: 1, retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'http://127.0.0.1:5173', trace: 'retain-on-failure', screenshot: 'only-on-failure',
    launchOptions: {
      ...(executablePath ? { executablePath } : {}),
      args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
    },
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } }],
  webServer: {
    command: 'npm run dev -- --port 5173 --strictPort', url: 'http://127.0.0.1:5173',
    reuseExistingServer: !process.env.CI, timeout: 60_000,
  },
});
