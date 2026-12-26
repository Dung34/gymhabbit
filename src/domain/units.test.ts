import { describe, expect, it } from 'vitest';
import { formatKg, formatNumber, lbToKg, parseLb, stepLb } from './units';

describe('đơn vị', () => {
  it('đổi lbs sang kg, làm tròn 1 số lẻ', () => {
    expect([130, 135, 120, 82.5, 0].map(lbToKg)).toEqual([59, 61.2, 54.4, 37.4, 0]);
    expect(formatKg(135)).toBe('61,2');
    expect(formatNumber(1234.5)).toBe('1.234,5');
  });
  it('nhận cả dấu phẩy và dấu chấm, từ chối số sai', () => {
    expect(parseLb(' 82,5 ')).toBe(82.5);
    expect(parseLb('82.5')).toBe(82.5);
    for (const bad of ['', 'abc', '-5', '1,2,3', '99999', '5,']) expect(parseLb(bad)).toBeNull();
  });
  it('mỗi nấc 5 lbs, không âm', () => {
    expect(stepLb(130, 1)).toBe(135);
    expect(stepLb(null, 1)).toBe(5);
    expect(stepLb(2.5, -1)).toBe(0);
  });
});
