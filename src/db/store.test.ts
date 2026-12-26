import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { PLAN } from '../data/plan';
import { createBackup, parseBackup, restoreBackup } from './backup';
import { GymDb } from './db';
import { deleteSet, logSet, readSnapshot, setDraft, setEndedEarly, setVariant, updateSetWeight } from './store';

const now = new Date('2026-12-28T18:00');
const slot = PLAN.push.slots[0];
const sid = '2026-12-28:push';
let db: GymDb;
let n = 0;
const add = (setIndex: number, weightLb: number, reps: number) => {
  if (!slot) throw new Error('slot');
  return logSet(db, { type: 'push', slotId: slot.id, exerciseId: slot.exerciseIds[0], setIndex, weightLb, reps }, now);
};
beforeEach(() => { db = new GymDb(`test-${n++}`); });

describe('lưu trữ', () => {
  it('ghi set tạo buổi, ghi lại cùng set không tạo trùng', async () => {
    await add(0, 130, 9);
    await add(0, 130, 10);
    const s = await readSnapshot(db);
    expect(s.sessions).toEqual([{ id: sid, planId: 'ppl-ul-chest-back', type: 'push', weekStart: '2026-12-28', localDate: '2026-12-28', endedEarly: false }]);
    expect(s.sets.map((x) => x.reps)).toEqual([10]);
  });
  it('hoàn tác trả đúng trạng thái trước', async () => {
    const undoFirst = await add(0, 130, 9);
    const undoEdit = await add(0, 135, 7);
    await undoEdit();
    expect((await readSnapshot(db)).sets[0]).toMatchObject({ weightLb: 130, reps: 9 });
    await undoFirst();
    const s = await readSnapshot(db);
    expect([s.sessions.length, s.sets.length]).toEqual([0, 0]);
  });
  it('sửa tạ giữ nguyên thời điểm ghi; xoá set cuối xoá luôn buổi; hoàn tác được', async () => {
    await add(0, 130, 9);
    const id = (await readSnapshot(db)).sets[0]?.id ?? '';
    await updateSetWeight(db, id, 125);
    expect((await readSnapshot(db)).sets[0]).toMatchObject({ weightLb: 125, completedAt: now.getTime() });
    const undo = await deleteSet(db, id);
    expect((await readSnapshot(db)).sessions).toEqual([]);
    await undo();
    expect((await readSnapshot(db)).sets).toHaveLength(1);
  });
  it('kết thúc sớm; xoá set thì mở lại buổi', async () => {
    await add(0, 130, 9);
    await add(1, 130, 8);
    await setEndedEarly(db, sid, true);
    expect((await readSnapshot(db)).sessions[0]?.endedEarly).toBe(true);
    await deleteSet(db, `${sid}:${slot?.id}:1`);
    expect((await readSnapshot(db)).sessions[0]?.endedEarly).toBe(false);
  });
});

describe('sao lưu', () => {
  it('xuất, xoá sạch, nhập lại giống hệt', async () => {
    await add(0, 130, 9);
    await setDraft(db, sid, 'wide-grip-flat-press', 135);
    await setVariant(db, 'wide-grip-pulldown', 'pull-up');
    const before = await readSnapshot(db);
    const text = JSON.stringify(createBackup(before, now));
    await db.delete();
    db = new GymDb(`test-${n++}`);
    const parsed = parseBackup(text);
    if (!parsed.ok) throw new Error(parsed.error);
    await restoreBackup(db, parsed.data);
    expect(await readSnapshot(db)).toEqual(before);
  });
  it('từ chối file lỗi', async () => {
    await add(0, 130, 9);
    const good = createBackup(await readSnapshot(db), now);
    const set = good.sets[0];
    const bad: unknown[] = [
      null, [], { ...good, app: 'khac' }, { ...good, schemaVersion: 99 }, { ...good, sessions: 'x' },
      { ...good, sessions: [] }, { ...good, sets: [{ ...set, weightLb: '130' }] }, { ...good, sets: [{ ...set, reps: 0 }] },
      { ...good, sets: [{ ...set, exerciseId: 'khong-co' }] }, { ...good, sets: [set, set] }, { ...good, settings: { a: {} } },
      { ...good, sessions: [{ ...good.sessions[0], type: 'arms' }] }, { ...good, sets: [{ ...set, completedAt: null }] },
    ];
    for (const b of bad) expect(parseBackup(JSON.stringify(b)).ok, JSON.stringify(b)?.slice(0, 90)).toBe(false);
    expect(parseBackup('{hỏng').ok).toBe(false);
  });
});
