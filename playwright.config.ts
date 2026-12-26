import { defineConfig, devices } from '@playwright/test';

const url = 'http://localhost:4173';

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  workers: 4,
  timeout: 30_000,
  use: { baseURL: url, contextOptions: { reducedMotion: 'reduce' }, screenshot: 'only-on-failure' },
  webServer: { command: 'npm run build && npm run preview -- --strictPort', url, reuseExistingServer: false },
  projects: [
    { name: 'iphone', testIgnore: /offline/, use: { ...devices['iPhone 15'], locale: 'vi-VN', serviceWorkers: 'block' } },
    // WebKit của Playwright chưa giả lập offline ổn định với service worker nên phần này chạy trên Chromium.
    { name: 'offline', testMatch: /offline/, use: { ...devices['Pixel 7'], locale: 'vi-VN' } },
  ],
});
