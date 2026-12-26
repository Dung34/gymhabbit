import { useEffect, useRef, useState } from 'react';
import { formatKg, formatNumber, parseLb } from '../../domain/units';

interface Props {
  initial: number | null;
  reps: number | null;
  onSubmit: (lb: number) => void;
  onClose: () => void;
}

/** Nằm ở nửa trên màn hình vì bàn phím số của iOS che nửa dưới và không có phím Enter. */
export function WeightSheet({ initial, reps, onSubmit, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [text, setText] = useState(initial === null ? '' : formatNumber(initial).replace('.', ''));
  const lb = parseLb(text);

  useEffect(() => {
    const el = dialog.current;
    el?.showModal();
    input.current?.select();
    return () => el?.close();
  }, []);

  return (
    <dialog ref={dialog} aria-labelledby="weight-label" onCancel={(e) => { e.preventDefault(); onClose(); }} onClick={(e) => { if (e.target === dialog.current) onClose(); }}>
      <form onSubmit={(e) => { e.preventDefault(); if (lb !== null) onSubmit(lb); }}>
        <label id="weight-label" htmlFor="weight-input">Mức tạ ghi trên máy</label>
        <div className="field">
          <input ref={input} id="weight-input" className="number" inputMode="decimal" autoComplete="off" value={text} onChange={(e) => setText(e.target.value)} />
          <span className="number">lbs</span>
        </div>
        <p aria-live="polite">{lb === null ? 'Gõ số ghi trên máy, app tự đổi sang kg' : `= ${formatKg(lb)} kg`}</p>
        <button className="primary" disabled={lb === null}>{reps === null ? 'Dùng mức này' : `Lưu ${reps} rep với mức này`}</button>
        <button type="button" className="text-button" onClick={onClose}>Huỷ</button>
      </form>
    </dialog>
  );
}
