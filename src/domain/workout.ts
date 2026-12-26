import { EXERCISES, getExercise } from '../data/exercises';
import { PLAN, SESSION_TYPES } from '../data/plan';
import { dayIndex, localDate as toLocalDate, weekStart } from './calendar';
import type { ExerciseEntry, PlanSlot, SessionType, SetLog, Snapshot } from './types';
import { exactKg, formatKg } from './units';

const HOUR = 3_600_000;
const BACKUP_AFTER = 14 * 24 * HOUR;

export const sessionId = (week: string, type: SessionType): string => `${week}:${type}`;
export const setId = (session: string, slotId: string, setIndex: number): string => `${session}:${slotId}:${setIndex}`;
export const typeOfSession = (id: string): SessionType => id.slice(id.indexOf(':') + 1) as SessionType;
/** Bài có biến thể dùng chung lựa chọn giữa các buổi. */
export const variantKey = (slot: PlanSlot): string => `variant:${slot.exerciseIds[0]}`;
export const draftKey = (session: string, exerciseId: string): string => `draft:${session}:${exerciseId}`;

const slotsOf = (session: string) => PLAN[typeOfSession(session)].slots;
const firstTime = (sets: readonly SetLog[]) => Math.min(...sets.map((s) => s.completedAt));
const topWeight = (sets: readonly SetLog[]) => Math.max(...sets.map((s) => s.weightLb));

/** Mảng dài đúng số set của lịch; set chưa ghi là undefined. */
export function setsOf(snapshot: Snapshot, session: string, slot: PlanSlot): (SetLog | undefined)[] {
  const logged = snapshot.sets.filter((s) => s.sessionId === session && s.slotId === slot.id);
  return Array.from({ length: slot.sets }, (_, i) => logged.find((s) => s.setIndex === i));
}

export const loggedSets = (snapshot: Snapshot, session: string, slot: PlanSlot): SetLog[] =>
  setsOf(snapshot, session, slot).filter((s) => s !== undefined);

export function variantOf(snapshot: Snapshot, session: string, slot: PlanSlot): string {
  const logged = loggedSets(snapshot, session, slot)[0];
  if (logged) return logged.exerciseId;
  const saved = snapshot.settings[variantKey(slot)];
  return slot.exerciseIds.find((id) => id === saved) ?? slot.exerciseIds[0];
}

/** Các lần tập một bài, mới nhất trước. Có `before` thì bỏ buổi đó và mọi lần tập sau nó. */
export function historyOf(snapshot: Snapshot, exerciseId: string, before?: string): ExerciseEntry[] {
  const ownSets = snapshot.sets.filter((s) => s.sessionId === before);
  const limit = ownSets.length ? firstTime(ownSets) : Infinity;
  const bySession = new Map<string, SetLog[]>();
  for (const set of snapshot.sets) {
    if (set.exerciseId !== exerciseId || set.sessionId === before) continue;
    const sets = bySession.get(set.sessionId);
    if (sets) sets.push(set);
    else bySession.set(set.sessionId, [set]);
  }
  const entries: ExerciseEntry[] = [];
  for (const { id, type, localDate } of snapshot.sessions) {
    const sets = bySession.get(id)?.sort((x, y) => x.setIndex - y.setIndex);
    if (sets && firstTime(sets) < limit) entries.push({ sessionId: id, type, localDate, sets });
  }
  return entries.sort((a, b) => firstTime(b.sets) - firstTime(a.sets));
}

/** Set tương ứng ở lần gần nhất; lần đó ít set hơn thì lấy set cuối. */
export function prefillSet(snapshot: Snapshot, session: string, slot: PlanSlot, setIndex: number): { weightLb: number; reps: number } | null {
  const previous = historyOf(snapshot, variantOf(snapshot, session, slot), session)[0]?.sets;
  const match = previous?.find((s) => s.setIndex === setIndex) ?? previous?.at(-1);
  return match ? { weightLb: match.weightLb, reps: match.reps } : null;
}

export function weightFor(snapshot: Snapshot, session: string, slot: PlanSlot, setIndex: number): number | null {
  const logged = setsOf(snapshot, session, slot)[setIndex];
  if (logged) return logged.weightLb;
  const exerciseId = variantOf(snapshot, session, slot);
  const draft = snapshot.settings[draftKey(session, exerciseId)];
  if (typeof draft === 'number') return draft;
  const previous = prefillSet(snapshot, session, slot, setIndex);
  if (previous) return previous.weightLb;
  const earlier = loggedSets(snapshot, session, slot).at(-1);
  if (earlier) return earlier.weightLb;
  return getExercise(exerciseId).bodyweight ? 0 : null;
}

export const isSlotDone = (snapshot: Snapshot, session: string, slot: PlanSlot): boolean =>
  loggedSets(snapshot, session, slot).length === slot.sets;

export const totalSets = (type: SessionType): number => PLAN[type].slots.reduce((sum, s) => sum + s.sets, 0);

export const completedSets = (snapshot: Snapshot, session: string): number =>
  snapshot.sets.filter((s) => s.sessionId === session).length;

export function isSessionDone(snapshot: Snapshot, session: string): boolean {
  const record = snapshot.sessions.find((s) => s.id === session);
  return !!record && (record.endedEarly || completedSets(snapshot, session) >= totalSets(record.type));
}

/** Bài chưa xong đầu tiên sau `after`, hết danh sách thì vòng lại từ đầu. */
export function nextOpenSlot(snapshot: Snapshot, session: string, after?: string): string | null {
  const slots = slotsOf(session);
  const from = slots.findIndex((s) => s.id === after) + 1;
  const ordered = [...slots.slice(from), ...slots.slice(0, from)];
  return ordered.find((s) => !isSlotDone(snapshot, session, s))?.id ?? null;
}

/** Bài nên mở khi vào buổi: bài vừa ghi nếu còn dở, không thì bài chưa xong kế tiếp. */
export function resumeSlot(snapshot: Snapshot, session: string): string | null {
  if (isSessionDone(snapshot, session)) return null;
  const last = snapshot.sets.filter((s) => s.sessionId === session).sort((a, b) => b.completedAt - a.completedAt)[0];
  const lastSlot = slotsOf(session).find((s) => s.id === last?.slotId);
  if (lastSlot && !isSlotDone(snapshot, session, lastSlot)) return lastSlot.id;
  return nextOpenSlot(snapshot, session, lastSlot?.id);
}

export function defaultSession(snapshot: Snapshot, now: Date): SessionType {
  const week = weekStart(now);
  const today = toLocalDate(now);
  const day = dayIndex(now);
  const open = SESSION_TYPES.filter((t) => !isSessionDone(snapshot, sessionId(week, t)));
  const started = open.find((t) => snapshot.sessions.some((s) => s.id === sessionId(week, t) && s.localDate === today));
  return started ?? SESSION_TYPES.find((t) => PLAN[t].day === day) ?? open.find((t) => PLAN[t].day > day) ?? open[0] ?? 'lower';
}

export const doneThisWeek = (snapshot: Snapshot, week: string): number =>
  SESSION_TYPES.filter((t) => isSessionDone(snapshot, sessionId(week, t))).length;

export const volumeKg = (snapshot: Snapshot, session: string): number =>
  Math.round(snapshot.sets.filter((s) => s.sessionId === session).reduce((sum, s) => sum + exactKg(s.weightLb) * s.reps, 0));

/** Số bài có set nặng nhất hơn lần trước. */
export function heavierCount(snapshot: Snapshot, session: string): number {
  return slotsOf(session).filter((slot) => {
    const now = loggedSets(snapshot, session, slot);
    const previous = historyOf(snapshot, variantOf(snapshot, session, slot), session)[0];
    return now.length > 0 && !!previous && topWeight(now) > topWeight(previous.sets);
  }).length;
}

export function formatSets(sets: readonly SetLog[]): string {
  const groups: { weightLb: number; reps: number[] }[] = [];
  for (const s of sets) {
    const last = groups.at(-1);
    if (last?.weightLb === s.weightLb) last.reps.push(s.reps);
    else groups.push({ weightLb: s.weightLb, reps: [s.reps] });
  }
  return groups.map((g) => `${formatKg(g.weightLb)} kg × ${g.reps.join(', ')}`).join(' · ');
}

export const musclesOf = (snapshot: Snapshot, session: string) => [
  ...new Set(snapshot.sets.filter((s) => s.sessionId === session).flatMap((s) => EXERCISES[s.exerciseId]?.muscles[0] ?? [])),
];

export function shouldRemindBackup(snapshot: Snapshot, now: number): boolean {
  if (!snapshot.sets.length) return false;
  const lastBackup = Number(snapshot.settings.lastBackupAt ?? 0);
  const lastChange = Number(snapshot.settings.lastChangeAt ?? Math.max(...snapshot.sets.map((s) => s.completedAt)));
  return lastChange > lastBackup && now - (lastBackup || firstTime(snapshot.sets)) > BACKUP_AFTER;
}

/** Vừa tập trong 2 giờ gần đây. */
export const recentSets = (snapshot: Snapshot, now: number): boolean => snapshot.sets.some((s) => now - s.completedAt < 2 * HOUR);
