import { useEffect, useState } from 'react';
import { registerSW } from 'virtual:pwa-register';

let registration: ServiceWorkerRegistration | undefined;
let onReady: (() => void) | undefined;
let ready = false;

const applyUpdate = registerSW({
  onNeedRefresh() { ready = true; onReady?.(); },
  onRegisteredSW(_url, r) { registration = r; },
});

/** Bản mới chỉ tự áp dụng khi app bị ẩn và người dùng không đang tập. */
export function useAppUpdate(busy: boolean): { ready: boolean; apply: () => void } {
  const [isReady, setReady] = useState(ready);
  useEffect(() => {
    onReady = () => setReady(true);
    return () => { onReady = undefined; };
  }, []);
  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === 'visible') void registration?.update().catch(() => undefined);
      else if (isReady && !busy) void applyUpdate(true);
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [isReady, busy]);
  return { ready: isReady, apply: () => void applyUpdate(true) };
}
