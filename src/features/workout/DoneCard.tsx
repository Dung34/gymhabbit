import { FullBody, MuscleCrop } from '../../components/BodyMap';
import { getExercise } from '../../data/exercises';
import { PLAN } from '../../data/plan';
import type { Snapshot } from '../../domain/types';
import { formatNumber } from '../../domain/units';
import { completedSets, formatSets, heavierCount, loggedSets, musclesOf, totalSets, typeOfSession, variantOf, volumeKg } from '../../domain/workout';

export function DoneCard({ snapshot, session, onOpen }: { snapshot: Snapshot; session: string; onOpen: (id: string) => void }) {
  const type = typeOfSession(session);
  return (
    <>
      <section className="card finished">
        <div className="bodies"><FullBody muscles={musclesOf(snapshot, session)} /></div>
        <h2>Xong buổi {PLAN[type].name}</h2>
        <div className="stats">
          <div><b className="number">{completedSets(snapshot, session)}/{totalSets(type)}</b>set</div>
          <div><b className="number">{formatNumber(volumeKg(snapshot, session))}</b>tổng kg nâng</div>
          <div><b className="number">{heavierCount(snapshot, session)}</b>bài nặng hơn</div>
        </div>
      </section>
      {PLAN[type].slots.map((slot) => {
        const exercise = getExercise(variantOf(snapshot, session, slot));
        const sets = loggedSets(snapshot, session, slot);
        return (
          <button key={slot.id} className="row" onClick={() => onOpen(slot.id)}>
            <MuscleCrop muscles={exercise.muscles} />
            <span><b>{exercise.name}</b>{sets.length ? formatSets(sets) : 'Bỏ qua'}</span>
          </button>
        );
      })}
    </>
  );
}
