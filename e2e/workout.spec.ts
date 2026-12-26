import { expect, test } from '@playwright/test';
import { backupFile, lastWeekPush, openAt, pause, restore } from './helpers';

test('tập trọn buổi giống lần trước: mỗi set đúng một lần chạm', async ({ page }) => {
  await openAt(page, '2026-12-28');
  await restore(page, lastWeekPush());
  await expect(page.locator('h1')).toHaveText('Push');
  await expect(page.locator('.kg')).toContainText('59kg');
  await expect(page.locator('.kg')).toContainText('130 lbs');
  for (let i = 0; i < 12; i++) {
    await page.getByRole('button', { name: /rep như lần trước/ }).click();
    await pause(page);
  }
  await expect(page.getByRole('heading', { name: 'Xong buổi Push' })).toBeVisible();
  await expect(page.locator('.stats')).toContainText('12/12');
  await page.screenshot({ path: 'test-results/done.png' });
  await expect(page.getByRole('button', { name: 'Thứ 2, Push, đã xong' })).toBeVisible();
});

test('nhớ riêng từng set, đổi tạ chỉ áp cho set sau và được nhớ cho lần tới', async ({ page }) => {
  await openAt(page, '2026-12-28');
  await restore(page, lastWeekPush());
  await page.getByRole('button', { name: '9 rep như lần trước' }).click();
  await expect(page.locator('.kg')).toContainText('54,4kg');
  const plus = page.getByRole('button', { name: 'Tăng 5 lbs' });
  await plus.click({ clickCount: 3, delay: 0 });
  await expect(page.locator('.kg')).toContainText('135 lbs');
  await expect(page.locator('.hint')).toHaveText('Nặng hơn lần trước 15 lbs');
  await pause(page);
  await page.getByRole('button', { name: '7 rep', exact: true }).click();
  await expect(page.locator('h2')).toHaveText('Shoulder press (tay cầm dọc)');
  await page.getByRole('button', { name: 'Thứ 6, Upper' }).click();
  await expect(page.locator('.set').nth(0)).toContainText('59 kg × 9');
  await expect(page.locator('.set').nth(1)).toContainText('61,2 kg × 7');
});

test('chạm đúp chỉ ghi một set; hoàn tác, sửa và xoá được', async ({ page }) => {
  await openAt(page, '2026-12-28');
  await restore(page, lastWeekPush());
  await page.getByRole('button', { name: '8 rep', exact: true }).dblclick();
  await expect(page.locator('.set.done')).toHaveCount(1);
  await page.waitForTimeout(300);
  await expect(page.locator('.set.done')).toHaveCount(1);
  await page.getByRole('button', { name: 'Hoàn tác' }).click();
  await expect(page.locator('.set.done')).toHaveCount(0);
  await pause(page);
  await page.getByRole('button', { name: '8 rep', exact: true }).click();
  await page.getByRole('button', { name: /Sửa set 1/ }).click();
  await page.getByRole('button', { name: 'Giảm 5 lbs' }).click();
  await expect(page.locator('.set.done')).toContainText('56,7 kg × 8');
  await pause(page);
  await page.getByRole('button', { name: '10 rep', exact: true }).click();
  await expect(page.locator('.set.done')).toContainText('56,7 kg × 10');
  await page.getByRole('button', { name: /Sửa set 1/ }).click();
  await page.getByRole('button', { name: 'Xoá set' }).click();
  await expect(page.locator('.set.done')).toHaveCount(0);
});

test('bài chưa có lịch sử: hỏi tạ một lần rồi lưu luôn', async ({ page }) => {
  await openAt(page, '2026-12-28');
  await page.getByRole('button', { name: '8 rep', exact: true }).click();
  const input = page.getByRole('textbox', { name: 'Mức tạ ghi trên máy' });
  await expect(input).toBeFocused();
  await expect(page.getByRole('button', { name: 'Lưu 8 rep với mức này' })).toBeDisabled();
  await input.fill('82,5');
  await expect(page.getByRole('dialog')).toContainText('= 37,4 kg');
  await page.getByRole('button', { name: 'Lưu 8 rep với mức này' }).click();
  await expect(page.locator('.set.done')).toContainText('37,4 kg × 8');
  await expect(page.locator('.kg')).toContainText('82,5 lbs');
});

test('biến thể: nhớ lựa chọn, pull up mặc định 0', async ({ page }) => {
  await openAt(page, '2026-12-29');
  await page.getByRole('button', { name: 'Pull up' }).click();
  await expect(page.locator('.kg')).toContainText('0 lbs');
  await page.getByRole('button', { name: '6 rep', exact: true }).click();
  await expect(page.locator('.set.done')).toContainText('0 kg × 6');
  await expect(page.getByRole('group', { name: 'Chọn bài' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Thứ 6, Upper' }).click();
  await page.locator('.strip').getByRole('button', { name: 'Pull up' }).click();
  await expect(page.locator('h2')).toHaveText('Pull up');
});

test('tắt app giữa buổi tập bù rồi mở lại vẫn đúng chỗ', async ({ page }) => {
  await openAt(page, '2026-12-31');
  await expect(page.locator('.head')).toContainText('Hôm nay nghỉ');
  await restore(page, lastWeekPush());
  await page.getByRole('button', { name: 'Thứ 2, Push' }).click();
  await page.locator('.strip').getByRole('button', { name: 'Incline press' }).click();
  await page.getByRole('button', { name: '8 rep như lần trước' }).click();
  await expect(page.locator('.set.done')).toHaveCount(1);
  await page.reload();
  await expect(page.locator('h1')).toHaveText('Push');
  await expect(page.locator('h2')).toHaveText('Incline press');
  await expect(page.locator('.set.done')).toHaveCount(1);
});

test('kết thúc sớm vẫn tính buổi, mở lại được', async ({ page }) => {
  await openAt(page, '2026-12-28');
  await restore(page, lastWeekPush());
  await page.getByRole('button', { name: '9 rep như lần trước' }).click();
  await page.getByRole('button', { name: 'Kết thúc buổi sớm' }).click();
  await expect(page.locator('.head')).toContainText('tuần này 1/5 buổi');
  await expect(page.locator('.stats')).toContainText('1/12');
  await page.getByRole('button', { name: 'Tập tiếp buổi này' }).click();
  await expect(page.locator('.kg')).toBeVisible();
});

// Hai số cuối: vùng an toàn trên (tai thỏ) và dưới (thanh home).
for (const [width, height, top, bottom] of [[320, 568, 20, 0], [375, 667, 20, 0], [375, 812, 50, 34], [393, 852, 59, 34], [768, 1024, 24, 20]] as const) {
  test(`bố cục ${width}×${height}: không tràn ngang, thấy số kg và nút rep`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    // Như khi mở từ Màn hình chính: không có bảng hướng dẫn cài.
    await page.addInitScript(() => { Object.defineProperty(navigator, 'standalone', { value: true }); });
    await openAt(page, '2026-12-28');
    await restore(page, lastWeekPush());
    await page.addStyleTag({ content: `:root { --safe-top: ${top}px !important; --safe-bottom: ${bottom}px !important; }` });
    await page.screenshot({ path: `test-results/layout-${width}x${height}.png` });
    const box = await page.evaluate(() => {
      const rect = (s: string) => document.querySelector(s)?.getBoundingClientRect();
      return { overflow: document.documentElement.scrollWidth - innerWidth, kg: rect('.kg em')?.bottom ?? 1e9, set: rect('.set')?.bottom ?? 1e9, dockTop: rect('.dock')?.top ?? 0, dockBottom: rect('.dock')?.bottom ?? 1e9, height: innerHeight };
    });
    expect(box.overflow).toBeLessThanOrEqual(0);
    expect(box.dockBottom).toBeLessThanOrEqual(box.height + 1);
    expect(box.kg).toBeLessThanOrEqual(box.dockTop);
    // Trên iPhone có tai thỏ trở lên phải thấy trọn hàng set mà không cần cuộn.
    if (height >= 812) expect(box.set).toBeLessThanOrEqual(box.dockTop);
  });
}

test('nhật ký theo buổi và theo bài', async ({ page }) => {
  await openAt(page, '2026-12-28');
  await restore(page, backupFile([
    { type: 'push', week: '2026-12-21', date: '2026-12-21', sets: [[0, 0, 130, 9]] },
    { type: 'upper', week: '2026-12-21', date: '2026-12-25', sets: [[0, 0, 135, 8]] },
  ]));
  await page.getByRole('button', { name: 'Mở nhật ký' }).click();
  await expect(page.locator('details').first()).toContainText('Upper');
  await page.locator('summary').first().click();
  await expect(page.locator('.line').first()).toContainText('61,2 kg × 8');
  await page.screenshot({ path: 'test-results/journal.png' });
  await page.getByRole('button', { name: 'Theo bài' }).click();
  await expect(page.locator('.progress')).toHaveCount(1);
  await expect(page.locator('.progress')).toContainText('61,2 kg');
});
