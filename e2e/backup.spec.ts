import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { backupFile, lastWeekPush, openAt, restore } from './helpers';

test('xuất file rồi nhập vào máy trống cho lại dữ liệu cũ', async ({ page, browser }) => {
  await page.addInitScript(() => { Object.defineProperty(navigator, 'canShare', { value: undefined }); });
  await openAt(page, '2026-12-28');
  await restore(page, lastWeekPush());
  await page.getByRole('button', { name: 'Mở nhật ký' }).click();
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Xuất file sao lưu' }).click()]);
  expect(download.suggestedFilename()).toBe('gymhabbit-2026-12-28.json');
  const content = await readFile(await download.path(), 'utf8');
  await expect(page.locator('.backup')).toContainText('Lần gần nhất: 28/12');

  const other = await (await browser.newContext({ baseURL: 'http://localhost:4173' })).newPage();
  await openAt(other, '2026-12-28');
  await restore(other, content);
  await expect(other.locator('.set').first()).toContainText('59 kg × 9');
});

test('file lỗi không đụng tới dữ liệu hiện tại; từ chối xác nhận cũng vậy', async ({ page }) => {
  await openAt(page, '2026-12-28');
  await restore(page, lastWeekPush());
  await page.getByRole('button', { name: 'Mở nhật ký' }).click();
  const pick = (text: string) => page.getByLabel('Chọn file sao lưu').setInputFiles({ name: 'x.json', mimeType: 'application/json', buffer: Buffer.from(text) });
  await pick('{hỏng');
  await expect(page.getByRole('alert')).toContainText('Dữ liệu hiện tại vẫn giữ nguyên');
  await pick(backupFile([]));
  await page.getByRole('button', { name: 'Giữ dữ liệu hiện tại' }).click();
  await expect(page.locator('details')).toHaveCount(1);
});

test('nhắc sao lưu sau 14 ngày, và hướng dẫn cài khi mở bằng Safari', async ({ page }) => {
  await openAt(page, '2027-01-11');
  await expect(page.getByText('Thêm vào Màn hình chính trước khi ghi buổi tập')).toBeVisible();
  await page.getByRole('button', { name: 'Đã hiểu' }).click();
  await restore(page, lastWeekPush());
  await expect(page.getByText('Đã hơn 14 ngày chưa sao lưu')).toBeVisible();
  await page.reload();
  await expect(page.getByText('Thêm vào Màn hình chính trước khi ghi buổi tập')).toHaveCount(0);
});
