import { useRef, useState } from 'react';
import type { Notify } from '../../components/Toast';
import { createBackup, parseBackup, restoreBackup, type Backup } from '../../db/backup';
import { db } from '../../db/db';
import { markBackedUp } from '../../db/store';
import { localDate, shortDate } from '../../domain/calendar';
import type { Snapshot } from '../../domain/types';

/** Trả về false nếu người dùng đóng bảng chia sẻ. */
async function exportFile(snapshot: Snapshot, now: Date): Promise<boolean> {
  const file = new File([JSON.stringify(createBackup(snapshot, now))], `gymhabbit-${localDate(now)}.json`, { type: 'application/json' });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return true;
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return false;
      throw error;
    }
  }
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = file.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
  return true;
}

export function BackupPanel({ snapshot, notify }: { snapshot: Snapshot; notify: Notify }) {
  const picker = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<Backup | null>(null);
  const [error, setError] = useState<string | null>(null);
  const last = Number(snapshot.settings.lastBackupAt ?? 0);

  const onExport = async () => {
    setError(null);
    const now = new Date();
    try {
      if (!(await exportFile(snapshot, now))) return;
      await markBackedUp(db, now.getTime());
      notify('Đã xuất file sao lưu');
    } catch {
      setError('Chưa xuất được file. Hãy thử lại.');
    }
  };

  const onPick = async (file: File | undefined) => {
    if (picker.current) picker.current.value = '';
    if (!file) return;
    const result = parseBackup(await file.text());
    setPending(result.ok ? result.data : null);
    setError(result.ok ? null : `${result.error} Dữ liệu hiện tại vẫn giữ nguyên.`);
  };

  const onRestore = async () => {
    if (!pending) return;
    try {
      await restoreBackup(db, pending);
      notify('Đã khôi phục dữ liệu');
    } catch {
      setError('Khôi phục bị lỗi. Dữ liệu hiện tại vẫn giữ nguyên.');
    }
    setPending(null);
  };

  return (
    <section className="card backup">
      <h2>Sao lưu</h2>
      <p>{last ? `Lần gần nhất: ${shortDate(localDate(new Date(last)))}.` : 'Chưa sao lưu lần nào.'} Xoá app khỏi iPhone là mất dữ liệu, nên hãy lưu file vào iCloud.</p>
      {error && <p className="error" role="alert">{error}</p>}
      {pending ? (
        <div role="alertdialog" aria-label="Xác nhận khôi phục">
          <p><b>Thay {snapshot.sessions.length} buổi hiện có bằng {pending.sessions.length} buổi trong file?</b> Không hoàn tác được.</p>
          <button className="primary" onClick={() => void onRestore()}>Thay dữ liệu</button>
          <button className="secondary" onClick={() => setPending(null)}>Giữ dữ liệu hiện tại</button>
        </div>
      ) : (
        <>
          <button className="primary" disabled={!snapshot.sets.length} onClick={() => void onExport()}>Xuất file sao lưu</button>
          <button className="secondary" onClick={() => picker.current?.click()}>Khôi phục từ file</button>
        </>
      )}
      <input ref={picker} type="file" accept=".json,application/json" hidden aria-label="Chọn file sao lưu" onChange={(e) => void onPick(e.target.files?.[0])} />
    </section>
  );
}
