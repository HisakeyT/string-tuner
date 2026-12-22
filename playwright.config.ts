import { defineConfig } from '@playwright/test'
import { fileURLToPath } from 'node:url'

const externalURL = process.env.PLAYWRIGHT_BASE_URL

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  retries: process.env.CI ? 2 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: externalURL ?? 'http://127.0.0.1:5182/string-tuner/',
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'mobile',
      testIgnore: ['**/update.spec.ts', '**/browser-audio.spec.ts'],
      use: {
        browserName: 'chromium',
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
      },
    },
    {
      name: 'compact',
      testIgnore: ['**/update.spec.ts', '**/browser-audio.spec.ts'],
      use: {
        browserName: 'chromium',
        viewport: { width: 320, height: 640 },
        isMobile: true,
        hasTouch: true,
      },
    },
    {
      name: 'browser-audio',
      testMatch: '**/browser-audio.spec.ts',
      use: {
        browserName: 'chromium',
        permissions: ['microphone'],
        launchOptions: {
          args: [
            '--use-fake-ui-for-media-stream',
            '--use-fake-device-for-media-stream',
            '--autoplay-policy=no-user-gesture-required',
            `--use-file-for-fake-audio-capture=${fileURLToPath(new URL('./e2e/fixtures/a2.wav', import.meta.url))}`,
          ],
        },
      },
    },
    {
      name: 'update',
      testMatch: '**/update.spec.ts',
      dependencies: ['mobile', 'compact'],
      use: { browserName: 'chromium', viewport: { width: 390, height: 844 } },
    },
  ],
  webServer: externalURL
    ? undefined
    : {
        command:
          'npm run build && npm run preview -- --host 127.0.0.1 --port 5182 --strictPort',
        url: 'http://127.0.0.1:5182/string-tuner/',
        reuseExistingServer: !process.env.CI,
      },
})
