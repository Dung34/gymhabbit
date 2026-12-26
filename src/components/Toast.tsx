import { useEffect } from 'react';
import type { Undo } from '../db/store';

export interface Notice { id: number; text: string; undo?: Undo }
export type Notify = (text: string | null, undo?: Undo) => void;

export function Toast({ notice, onClose }: { notice: Notice | null; onClose: () => void }) {
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(onClose, 6000);
    return () => clearTimeout(timer);
  }, [notice, onClose]);
  return (
    <div className="toast" role="status">
      {notice && (
        <div>
          {notice.text}
          {notice.undo && <button onClick={() => { void notice.undo?.(); onClose(); }}>Hoàn tác</button>}
        </div>
      )}
    </div>
  );
}
