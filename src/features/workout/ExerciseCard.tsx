import { useState } from 'react';
import { MuscleCrop } from '../../components/BodyMap';
import { Icon } from '../../components/Icon';
import { getExercise, MUSCLE_NAMES } from '../../data/exercises';
import { PLAN } from '../../data/plan';
import { shortDate } from '../../domain/calendar';
import type { PlanSlot, SetLog, Snapshot } from '../../domain/types';
import { formatKg, formatNumber } from '../../domain/units';
import { formatSets, historyOf, prefillSet } from '../../domain/workout';
import { VideoSheet } from './VideoSheet';

interface Props {
  snapshot: Snapshot;
  session: string;
  slot: PlanSlot;
  exerciseId: string;
  sets: readonly (SetLog | undefined)[];
  index: number;
  weight: number | null;
  previous: { weightLb: number } | null;
  onStep: (direction: 1 | -1) => void;
  onAskWeight: () => void;
  onVariant: (exerciseId: string) => void;
  onEdit: (index: number) => void;
}

function weightHint(weight: number | null, previous: Props['previous'], bodyweight = false): string {
  if (weight === null) return 'Lần đầu tập bài này, chạm để nhập tạ';
  const prefix = bodyweight ? 'Tạ đeo thêm. ' : '';
  if (!previous) return prefix;
  const diff = weight - previous.weightLb;
  if (!diff) return `${prefix}Giữ như lần trước`;
  return `${prefix}${diff > 0 ? 'Nặng' : 'Nhẹ'} hơn lần trước ${formatNumber(Math.abs(diff))} lbs`;
}

export function ExerciseCard({ snapshot, session, slot, exerciseId, sets, index, weight, previous, onStep, onAskWeight, onVariant, onEdit }: Props) {
  const [watching, setWatching] = useState(false);
  const exercise = getExercise(exerciseId);
  const history = historyOf(snapshot, exerciseId, session).slice(0, 3);
  return (
    <>
      <section className="card">
        <div className="exercise">
          <div>
            <h2>{exercise.name}</h2>
            <p>{exercise.muscles.map((m) => MUSCLE_NAMES[m]).join(', ')} · {slot.repMin}–{slot.repMax} rep</p>
            {exercise.videoId && (
              <button className="link" onClick={() => setWatching(true)}><Icon name="play" />Xem video</button>
            )}
          </div>
          <MuscleCrop muscles={exercise.muscles} />
        </div>
        {slot.exerciseIds.length > 1 && sets.every((s) => !s) && (
          <div className="variants" role="group" aria-label="Chọn bài">
            {slot.exerciseIds.map((id) => <button key={id} aria-pressed={id === exerciseId} onClick={() => onVariant(id)}>{getExercise(id).name}</button>)}
          </div>
        )}
        <div className="weight">
          <button className="step" aria-label="Giảm 5 lbs" onClick={() => onStep(-1)}><Icon name="minus" /></button>
          <button className="kg" onClick={onAskWeight} aria-label={weight === null ? 'Nhập mức tạ' : `Mức tạ ${formatKg(weight)} kg, ${formatNumber(weight)} lbs. Chạm để nhập`}>
            <span className="number">{weight === null ? '–' : formatKg(weight)}<small>kg</small></span>
            <em>{weight === null ? 'Nhập tạ' : `${formatNumber(weight)} lbs`}</em>
          </button>
          <button className="step" aria-label="Tăng 5 lbs" onClick={() => onStep(1)}><Icon name="plus" /></button>
        </div>
        <p className="hint">{weightHint(weight, previous, exercise.bodyweight)}</p>
        <div className="sets">
          {sets.map((set, i) => {
            const current = i === index ? ' current' : '';
            if (set) {
              return (
                <button key={i} className={`set done${current}`} aria-label={`Sửa set ${i + 1}: ${formatKg(set.weightLb)} kg, ${set.reps} rep`} onClick={() => onEdit(i)}>
                  Set {i + 1} · đã xong<b>{formatKg(set.weightLb)} kg × {set.reps}</b>
                </button>
              );
            }
            const last = prefillSet(snapshot, session, slot, i);
            return (
              <div key={i} className={`set${current}`}>
                Set {i + 1}{last && ' · lần trước'}<b>{last ? `${formatKg(last.weightLb)} kg × ${last.reps}` : 'Chưa tập'}</b>
              </div>
            );
          })}
        </div>
      </section>
      {history.length > 0 && (
        <section className="history">
          <h3>Các lần gần đây</h3>
          {history.map((entry) => (
            <div key={entry.sessionId}><span>{shortDate(entry.localDate)}, {PLAN[entry.type].name}</span><b>{formatSets(entry.sets)}</b></div>
          ))}
        </section>
      )}
      {watching && exercise.videoId && <VideoSheet title={exercise.name} videoId={exercise.videoId} onClose={() => setWatching(false)} />}
    </>
  );
}
