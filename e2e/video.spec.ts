import { expect, test } from '@playwright/test';
import { openAt } from './helpers';

const DRIVE = 'https://drive.google.com/file/d/1miy_PpR_6uCvLKEY0sXkN2r_7qCe8R9Y';

test('xem video ngay trong app, đóng lại là dừng và vẫn ở bài đang tập', async ({ page }) => {
  await page.route('https://drive.google.com/**', (route) => route.fulfill({ contentType: 'text/html; charset=utf-8', body: '<p>Trình phát</p>' }));
  await openAt(page, '2026-12-28');
  await expect(page.locator('iframe')).toHaveCount(0);
  await page.getByRole('button', { name: 'Xem video' }).click();

  const dialog = page.getByRole('dialog', { name: 'Wide grip flat press' });
  await expect(dialog.locator('iframe')).toHaveAttribute('src', `${DRIVE}/preview`);
  await expect(dialog.frameLocator('iframe').getByText('Trình phát')).toBeVisible();
  await expect(dialog.getByRole('link', { name: 'Mở bằng Google Drive' })).toHaveAttribute('href', `${DRIVE}/view`);
  for (const viewport of [{ width: 320, height: 568 }, { width: 393, height: 852 }, { width: 852, height: 393 }]) {
    await page.setViewportSize(viewport);
    await expect(dialog.getByRole('button', { name: 'Đóng' })).toBeInViewport({ ratio: 1 });
    await expect(dialog.locator('iframe')).toBeInViewport({ ratio: 1 });
  }

  await dialog.getByRole('button', { name: 'Đóng' }).click();
  await expect(page.locator('iframe')).toHaveCount(0);
  await expect(page.locator('h2').first()).toHaveText('Wide grip flat press');
});

test('mất mạng thì báo rõ, có mạng lại tự tải video', async ({ page, context }) => {
  await page.route('https://drive.google.com/**', (route) => route.fulfill({ contentType: 'text/html; charset=utf-8', body: '<p>Trình phát</p>' }));
  await openAt(page, '2026-12-28');
  await context.setOffline(true);
  await page.getByRole('button', { name: 'Xem video' }).click();
  await expect(page.getByText('Cần có mạng để xem video')).toBeVisible();
  await expect(page.locator('iframe')).toHaveCount(0);
  await context.setOffline(false);
  await expect(page.locator('iframe')).toHaveCount(1);
});
