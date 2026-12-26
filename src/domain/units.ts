const KG_PER_LB = 0.45359237;
const STEP_LB = 5;
const numberFormat = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 2 });

export const lbToKg = (lb: number): number => Math.round(lb * KG_PER_LB * 10) / 10;
export const formatNumber = (n: number): string => numberFormat.format(n);
export const formatKg = (lb: number): string => formatNumber(lbToKg(lb));
/** Tổng khối lượng tính từ lbs gốc để không cộng dồn sai số làm tròn. */
export const exactKg = (lb: number): number => lb * KG_PER_LB;

export function parseLb(text: string): number | null {
  const value = text.trim().replace(',', '.');
  return /^\d{1,4}(\.\d{1,2})?$/.test(value) ? Number(value) : null;
}

export const stepLb = (current: number | null, direction: 1 | -1): number => Math.max(0, (current ?? 0) + direction * STEP_LB);
