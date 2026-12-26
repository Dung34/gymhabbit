import { EXERCISES } from '../data/exercises';
import { PLAN, SESSION_TYPES } from '../data/plan';
import type { SetLog, Snapshot, WorkoutSession } from '../domain/types';
import type { GymDb } from './db';

const SCHEMA_VERSION = 1;

export interface Backup extends Snapshot {
  app: 'gymhabbit';
  schemaVersion: number;
  exportedAt: string;
}

type ParseResult = { ok: true; data: Backup } | { ok: false; error: string };

export const createBackup = (snapshot: Snapshot, now: Date): Backup => ({
  app: 'gymhabbit', schemaVersion: SCHEMA_VERSION, exportedAt: now.toISOString(), ...snapshot,
});

type Fields = Record<string, unknown>;
const isObject = (v: unknown): v is Fields => typeof v === 'object' && v !== null && !Array.isArray(v);
const isDate = (v: unknown) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);
const isNumber = (v: unknown, min: number, max = Number.MAX_SAFE_INTEGER): v is number =>
  typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max;
const isUnique = (items: readonly { id: string }[]) => new Set(items.map((i) => i.id)).size === items.length;

const isSession = (v: unknown): v is WorkoutSession =>
  isObject(v) && SESSION_TYPES.some((t) => t === v.type) && isDate(v.weekStart) && v.id === `${String(v.weekStart)}:${String(v.type)}` &&
  isDate(v.localDate) && typeof v.endedEarly === 'boolean' && v.planId === 'ppl-ul-chest-back';

const isSet = (v: unknown, sessions: ReadonlyMap<string, WorkoutSession>): v is SetLog => {
  if (!isObject(v) || typeof v.sessionId !== 'string') return false;
  const session = sessions.get(v.sessionId);
  const slot = session && PLAN[session.type].slots.find((s) => s.id === v.slotId);
  return !!slot && typeof v.exerciseId === 'string' && !!EXERCISES[v.exerciseId] && slot.exerciseIds.includes(v.exerciseId) &&
    isNumber(v.setIndex, 0, slot.sets - 1) && Number.isInteger(v.setIndex) && v.id === `${v.sessionId}:${slot.id}:${v.setIndex}` &&
    isNumber(v.weightLb, 0, 9999.99) && isNumber(v.reps, 1, 20) && Number.isInteger(v.reps) && isNumber(v.completedAt, 1);
};

export function parseBackup(text: string): ParseResult {
  const fail = (error: string): ParseResult => ({ ok: false, error });
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return fail('File này không đọc được.');
  }
  if (!isObject(raw) || raw.app !== 'gymhabbit') return fail('Đây không phải file sao lưu của GymHabbit.');
  if (raw.schemaVersion !== SCHEMA_VERSION) return fail('File được tạo từ phiên bản app khác, chưa hỗ trợ.');
  const { sessions, sets, settings, exportedAt } = raw;
  if (!Array.isArray(sessions) || !sessions.every(isSession) || !isUnique(sessions)) return fail('Danh sách buổi tập trong file bị lỗi.');
  const byId = new Map(sessions.map((s) => [s.id, s]));
  if (!Array.isArray(sets) || !sets.every((s): s is SetLog => isSet(s, byId)) || !isUnique(sets)) return fail('Danh sách set trong file bị lỗi.');
  if (!isObject(settings) || !Object.values(settings).every((v) => typeof v === 'string' || isNumber(v, 0))) return fail('Cài đặt trong file bị lỗi.');
  return {
    ok: true,
    data: { app: 'gymhabbit', schemaVersion: SCHEMA_VERSION, exportedAt: String(exportedAt), sessions, sets, settings: settings as Snapshot['settings'] },
  };
}

/** Thay toàn bộ dữ liệu trong một giao dịch: lỗi giữa chừng thì dữ liệu cũ còn nguyên. */
export async function restoreBackup(db: GymDb, backup: Backup): Promise<void> {
  await db.transaction('rw', db.sessions, db.sets, db.settings, async () => {
    await Promise.all([db.sessions.clear(), db.sets.clear(), db.settings.clear()]);
    await db.sessions.bulkAdd([...backup.sessions]);
    await db.sets.bulkAdd([...backup.sets]);
    await db.settings.bulkAdd(Object.entries(backup.settings).map(([key, value]) => ({ key, value })));
  });
}
