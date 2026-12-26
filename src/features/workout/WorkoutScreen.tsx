import { useEffect, useRef, useState } from 'react';
import { Icon } from '../../components/Icon';
import type { Notify } from '../../components/Toast';
import { PLAN } from '../../data/plan';
import { db } from '../../db/db';
import { deleteSet, logSet, setDraft, setEndedEarly, setVariant, updateSetWeight } from '../../db/store';
import { DAY_NAMES, dayIndex, weekStart } from '../../domain/calendar';
import type { SessionType, SetLog, Snapshot } from '../../domain/types';
import { formatKg, stepLb } from '../../domain/units';
import {
  completedSets, doneThisWeek, isSessionDone, isSlotDone, nextOpenSlot, prefillSet, recentSets, resumeSlot, sessionId, setId, setsOf,
  shouldRemindBackup, totalSets, variantOf, weightFor,
} from '../../domain/workout';
import { InstallHint } from '../install/InstallHint';
import { DoneCard } from './DoneCard';
import { ExerciseCard } from './ExerciseCard';
import { ExerciseStrip } from './ExerciseStrip';
import { RepDock } from './RepDock';
import { WeekStrip } from './WeekStrip';
import { WeightSheet } from './WeightSheet';

/** Chạm đúp trong khoảng này được coi là một lần, tránh ghi nhầm sang set sau. */
const DOUBLE_TAP_MS = 400;

interface Props {
  snapshot: Snapshot;
  now: Date;
  type: SessionType;
  onSelectType: (type: SessionType) => void;
  onOpenJournal: () => void;
  notify: Notify;
}

export function WorkoutScreen({ snapshot, now, type, onSelectType, onOpenJournal, notify }: Props) {
  const week = weekStart(now);
  const session = sessionId(week, type);
  const { slots, name, day } = PLAN[type];
  const [openId, setOpenId] = useState<string | null>(() => resumeSlot(snapshot, session));
  const [editing, setEditing] = useState<number | null>(null);
  const [override, setOverride] = useState<{ key: string; lb: number } | null>(null);
  /** null = đóng; reps có giá trị thì ghi set ngay sau khi nhập tạ. */
  const [sheet, setSheet] = useState<{ reps: number | null } | null>(null);
  const scroller = useRef<HTMLElement>(null);
  const lastTap = useRef(-Infinity);

  useEffect(() => { scroller.current?.scrollTo(0, 0); }, [openId]);

  const slot = slots.find((s) => s.id === openId);
  const done = isSessionDone(snapshot, session);
  const count = completedSets(snapshot, session);
  const total = totalSets(type);

  const open = (id: string | null) => {
    const target = slots.find((s) => s.id === id);
    setOpenId(id);
    setEditing(target && isSlotDone(snapshot, session, target) ? 0 : null);
  };

  const subtitle = done
    ? `Đã xong, tuần này ${doneThisWeek(snapshot, week)}/5 buổi`
    : count ? `${count}/${total} set`
      : day === dayIndex(now) ? `Hôm nay, ${slots.length} bài, ${total} set`
        : !Object.values(PLAN).some((p) => p.day === dayIndex(now)) ? `Hôm nay nghỉ. Đây là buổi ${DAY_NAMES[day]?.toLowerCase()}`
          : `${DAY_NAMES[day]}, ${slots.length} bài, ${total} set`;

  const renderActive = () => {
    if (!slot) return null;
    const sets = setsOf(snapshot, session, slot);
    const firstOpen = sets.findIndex((s) => !s);
    const index = editing ?? (firstOpen < 0 ? slot.sets - 1 : firstOpen);
    const logged = sets[index];
    const exerciseId = variantOf(snapshot, session, slot);
    const key = `${exerciseId}:${index}:${logged ? 'logged' : 'open'}`;
    const weight = override?.key === key ? override.lb : weightFor(snapshot, session, slot, index);
    const previous = prefillSet(snapshot, session, slot, index);

    const changeWeight = (lb: number) => {
      setOverride({ key, lb });
      if (logged) {
        notify(null);
        void updateSetWeight(db, logged.id, lb);
      } else void setDraft(db, session, exerciseId, lb);
    };

    const save = async (reps: number, weightLb: number) => {
      const at = performance.now();
      if (at - lastTap.current < DOUBLE_TAP_MS) return;
      lastTap.current = at;
      const undo = await logSet(db, { type, slotId: slot.id, exerciseId, setIndex: index, weightLb, reps }, new Date(), week);
      void navigator.storage?.persist?.();
      const id = setId(session, slot.id, index);
      const saved: SetLog = { id, sessionId: session, slotId: slot.id, exerciseId, setIndex: index, weightLb, reps, completedAt: 0 };
      const after = { ...snapshot, sets: [...snapshot.sets.filter((s) => s.id !== id), saved] };
      setEditing(null);
      setOverride(null);
      setOpenId(done ? null : isSlotDone(after, session, slot) ? nextOpenSlot(after, session, slot.id) : slot.id);
      notify(`Đã lưu ${formatKg(weightLb)} kg × ${reps}`, async () => {
        await undo();
        setEditing(null);
        setOpenId(slot.id);
      });
    };

    return {
      card: (
        <ExerciseCard
          snapshot={snapshot} session={session} slot={slot} exerciseId={exerciseId} sets={sets} index={index} weight={weight} previous={previous}
          onStep={(direction) => changeWeight(stepLb(weight, direction))}
          onAskWeight={() => setSheet({ reps: null })}
          onVariant={(id) => { setOverride(null); void setVariant(db, slot.exerciseIds[0], id); }}
          onEdit={(i) => setEditing(editing === i && firstOpen >= 0 ? null : i)}
        />
      ),
      dock: (
        <RepDock
          key={`${slot.id}:${index}`} slot={slot} index={index} logged={logged} previousReps={previous?.reps}
          onRep={(reps) => (weight === null ? setSheet({ reps }) : void save(reps, weight))}
          onDelete={() => {
            if (!logged) return;
            void deleteSet(db, logged.id).then((undo) => { setEditing(null); notify(`Đã xoá set ${index + 1}`, undo); });
          }}
        />
      ),
      sheet: sheet && (
        <WeightSheet
          initial={weight} reps={sheet.reps} onClose={() => setSheet(null)}
          onSubmit={(lb) => {
            setSheet(null);
            changeWeight(lb);
            if (sheet.reps !== null) void save(sheet.reps, lb);
          }}
        />
      ),
    };
  };
  const active = renderActive();

  return (
    <>
      <main className="scroll" ref={scroller}>
        <div className="content">
          <header className="head">
            <div><h1>{name}</h1><p>{subtitle}</p></div>
            <button className="round" onClick={onOpenJournal} aria-label="Mở nhật ký"><Icon name="book" /></button>
          </header>
          <WeekStrip snapshot={snapshot} week={week} selected={type} onSelect={onSelectType} />
          <InstallHint />
          {!recentSets(snapshot, now.getTime()) && count === 0 && shouldRemindBackup(snapshot, now.getTime()) && (
            <div className="banner"><p>Đã hơn 14 ngày chưa sao lưu. Xoá app là mất dữ liệu.</p><button onClick={onOpenJournal}>Sao lưu</button></div>
          )}
          {active && slot ? (
            <>
              <ExerciseStrip snapshot={snapshot} session={session} slots={slots} openId={slot.id} onOpen={open} />
              {active.card}
            </>
          ) : <DoneCard snapshot={snapshot} session={session} onOpen={open} />}
          {count > 0 && count < total && (
            <button
              className="text-button"
              onClick={() => {
                const ended = snapshot.sessions.some((s) => s.id === session && s.endedEarly);
                void setEndedEarly(db, session, !ended);
                notify(null);
                setEditing(null);
                setOpenId(ended ? nextOpenSlot(snapshot, session) : null);
              }}
            >
              {done ? 'Tập tiếp buổi này' : 'Kết thúc buổi sớm'}
            </button>
          )}
        </div>
      </main>
      {active?.dock}
      {active?.sheet}
    </>
  );
}
