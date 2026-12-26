import { expect, test } from '@playwright/test';
import { lastWeekPush, openAt, pause, restore } from './helpers';

test('mất mạng: mở lại app, tập trọn buổi và xem nhật ký', async ({ page, context }) => {
  await openAt(page, '2026-12-28');
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await restore(page, lastWeekPush());
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator('h1')).toHaveText('Push');
  // Bộ chữ Latin và tiếng Việt phải tải được từ bộ nhớ đệm.
  await expect.poll(() => page.evaluate(() => [...document.fonts].filter((f) => f.status === 'loaded').length)).toBeGreaterThanOrEqual(2);
  for (let i = 0; i < 12; i++) {
    await page.getByRole('button', { name: /rep như lần trước/ }).click();
    await pause(page);
  }
  await expect(page.getByRole('heading', { name: 'Xong buổi Push' })).toBeVisible();
  await page.getByRole('button', { name: 'Mở nhật ký' }).click();
  await expect(page.locator('details')).toHaveCount(2);
});
