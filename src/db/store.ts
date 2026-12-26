import { localDate, weekStart } from '../domain/calendar';
import type { SessionType, SetLog, Snapshot } from '../domain/types';
import { draftKey, sessionId, setId } from '../domain/workout';
import type { GymDb } from './db';

export type Undo = () => Promise<void>;

export interface NewSet extends Pick<SetLog, 'slotId' | 'exerciseId' | 'setIndex' | 'weightLb' | 'reps'> {
  type: SessionType;
}

export const readSnapshot = (db: GymDb): Promise<Snapshot> =>
  db.transaction('r', db.sessions, db.sets, db.settings, async () => {
    const [sessions, sets, rows] = await Promise.all([db.sessions.toArray(), db.sets.toArray(), db.settings.toArray()]);
    return { sessions, sets, settings: Object.fromEntries(rows.map((r) => [r.key, r.value])) };
  });

const touch = (db: GymDb) => db.settings.put({ key: 'lastChangeAt', value: Date.now() });

/** Chạy một thay đổi trên một buổi trong giao dịch và trả về hàm khôi phục buổi đó. */
async function change(db: GymDb, session: string, apply: () => Promise<void>): Promise<Undo> {
  return db.transaction('rw', db.sessions, db.sets, db.settings, async () => {
    const record = await db.sessions.get(session);
    const sets = await db.sets.where({ sessionId: session }).toArray();
    await apply();
    await touch(db);
    return () =>
      db.transaction('rw', db.sessions, db.sets, db.settings, async () => {
        await db.sets.where({ sessionId: session }).delete();
        await db.sets.bulkPut(sets);
        if (record) await db.sessions.put(record);
        else await db.sessions.delete(session);
        await touch(db);
      });
  });
}

export function logSet(db: GymDb, input: NewSet, now: Date, week = weekStart(now)): Promise<Undo> {
  const { type, ...set } = input;
  const session = sessionId(week, type);
  return change(db, session, async () => {
    if (!(await db.sessions.get(session))) {
      await db.sessions.add({ id: session, planId: 'ppl-ul-chest-back', type, weekStart: week, localDate: localDate(now), endedEarly: false });
    }
    const id = setId(session, set.slotId, set.setIndex);
    const existing = await db.sets.get(id);
    await db.sets.put({ ...set, id, sessionId: session, completedAt: existing?.completedAt ?? now.getTime() });
  });
}

export async function updateSetWeight(db: GymDb, id: string, weightLb: number): Promise<void> {
  await db.sets.update(id, { weightLb });
  await touch(db);
}

export async function deleteSet(db: GymDb, id: string): Promise<Undo> {
  const set = await db.sets.get(id);
  if (!set) return () => Promise.resolve();
  return change(db, set.sessionId, async () => {
    await db.sets.delete(id);
    if (await db.sets.where({ sessionId: set.sessionId }).count()) await db.sessions.update(set.sessionId, { endedEarly: false });
    else await db.sessions.delete(set.sessionId);
  });
}

export async function setEndedEarly(db: GymDb, session: string, endedEarly: boolean): Promise<void> {
  await db.sessions.update(session, { endedEarly });
  await touch(db);
}

export const setDraft = async (db: GymDb, session: string, exerciseId: string, weightLb: number): Promise<void> => {
  await db.settings.put({ key: draftKey(session, exerciseId), value: weightLb });
};

export const setVariant = async (db: GymDb, group: string, exerciseId: string): Promise<void> => {
  await db.settings.put({ key: `variant:${group}`, value: exerciseId });
};

export const markBackedUp = async (db: GymDb, at: number): Promise<void> => {
  await db.settings.put({ key: 'lastBackupAt', value: at });
};
