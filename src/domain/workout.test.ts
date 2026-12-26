import { describe, expect, it } from 'vitest';
import { PLAN } from '../data/plan';
import type { SessionType, SetLog, Snapshot, WorkoutSession } from './types';
import {
  completedSets, defaultSession, formatSets, heavierCount, historyOf, isSessionDone, isSlotDone, nextOpenSlot,
  prefillSet, recentSets, resumeSlot, sessionId, setsOf, shouldRemindBackup, variantOf, volumeKg, weightFor,
} from './workout';

const W1 = '2026-12-21';
const W2 = '2026-12-28';
const at = (iso: string) => new Date(`${iso}T18:00`).getTime();
const slot = (type: SessionType, i: number) => {
  const s = PLAN[type].slots[i];
  if (!s) throw new Error('slot');
  return s;
};
const log = (week: string, type: SessionType, i: number, setIndex: number, weightLb: number, reps: number, date: string, exerciseId = slot(type, i).exerciseIds[0]): SetLog => ({
  id: `${week}:${type}:${i}:${setIndex}`, sessionId: sessionId(week, type), slotId: slot(type, i).id, exerciseId, setIndex, weightLb, reps, completedAt: at(date) + i * 100 + setIndex,
});
const snap = (sets: SetLog[], settings = {}, ended: string[] = []): Snapshot => {
  const ids = [...new Set(sets.map((s) => s.sessionId))];
  const sessions = ids.map((id): WorkoutSession => {
    const [weekStart = '', type] = id.split(':');
    const first = sets.find((s) => s.sessionId === id);
    const d = new Date(first?.completedAt ?? 0);
    return { id, planId: 'ppl-ul-chest-back', type: type as SessionType, weekStart, localDate: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, endedEarly: ended.includes(id) };
  });
  return { sessions, sets, settings };
};
const full = (week: string, type: SessionType, date: string) => PLAN[type].slots.flatMap((s, i) => Array.from({ length: s.sets }, (_, j) => log(week, type, i, j, 100, 8, date)));
const push = sessionId(W2, 'push');

describe('điền sẵn', () => {
  const upper = [log(W1, 'upper', 0, 0, 130, 9, '2026-12-25'), log(W1, 'upper', 0, 1, 120, 8, '2026-12-25')];
  const older = [log(W1, 'push', 0, 0, 100, 6, '2026-12-21')];

  it('nhớ riêng từng set từ lần gần nhất, dù ở buổi khác', () => {
    const s = snap([...older, ...upper]);
    expect(prefillSet(s, push, slot('push', 0), 0)).toEqual({ weightLb: 130, reps: 9 });
    expect(prefillSet(s, push, slot('push', 0), 1)).toEqual({ weightLb: 120, reps: 8 });
  });
  it('lần trước ít set hơn thì lấy set cuối', () => {
    expect(prefillSet(snap(older), push, slot('push', 0), 1)).toEqual({ weightLb: 100, reps: 6 });
  });
  it('chưa có lịch sử: không điền; bài tự trọng mặc định 0', () => {
    expect(prefillSet(snap([]), push, slot('push', 0), 0)).toBeNull();
    expect(weightFor(snap([]), push, slot('push', 0), 0)).toBeNull();
    const s = snap([], { 'variant:wide-grip-pulldown': 'pull-up' });
    expect(weightFor(s, sessionId(W2, 'pull'), slot('pull', 0), 0)).toBe(0);
  });
  it('mức đã chỉnh áp cho set sau, không đụng set đã lưu', () => {
    const s = snap([...upper, log(W2, 'push', 0, 0, 130, 9, '2026-12-28')], { [`draft:${push}:wide-grip-flat-press`]: 135 });
    expect(weightFor(s, push, slot('push', 0), 0)).toBe(130);
    expect(weightFor(s, push, slot('push', 0), 1)).toBe(135);
  });
  it('bài mới: set sau lấy tạ của set vừa ghi', () => {
    const s = snap([log(W2, 'push', 0, 0, 90, 9, '2026-12-28')]);
    expect(weightFor(s, push, slot('push', 0), 1)).toBe(90);
  });
  it('lần trước xét theo thời điểm ghi, bỏ qua buổi tập sau đó', () => {
    const s = snap([...upper, log(W2, 'push', 0, 0, 140, 7, '2026-12-28')]);
    expect(historyOf(s, 'wide-grip-flat-press', sessionId(W1, 'upper'))).toEqual([]);
    expect(historyOf(s, 'wide-grip-flat-press').map((e) => e.type)).toEqual(['push', 'upper']);
  });
});

describe('biến thể', () => {
  const pull = sessionId(W2, 'pull');
  it('dùng lựa chọn đã nhớ, nhưng set đã ghi quyết định', () => {
    const settings = { 'variant:wide-grip-pulldown': 'pull-up' };
    expect(variantOf(snap([], settings), pull, slot('pull', 0))).toBe('pull-up');
    expect(variantOf(snap([log(W2, 'pull', 0, 0, 100, 8, '2026-12-29')], settings), pull, slot('pull', 0))).toBe('wide-grip-pulldown');
    expect(variantOf(snap([], { 'variant:wide-grip-pulldown': 'la' }), pull, slot('pull', 0))).toBe('wide-grip-pulldown');
  });
  it('lịch sử tính riêng', () => {
    const s = snap([log(W1, 'pull', 0, 0, 100, 8, '2026-12-22', 'pull-up')]);
    expect(historyOf(s, 'wide-grip-pulldown')).toEqual([]);
    expect(historyOf(s, 'pull-up')).toHaveLength(1);
  });
});

describe('hoàn thành buổi', () => {
  it('xong khi đủ set hoặc kết thúc sớm', () => {
    const all = full(W2, 'push', '2026-12-28');
    expect(isSessionDone(snap(all), push)).toBe(true);
    expect(isSessionDone(snap(all.slice(1)), push)).toBe(false);
    expect(isSessionDone(snap(all.slice(1), {}, [push]), push)).toBe(true);
    expect(isSessionDone(snap([]), push)).toBe(false);
    expect(completedSets(snap(all), push)).toBe(12);
  });
  it('tìm bài kế tiếp, vòng lại bài đã bỏ qua', () => {
    const s = snap(full(W2, 'push', '2026-12-28').filter((x) => x.slotId !== slot('push', 1).id));
    expect(isSlotDone(s, push, slot('push', 0))).toBe(true);
    expect(nextOpenSlot(s, push, slot('push', 5).id)).toBe(slot('push', 1).id);
    expect(nextOpenSlot(snap([]), push)).toBe(slot('push', 0).id);
    expect(nextOpenSlot(snap(full(W2, 'push', '2026-12-28')), push)).toBeNull();
  });
  it('mở lại đúng bài đang tập dở', () => {
    expect(resumeSlot(snap([log(W2, 'push', 3, 0, 50, 8, '2026-12-28')]), push)).toBe(slot('push', 3).id);
    const done = [log(W2, 'push', 0, 0, 50, 8, '2026-12-28'), log(W2, 'push', 0, 1, 50, 8, '2026-12-28')];
    expect(resumeSlot(snap(done), push)).toBe(slot('push', 1).id);
    expect(resumeSlot(snap([]), push)).toBe(slot('push', 0).id);
    expect(resumeSlot(snap(done, {}, [push]), push)).toBeNull();
  });
});

describe('buổi mặc định', () => {
  const day = (d: string) => new Date(`${d}T18:00`);
  it('theo thứ trong tuần; ngày nghỉ lấy buổi tới', () => {
    expect(defaultSession(snap([]), day('2026-12-28'))).toBe('push');
    expect(defaultSession(snap([]), day('2026-12-31'))).toBe('upper');
  });
  it('đang tập bù dở trong hôm nay thì mở lại buổi đó', () => {
    expect(defaultSession(snap([log(W2, 'push', 0, 0, 90, 8, '2026-12-31')]), day('2026-12-31'))).toBe('push');
    expect(defaultSession(snap([log(W2, 'push', 0, 0, 90, 8, '2026-12-28')]), day('2026-12-29'))).toBe('pull');
  });
  it('Chủ nhật gợi buổi còn thiếu, đủ hết thì là buổi cuối', () => {
    const but = (['push', 'pull', 'upper', 'lower'] as const).flatMap((t) => full(W2, t, '2026-12-30'));
    expect(defaultSession(snap(but), day('2027-01-03'))).toBe('legs');
    expect(defaultSession(snap([...but, ...full(W2, 'legs', '2026-12-30')]), day('2027-01-03'))).toBe('lower');
  });
});

describe('tổng kết', () => {
  it('tính tổng kg và số bài nặng hơn', () => {
    const s = snap([log(W1, 'push', 0, 0, 100, 10, '2026-12-21'), log(W2, 'push', 0, 0, 110, 10, '2026-12-28'), log(W2, 'push', 1, 0, 50, 10, '2026-12-28')]);
    expect(volumeKg(s, push)).toBe(726);
    expect(heavierCount(s, push)).toBe(1);
    expect(heavierCount(s, sessionId(W1, 'push'))).toBe(0);
    expect(setsOf(s, push, slot('push', 0)).map((x) => x?.weightLb)).toEqual([110, undefined]);
  });
  it('gộp các set cùng mức tạ', () => {
    const e = (w: number, r: number, i: number) => log(W2, 'push', 0, i, w, r, '2026-12-28');
    expect(formatSets([e(130, 9, 0), e(130, 8, 1)])).toBe('59 kg × 9, 8');
    expect(formatSets([e(130, 9, 0), e(135, 7, 1)])).toBe('59 kg × 9 · 61,2 kg × 7');
  });
});

describe('nhắc sao lưu', () => {
  const now = at('2027-01-20');
  const sets = [log(W2, 'push', 0, 0, 100, 8, '2026-12-28')];
  it('sau 14 ngày và có dữ liệu mới', () => {
    expect(shouldRemindBackup(snap([]), now)).toBe(false);
    expect(shouldRemindBackup(snap(sets), now)).toBe(true);
    expect(shouldRemindBackup(snap(sets), at('2027-01-05'))).toBe(false);
    expect(shouldRemindBackup(snap(sets, { lastBackupAt: at('2027-01-01'), lastChangeAt: at('2027-01-02') }), now)).toBe(true);
    expect(shouldRemindBackup(snap(sets, { lastBackupAt: at('2027-01-01'), lastChangeAt: at('2026-12-28') }), now)).toBe(false);
  });
  it('biết set gần nhất để không cập nhật app khi đang tập', () => {
    const t = sets[0]?.completedAt ?? 0;
    expect(recentSets(snap(sets), t + 60_000)).toBe(true);
    expect(recentSets(snap(sets), t + 3 * 3_600_000)).toBe(false);
  });
});
