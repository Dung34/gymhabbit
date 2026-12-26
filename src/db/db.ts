import Dexie, { type EntityTable } from 'dexie';
import type { SetLog, WorkoutSession } from '../domain/types';

export interface SettingRow {
  key: string;
  value: string | number;
}

export class GymDb extends Dexie {
  sessions!: EntityTable<WorkoutSession, 'id'>;
  sets!: EntityTable<SetLog, 'id'>;
  settings!: EntityTable<SettingRow, 'key'>;

  constructor(name = 'gymhabbit') {
    super(name);
    this.version(1).stores({ sessions: 'id', sets: 'id, sessionId', settings: 'key' });
  }
}

export const db = new GymDb();
