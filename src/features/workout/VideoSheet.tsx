import { useEffect, useRef, useSyncExternalStore } from 'react';

interface Props {
  title: string;
  videoId: string;
  onClose: () => void;
}

function subscribe(onChange: () => void) {
  window.addEventListener('online', onChange);
  window.addEventListener('offline', onChange);
  return () => {
    window.removeEventListener('online', onChange);
    window.removeEventListener('offline', onChange);
  };
}

/** Trình phát của Google Drive. Đóng bảng là gỡ iframe nên video dừng hẳn. */
export function VideoSheet({ title, videoId, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const online = useSyncExternalStore(subscribe, () => navigator.onLine);
  const url = `https://drive.google.com/file/d/${videoId}`;

  useEffect(() => {
    const el = dialog.current;
    el?.showModal();
    return () => el?.close();
  }, []);

  return (
    <dialog ref={dialog} className="video" aria-labelledby="video-title" onCancel={(e) => { e.preventDefault(); onClose(); }} onClick={(e) => { if (e.target === dialog.current) onClose(); }}>
      <h2 id="video-title">{title}</h2>
      <div className="player">
        {online
          ? <iframe src={`${url}/preview`} title={`Video ${title}`} allow="autoplay; fullscreen" allowFullScreen />
          : <p role="status">Cần có mạng để xem video</p>}
      </div>
      <div className="video-actions">
        <a className="link" href={`${url}/view`} target="_blank" rel="noopener noreferrer">Mở bằng Google Drive</a>
        <button className="primary" onClick={onClose}>Đóng</button>
      </div>
    </dialog>
  );
}
