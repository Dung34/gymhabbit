import { useCallback, useEffect, useState, type CSSProperties } from 'react';
import { BodyDefs } from './components/BodyMap';
import { Toast, type Notice, type Notify } from './components/Toast';
import { PLAN } from './data/plan';
import { useSnapshot } from './db/useSnapshot';
import { localDate, weekStart } from './domain/calendar';
import type { SessionType, Snapshot } from './domain/types';
import { defaultSession, recentSets, sessionId } from './domain/workout';
import { JournalScreen } from './features/journal/JournalScreen';
import { WorkoutScreen } from './features/workout/WorkoutScreen';
import { useAppUpdate } from './pwa';

export function App() {
  const state = useSnapshot();
  if (state.status === 'loading') return <div className="shell" aria-busy="true" />;
  if (state.status === 'error') {
    return (
      <main className="shell message">
        <h1>Không mở được dữ liệu</h1>
        <p>Hãy đóng hẳn app rồi mở lại. Nếu đang dùng tab riêng tư, hãy mở bằng tab thường.</p>
        <button className="primary" onClick={() => location.reload()}>Thử lại</button>
      </main>
    );
  }
  return <Main snapshot={state.snapshot} />;
}

function Main({ snapshot }: { snapshot: Snapshot }) {
  const [now, setNow] = useState(() => new Date());
  const [view, setView] = useState<'workout' | 'journal'>('workout');
  const [type, setType] = useState<SessionType>(() => defaultSession(snapshot, now));
  const [notice, setNotice] = useState<Notice | null>(null);
  const update = useAppUpdate(recentSets(snapshot, now.getTime()));

  const notify = useCallback<Notify>((text, undo) => setNotice(text ? { id: Date.now(), text, undo } : null), []);
  const closeNotice = useCallback(() => setNotice(null), []);

  // Mở lại app sang ngày mới thì về buổi của ngày đó, trừ khi đang tập dở qua nửa đêm.
  useEffect(() => {
    const onVisible = () => {
      const current = new Date();
      if (document.visibilityState !== 'visible' || localDate(current) === localDate(now) || recentSets(snapshot, current.getTime())) return;
      setNow(current);
      setType(defaultSession(snapshot, current));
      setView('workout');
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [now, snapshot]);

  const session = sessionId(weekStart(now), type);
  return (
    <div className="shell" style={{ '--accent': PLAN[type].color } as CSSProperties}>
      <BodyDefs />
      {view === 'workout'
        ? <WorkoutScreen key={session} snapshot={snapshot} now={now} type={type} onSelectType={setType} onOpenJournal={() => setView('journal')} notify={notify} />
        : <JournalScreen snapshot={snapshot} now={now} onBack={() => setView('workout')} notify={notify} update={update} />}
      <Toast notice={notice} onClose={closeNotice} />
    </div>
  );
}
