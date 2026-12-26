import { useState, type CSSProperties } from 'react';
import { Icon } from '../../components/Icon';
import type { PlanSlot, SetLog } from '../../domain/types';

interface Props {
  slot: PlanSlot;
  index: number;
  logged: SetLog | undefined;
  previousReps: number | undefined;
  onRep: (reps: number) => void;
  onDelete: () => void;
}

const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

export function RepDock({ slot, index, logged, previousReps, onRep, onDelete }: Props) {
  const [showAll, setShowAll] = useState(false);
  const reps = showAll ? range(1, 20) : range(slot.repMin, slot.repMax);
  return (
    <section className="dock" aria-label="Ghi số rep">
      <div className="content">
        <div className="dock-head">
          <h3>{logged ? `Sửa set ${index + 1}` : `Set ${index + 1}: tập được mấy rep?`}</h3>
          <span>
            {logged && <button onClick={onDelete}>Xoá set</button>}
            <button aria-expanded={showAll} onClick={() => setShowAll(!showAll)}>{showAll ? 'Thu gọn' : 'Số khác'}</button>
          </span>
        </div>
        <div className="reps" style={{ '--columns': showAll ? 7 : reps.length } as CSSProperties}>
          {reps.map((n) => <button key={n} className="number" aria-label={`${n} rep`} aria-pressed={logged?.reps === n} onClick={() => onRep(n)}>{n}</button>)}
        </div>
        {!logged && previousReps !== undefined && (
          <button className="primary" onClick={() => onRep(previousReps)}><Icon name="check" />{previousReps} rep như lần trước</button>
        )}
      </div>
    </section>
  );
}
