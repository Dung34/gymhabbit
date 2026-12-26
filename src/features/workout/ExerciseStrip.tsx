import { useEffect, useRef } from 'react';
import { MuscleCrop } from '../../components/BodyMap';
import { Icon } from '../../components/Icon';
import { getExercise } from '../../data/exercises';
import type { PlanSlot, Snapshot } from '../../domain/types';
import { isSlotDone, variantOf } from '../../domain/workout';

interface Props {
  snapshot: Snapshot;
  session: string;
  slots: readonly PlanSlot[];
  openId: string;
  onOpen: (id: string) => void;
}

export function ExerciseStrip({ snapshot, session, slots, openId, onOpen }: Props) {
  const strip = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = strip.current;
    const tile = el?.querySelector<HTMLElement>('[aria-current=true]');
    if (el && tile) el.scrollLeft = tile.offsetLeft - (el.clientWidth - tile.offsetWidth) / 2;
  }, [openId]);
  return (
    <div className="strip" ref={strip} role="group" aria-label="Các bài trong buổi">
      {slots.map((slot) => {
        const exercise = getExercise(variantOf(snapshot, session, slot));
        const done = isSlotDone(snapshot, session, slot);
        return (
          <button key={slot.id} className={done ? 'tile done' : 'tile'} aria-current={slot.id === openId} aria-label={`${exercise.name}${done ? ', đã xong' : ''}`} onClick={() => onOpen(slot.id)}>
            <MuscleCrop muscles={exercise.muscles} />
            {done && <span className="tick"><Icon name="check" /></span>}
          </button>
        );
      })}
    </div>
  );
}
