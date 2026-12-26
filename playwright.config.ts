import { defineConfig, devices } from '@playwright/test';

const local = 'http://localhost:4173';
/** Đặt E2E_URL (có dấu / ở cuối) để chạy trên bản đã deploy thay vì bản build trên máy. */
const live = process.env.E2E_URL;

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  workers: 4,
  timeout: 30_000,
  use: { baseURL: live ?? local, contextOptions: { reducedMotion: 'reduce' }, screenshot: 'only-on-failure' },
  webServer: live ? undefined : { command: 'npm run build && npm run preview -- --strictPort', url: local, reuseExistingServer: false },
  projects: [
    { name: 'iphone', testIgnore: /offline/, use: { ...devices['iPhone 15'], locale: 'vi-VN', serviceWorkers: 'block' } },
    // WebKit của Playwright chưa giả lập offline ổn định với service worker nên phần này chạy trên Chromium.
    { name: 'offline', testMatch: /offline/, use: { ...devices['Pixel 7'], locale: 'vi-VN' } },
  ],
});
