// 앱 안 알림(초록=됨, 빨강=오류)을 탭 줄(대화~설정) 바로 아래에 살짝 뜨는 팝업으로(v0.7.47 소유자 "대화~설정탭 아래에 살짝 팝업, x 버튼, 노출시간은 지금과 동일").
// 노출 시간은 그대로: 초록은 4초 뒤 사라지고, 빨강은 이유를 읽도록 닫을 때까지 남는다(App의 say).
import { useLayoutEffect, useState } from 'react';
import { createPortal } from 'react-dom';

export function NoticeToast({ kind, text, onClose }: { kind: 'ok' | 'error'; text: string; onClose: () => void }) {
  const [pos, setPos] = useState<{ top: number; left: number; width: number } | null>(null);
  useLayoutEffect(() => {
    // 탭 줄의 실제 아래쪽(고정 여부·두 줄 탭·휴대폰 상단 영역과 상관없이)에 붙인다. 탭이 화면 밖이면 화면 맨 위
    const place = () => {
      // 시안 A 틀(v0.8.50)에서는 탭 줄이 숨겨진다: 휴대폰은 위 줄(.mbar) 아래, 넓은 화면은 가운데 칸 위쪽에 붙인다
      const shown = (sel: string) => {
        const b = document.querySelector(sel)?.getBoundingClientRect();
        return b && b.width > 0 ? b : null;
      };
      const r = shown('nav.tabs') ?? shown('.mbar');
      if (r) return setPos({ top: Math.max(r.bottom, 0) + 6, left: r.left + r.width / 2, width: r.width });
      const p = shown('.layout > .panel');
      if (p) setPos({ top: Math.max(p.top, 0) + 8, left: p.left + p.width / 2, width: p.width });
    };
    place();
    window.addEventListener('scroll', place, { passive: true });
    window.addEventListener('resize', place);
    return () => {
      window.removeEventListener('scroll', place);
      window.removeEventListener('resize', place);
    };
  }, [text]);
  return createPortal(
    <div
      className={`notice notice-${kind} notice-toast`}
      role={kind === 'error' ? 'alert' : 'status'}
      style={pos ? { top: pos.top, left: pos.left, width: `min(560px, ${Math.max(0, pos.width - 16)}px)` } : undefined}
    >
      <span>{text}</span>
      <button type="button" className="notice-close" onClick={onClose} aria-label="알림 닫기">
        ✕
      </button>
    </div>,
    document.body,
  );
}
