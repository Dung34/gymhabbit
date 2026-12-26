import type { Page } from '@playwright/test';
import { PLAN } from '../src/data/plan';
import type { SessionType } from '../src/domain/types';

type SeedSet = [slot: number, setIndex: number, weightLb: number, reps: number];

/** File sao lưu gồm các buổi cho trước, dùng để nạp dữ liệu qua chính tính năng khôi phục. */
export function backupFile(sessions: { type: SessionType; week: string; date: string; sets: SeedSet[]; ended?: boolean }[]): string {
  return JSON.stringify({
    app: 'gymhabbit', schemaVersion: 1, exportedAt: '2026-12-27T00:00:00.000Z', settings: {},
    sessions: sessions.map(({ type, week, date, ended = true }) => ({ id: `${week}:${type}`, planId: 'ppl-ul-chest-back', type, weekStart: week, localDate: date, endedEarly: ended })),
    sets: sessions.flatMap(({ type, week, date, sets }) => sets.map(([slot, setIndex, weightLb, reps]) => {
      const s = PLAN[type].slots[slot];
      return { id: `${week}:${type}:${s?.id}:${setIndex}`, sessionId: `${week}:${type}`, slotId: s?.id, exerciseId: s?.exerciseIds[0], setIndex, weightLb, reps, completedAt: new Date(`${date}T18:00:00`).getTime() + slot * 100 + setIndex };
    })),
  });
}

/** Đủ một buổi Push tuần trước, 100 lbs × 8 mỗi set; flat press nhớ riêng từng set. */
export const lastWeekPush = () => backupFile([{
  type: 'push', week: '2026-12-21', date: '2026-12-21',
  sets: PLAN.push.slots.flatMap((s, i) => Array.from({ length: s.sets }, (_, j): SeedSet => (i ? [i, j, 100, 8] : j ? [0, 1, 120, 8] : [0, 0, 130, 9]))),
}]);

export async function openAt(page: Page, date: string) {
  await page.clock.setSystemTime(new Date(`${date}T18:00:00`));
  await page.goto('./');
  await page.locator('h1').waitFor();
}

export async function restore(page: Page, content: string) {
  await page.getByRole('button', { name: 'Mở nhật ký' }).click();
  await page.getByLabel('Chọn file sao lưu').setInputFiles({ name: 'backup.json', mimeType: 'application/json', buffer: Buffer.from(content) });
  await page.getByRole('button', { name: 'Thay dữ liệu' }).click();
  await page.getByText('Đã khôi phục dữ liệu').waitFor();
  await page.getByRole('button', { name: 'Quay lại buổi tập' }).click();
}

/** Qua khoảng chống chạm đúp. */
export const pause = (page: Page) => page.waitForTimeout(450);
