import type { CSSProperties } from 'react';
import { PLAN, SESSION_TYPES } from '../../data/plan';
import { DAY_NAMES } from '../../domain/calendar';
import type { SessionType, Snapshot } from '../../domain/types';
import { completedSets, isSessionDone, sessionId, totalSets } from '../../domain/workout';

interface Props {
  snapshot: Snapshot;
  week: string;
  selected: SessionType;
  onSelect: (type: SessionType) => void;
}

export const WeekStrip = ({ snapshot, week, selected, onSelect }: Props) => (
  <div className="week" role="group" aria-label="Lịch trong tuần">
    {DAY_NAMES.map((day, i) => {
      const label = i < 6 ? `T${i + 2}` : 'CN';
      const type = SESSION_TYPES.find((t) => PLAN[t].day === i);
      if (!type) return <div key={day} className="day rest">{label}<b>Nghỉ</b></div>;
      const { name, color } = PLAN[type];
      const session = sessionId(week, type);
      const done = isSessionDone(snapshot, session);
      const percent = done ? 100 : (completedSets(snapshot, session) / totalSets(type)) * 100;
      return (
        <button key={day} className="day" aria-pressed={type === selected} aria-label={`${day}, ${name}${done ? ', đã xong' : ''}`} onClick={() => onSelect(type)}>
          {done ? '✓' : label}<b>{name}</b>
          <i><u style={{ width: `${percent}%`, background: color } as CSSProperties} /></i>
        </button>
      );
    })}
  </div>
);
