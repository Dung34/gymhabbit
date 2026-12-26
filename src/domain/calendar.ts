const pad = (n: number) => String(n).padStart(2, '0');

export const DAY_NAMES = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'Chủ nhật'] as const;

export const localDate = (d: Date): string => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
/** 0 = thứ 2, 6 = Chủ nhật. */
export const dayIndex = (d: Date): number => (d.getDay() + 6) % 7;
export const weekStart = (d: Date): string => localDate(new Date(d.getFullYear(), d.getMonth(), d.getDate() - dayIndex(d)));

export function shortDate(iso: string): string {
  const [, month, day] = iso.split('-');
  return `${Number(day)}/${Number(month)}`;
}
