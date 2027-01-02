import { defineConfig, devices } from '@playwright/test'

const externalUrl = process.env.HIRESENSE_TEST_URL
const baseURL = externalUrl || 'http://127.0.0.1:4173'

export default defineConfig({
  testDir: './tests',
  reporter: 'list',
  use: { baseURL, channel: process.env.PLAYWRIGHT_CHROME_CHANNEL || undefined, trace: 'retain-on-failure' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['iPhone 13'], defaultBrowserType: 'chromium' } },
  ],
  webServer: externalUrl ? undefined : {
    command: 'npm run preview -- --host 127.0.0.1 --port 4173 --strictPort',
    url: baseURL,
  },
})
