import type { PlanSlot, SessionType } from '../domain/types';

interface PlannedSession {
  name: string;
  /** 0 = thứ 2. */
  day: number;
  color: string;
  slots: readonly PlanSlot[];
}

type SlotRow = readonly [sets: number, repMax: 10 | 12, ...exerciseIds: [string, ...string[]]];

const WIDE = ['wide-grip-pulldown', 'pull-up'] as const;
const CLOSE = ['close-grip-pulldown', 'iliac-pulldown', 'chin-up'] as const;

const slots = (prefix: string, rows: readonly SlotRow[]): PlanSlot[] =>
  rows.map(([sets, repMax, ...exerciseIds], i) => ({ id: `${prefix}-${i + 1}`, exerciseIds, sets, repMin: 6, repMax }));

const LEG_ROWS: readonly SlotRow[] = [
  [1, 10, 'hip-adduction'],
  [1, 10, 'hip-abduction'],
  [2, 10, 'calves-raises'],
  [2, 10, 'abs-crunches'],
  [2, 10, 'leg-extension'],
  [2, 10, 'leg-curl'],
  [2, 10, 'leg-press', 'smith-squat'],
  [2, 10, 'rdl', 'sldl', 'hip-extension-45'],
];

export const SESSION_TYPES = ['push', 'pull', 'legs', 'upper', 'lower'] as const satisfies readonly SessionType[];

/** Lịch 5.2 trong Lich_tap.pdf: Push / Pull / Legs – Upper / Lower, ưu tiên ngực lưng. */
export const PLAN: Readonly<Record<SessionType, PlannedSession>> = {
  push: {
    name: 'Push', day: 0, color: '#ff7059',
    slots: slots('push', [
      [2, 10, 'wide-grip-flat-press'],
      [2, 10, 'shoulder-press'],
      [2, 10, 'incline-press'],
      [2, 10, 'dumbbell-pullover'],
      [2, 12, 'hip-cable-lateral-raise'],
      [2, 12, 'straight-bar-pushdown'],
    ]),
  },
  pull: {
    name: 'Pull', day: 1, color: '#62b0ff',
    slots: slots('pull', [
      [2, 10, ...WIDE],
      [2, 10, ...CLOSE],
      [2, 10, 'wide-grip-row'],
      [2, 10, 'kelso-shrug'],
      [2, 12, 'biceps-incline-curl'],
      [2, 12, 'pronated-curl'],
    ]),
  },
  legs: { name: 'Legs', day: 2, color: '#f5c84b', slots: slots('legs', LEG_ROWS) },
  upper: {
    name: 'Upper', day: 4, color: '#ff8fb1',
    slots: slots('upper', [
      [2, 10, 'wide-grip-flat-press'],
      [2, 10, 'shoulder-press'],
      [1, 10, 'incline-press'],
      [1, 10, 'dumbbell-pullover'],
      [2, 10, ...WIDE],
      [1, 10, ...CLOSE],
      [1, 10, 'wide-grip-row'],
      [2, 10, 'kelso-shrug'],
      [2, 12, 'hip-cable-lateral-raise'],
      [2, 12, 'straight-bar-pushdown'],
      [1, 12, 'biceps-incline-curl'],
      [1, 12, 'pronated-curl'],
    ]),
  },
  lower: { name: 'Lower', day: 5, color: '#5fd9b4', slots: slots('lower', LEG_ROWS) },
};
