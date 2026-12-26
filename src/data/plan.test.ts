import { describe, expect, it } from 'vitest';
import { EXERCISES } from './exercises';
import { PLAN, SESSION_TYPES } from './plan';

const summary = (type: (typeof SESSION_TYPES)[number]) =>
  PLAN[type].slots.map((s) => [s.exerciseIds.map((id) => EXERCISES[id]?.name).join(' / '), s.sets, s.repMax]);

const LEGS = [
  ['Hip adduction', 1, 10], ['Hip abduction', 1, 10], ['Calves raises', 2, 10], ['Abs crunches', 2, 10],
  ['Leg extension', 2, 10], ['Leg curl', 2, 10], ['Leg press / Smith squat', 2, 10], ['RDL / SLDL / 45 hip extension', 2, 10],
];
const PULLDOWN = 'Wide grip pulldown / Pull up';
const CLOSE = 'Close grip pulldown / Iliac pulldown / Chin up';
const SHOULDER = 'Shoulder press (tay cầm dọc)';

describe('lịch 5.2', () => {
  it('khớp từng buổi trong SPEC mục 2', () => {
    expect(summary('push')).toEqual([
      ['Wide grip flat press', 2, 10], [SHOULDER, 2, 10], ['Incline press', 2, 10], ['Dumbbell pullover', 2, 10],
      ['Hip cable lateral raise', 2, 12], ['Straight bar pushdown', 2, 12],
    ]);
    expect(summary('pull')).toEqual([
      [PULLDOWN, 2, 10], [CLOSE, 2, 10], ['Wide grip row', 2, 10], ['Kelso shrug', 2, 10],
      ['Biceps incline supinated curl', 2, 12], ['Pronated curl', 2, 12],
    ]);
    expect(summary('legs')).toEqual(LEGS);
    expect(summary('lower')).toEqual(LEGS);
    expect(summary('upper')).toEqual([
      ['Wide grip flat press', 2, 10], [SHOULDER, 2, 10], ['Incline press', 1, 10], ['Dumbbell pullover', 1, 10],
      [PULLDOWN, 2, 10], [CLOSE, 1, 10], ['Wide grip row', 1, 10], ['Kelso shrug', 2, 10],
      ['Hip cable lateral raise', 2, 12], ['Straight bar pushdown', 2, 12],
      ['Biceps incline supinated curl', 1, 12], ['Pronated curl', 1, 12],
    ]);
  });

  it('đủ 70 set một tuần, đúng ngày', () => {
    const total = SESSION_TYPES.flatMap((t) => PLAN[t].slots).reduce((sum, s) => sum + s.sets, 0);
    expect(total).toBe(70);
    expect(SESSION_TYPES.map((t) => PLAN[t].day)).toEqual([0, 1, 2, 4, 5]);
  });

  it('id của bài trong lịch là duy nhất; chỉ Calves raises không có video', () => {
    const ids = SESSION_TYPES.flatMap((t) => PLAN[t].slots.map((s) => s.id));
    expect(new Set(ids).size).toBe(ids.length);
    expect(Object.values(EXERCISES).filter((e) => !e?.videoId).map((e) => e?.name)).toEqual(['Calves raises']);
  });
});
