export type SessionType = 'push' | 'pull' | 'legs' | 'upper' | 'lower';

export interface PlanSlot {
  id: string;
  /** Biến thể chọn được, phần tử đầu là mặc định. */
  exerciseIds: readonly [string, ...string[]];
  sets: number;
  repMin: number;
  repMax: number;
}

export interface WorkoutSession {
  id: string;
  planId: 'ppl-ul-chest-back';
  type: SessionType;
  /** Thứ 2 của tuần, dạng YYYY-MM-DD theo giờ máy. */
  weekStart: string;
  localDate: string;
  endedEarly: boolean;
}

export interface SetLog {
  id: string;
  sessionId: string;
  slotId: string;
  exerciseId: string;
  setIndex: number;
  weightLb: number;
  reps: number;
  completedAt: number;
}

export type Settings = Readonly<Record<string, string | number>>;

export interface Snapshot {
  sessions: readonly WorkoutSession[];
  sets: readonly SetLog[];
  settings: Settings;
}

/** Một lần tập của một bài. */
export interface ExerciseEntry {
  sessionId: string;
  type: SessionType;
  localDate: string;
  sets: readonly SetLog[];
}
