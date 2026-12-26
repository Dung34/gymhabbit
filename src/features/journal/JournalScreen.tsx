import { useState, type CSSProperties } from 'react';
import { FullBody } from '../../components/BodyMap';
import { Icon } from '../../components/Icon';
import type { Notify } from '../../components/Toast';
import { EXERCISES, getExercise } from '../../data/exercises';
import { PLAN } from '../../data/plan';
import { shortDate, weekStart } from '../../domain/calendar';
import type { Snapshot } from '../../domain/types';
import { formatKg, formatNumber } from '../../domain/units';
import { completedSets, doneThisWeek, formatSets, historyOf, loggedSets, musclesOf, volumeKg } from '../../domain/workout';
import { BackupPanel } from './BackupPanel';

const PAGE = 20;

interface Props {
  snapshot: Snapshot;
  now: Date;
  onBack: () => void;
  notify: Notify;
  update: { ready: boolean; apply: () => void };
}

export function JournalScreen({ snapshot, now, onBack, notify, update }: Props) {
  const [mode, setMode] = useState<'session' | 'exercise'>('session');
  return (
    <main className="scroll">
      <div className="content">
        <header className="head">
          <div><h1>Nhật ký</h1><p>Tuần này {doneThisWeek(snapshot, weekStart(now))}/5 buổi</p></div>
          <button className="round" onClick={onBack} aria-label="Quay lại buổi tập"><Icon name="back" /></button>
        </header>
        {update.ready && <div className="banner"><p>Có phiên bản mới của app.</p><button onClick={update.apply}>Cập nhật</button></div>}
        <div className="segments" role="group" aria-label="Cách xem">
          <button aria-pressed={mode === 'session'} onClick={() => setMode('session')}>Theo buổi</button>
          <button aria-pressed={mode === 'exercise'} onClick={() => setMode('exercise')}>Theo bài</button>
        </div>
        {snapshot.sets.length === 0
          ? <div className="card empty"><h2>Chưa có buổi tập nào</h2><p>Ghi set đầu tiên, buổi tập sẽ hiện ở đây.</p></div>
          : mode === 'session' ? <SessionList snapshot={snapshot} /> : <ExerciseList snapshot={snapshot} />}
        <BackupPanel snapshot={snapshot} notify={notify} />
      </div>
    </main>
  );
}

function SessionList({ snapshot }: { snapshot: Snapshot }) {
  const [limit, setLimit] = useState(PAGE);
  const sessions = [...snapshot.sessions].sort((a, b) => b.localDate.localeCompare(a.localDate));
  return (
    <>
      {sessions.slice(0, limit).map(({ id, type, localDate }) => (
        <details key={id} className="card" style={{ '--accent': PLAN[type].color } as CSSProperties}>
          <summary>
            <FullBody muscles={musclesOf(snapshot, id)} />
            <span><b>{PLAN[type].name}</b>{shortDate(localDate)}, {completedSets(snapshot, id)} set, {formatNumber(volumeKg(snapshot, id))} kg</span>
          </summary>
          {PLAN[type].slots.map((slot) => {
            const sets = loggedSets(snapshot, id, slot);
            return sets[0] && <div key={slot.id} className="line"><span>{getExercise(sets[0].exerciseId).name}</span><b>{formatSets(sets)}</b></div>;
          })}
        </details>
      ))}
      {sessions.length > limit && <button className="text-button" onClick={() => setLimit(limit + PAGE)}>Xem buổi cũ hơn</button>}
    </>
  );
}

const ExerciseList = ({ snapshot }: { snapshot: Snapshot }) =>
  Object.values(EXERCISES).map((exercise) => {
    if (!exercise) return null;
    const history = historyOf(snapshot, exercise.id).slice(0, 7).reverse();
    if (!history.length) return null;
    const tops = history.map((entry) => Math.max(...entry.sets.map((s) => s.weightLb)));
    const max = Math.max(...tops, 1);
    return (
      <section key={exercise.id} className="card progress">
        <h2>{exercise.name}<span className="number">{formatKg(tops.at(-1) ?? 0)} kg</span></h2>
        <div className="bars">
          {history.map((entry, i) => (
            <div key={entry.sessionId}>{formatKg(tops[i] ?? 0)}<u style={{ height: Math.max(4, ((tops[i] ?? 0) / max) * 56) }} />{shortDate(entry.localDate)}</div>
          ))}
        </div>
      </section>
    );
  });
