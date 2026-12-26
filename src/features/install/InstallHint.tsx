import { useState } from 'react';

const KEY = 'install-hint-dismissed';

function shouldShow(): boolean {
  const iOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  const standalone = matchMedia('(display-mode: standalone)').matches || ('standalone' in navigator && navigator.standalone === true);
  if (!iOS || standalone) return false;
  try {
    return localStorage.getItem(KEY) !== '1';
  } catch {
    return true;
  }
}

export function InstallHint() {
  const [visible, setVisible] = useState(shouldShow);
  if (!visible) return null;
  return (
    <div className="banner">
      <p><b>Thêm vào Màn hình chính trước khi ghi buổi tập.</b> Bấm nút Chia sẻ, chọn "Thêm vào MH chính". App trên Màn hình chính lưu dữ liệu riêng, không lấy lại được số đã ghi ở đây.</p>
      <button onClick={() => { setVisible(false); try { localStorage.setItem(KEY, '1'); } catch { /* chế độ riêng tư */ } }}>Đã hiểu</button>
    </div>
  );
}
