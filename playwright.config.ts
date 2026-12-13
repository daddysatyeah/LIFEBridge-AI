import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './tests/browser',
  timeout: 35_000,
  workers: process.env.CI ? 2 : 3,
  reporter: 'list',
  use: { baseURL: 'http://127.0.0.1:4179', trace: 'retain-on-failure', reducedMotion: 'reduce' },
  projects: [{ name: 'Chromium', use: { ...devices['Desktop Chrome'],
    ...(process.env.PW_CHANNEL === 'chrome' ? { channel: 'chrome' } : {}),
    launchOptions: { args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] },
  } }],
  webServer: {
    command: 'npm run preview -- --port 4179 --strictPort --bypass-lock',
    url: 'http://127.0.0.1:4179',
    reuseExistingServer: !process.env.CI,
    timeout: 25_000,
  },
})
