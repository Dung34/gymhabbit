import { describe, expect, it } from 'vitest';
import { dayIndex, localDate, shortDate, weekStart } from './calendar';

describe('lịch tuần', () => {
  it('tuần bắt đầu thứ 2, kể cả Chủ nhật và lúc giao năm', () => {
    expect(weekStart(new Date(2026, 11, 28, 0, 5))).toBe('2026-12-28');
    expect(weekStart(new Date(2027, 0, 3, 23, 59))).toBe('2026-12-28');
    expect(weekStart(new Date(2027, 0, 4))).toBe('2027-01-04');
  });
  it('dùng ngày theo giờ máy', () => {
    expect(localDate(new Date(2026, 0, 5, 0, 30))).toBe('2026-01-05');
    expect(dayIndex(new Date(2026, 11, 28))).toBe(0);
    expect(dayIndex(new Date(2027, 0, 3))).toBe(6);
    expect(shortDate('2026-12-05')).toBe('5/12');
  });
});
