// 하위 작업 지도(v0.8.50, 시안 B 조각 4): PM이 나눈 작업과 서로 기다리는 관계, 오른쪽(휴대폰은 아래) 결과 인박스.
// 하위 작업은 지시서만 받고 대화 내용은 나누지 않는다(사실 그대로 적는다).
import { useEffect, useRef } from 'react';
import { timelineTime } from '../domain/timeline';
import { elapsedWord, type InboxRow, type SubRow } from '../domain/statusPane';
import { useNow } from './useNow';

const WORD = { done: '끝남', running: '진행 중', todo: '시작 전', stuck: '멈춤' } as const;

export function SubtaskMap({ title, stageLabel, subs, inbox, onClose }: {
  title: string;
  stageLabel: string;
  subs: SubRow[];
  inbox: InboxRow[];
  onClose: () => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const now = useNow();
  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  const word = (s: SubRow) =>
    s.state === 'waiting' ? `${s.waitFor.join('·')} 기다림` : s.state === 'stuck' && s.missing.length ? `없는 작업(${s.missing.join('·')}) 기다림` : WORD[s.state];
  const allDone = subs.length > 0 && subs.every((s) => s.state === 'done');
  return (
    <div className="smap-back" role="presentation" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <section className="smap" role="dialog" aria-modal="true" aria-labelledby="smap-title">
        <header className="smap-head">
          <div>
            <button ref={closeRef} type="button" className="smap-close" onClick={onClose}>‹ {title}</button>
            <h2 id="smap-title">하위 작업 지도{subs.length > 0 && <span className="smap-count"> {subs.filter((s) => s.state === 'done').length}/{subs.length} 끝</span>}</h2>
            <p>PM이 나눈 작업과 서로 기다리는 관계. 작업끼리는 대화 내용을 나누지 않고 결과만 받아요.</p>
          </div>
          <div className="smap-legend" aria-hidden="true"><span>━ 맡김</span><span>┅ 결과 기다림</span><span className="is-x">✕ 대화 내용 안 나눔</span></div>
        </header>
        <div className="smap-body">
          <div className="smap-flow">
            <div className="smap-parent">
              <span className="smap-faint">부모 업무 · PM</span>
              <b>{title}</b>
              <span className="smap-faint">{stageLabel} · 작업 {subs.length}개로 나눔</span>
            </div>
            <p className="smap-wall">대화 내용 안 나눔 · 지시서와 결과만 오감</p>
            {subs.length ? (
              <ol className="smap-cards">
                {subs.map((s) => (
                  <li key={s.id} className={`smap-card is-${s.state}`}>
                    <div className="smap-card-top"><b>{s.id} {s.title}</b><span>{word(s)}</span></div>
                    <span className="smap-faint">{s.agent || '담당 전'}{s.since && elapsedWord(s.since, now) ? ` · ${elapsedWord(s.since, now)}` : ''}</span>
                    {s.waitFor.length > 0 && <span className="smap-faint">┅ {s.waitFor.join('·')} 결과를 받아서 시작</span>}
                  </li>
                ))}
              </ol>
            ) : <p className="smap-faint">아직 PM 계획이 없어요. 기획 승인 뒤 PM이 작업을 나누면 여기에 그려져요.</p>}
          </div>
          <aside className="smap-inbox" aria-label="결과 인박스">
            <b>결과 인박스</b>
            <span className="smap-faint">하위 작업이 끝나면 여기로 보고해요. 앞 작업이 끝나면 기다리던 작업이 자동으로 시작돼요.</span>
            {inbox.map((r) => (
              <div key={r.id} className="smap-inrow">
                <div className="smap-card-top"><span>{r.id} {r.title}</span><span className={r.at ? 'is-ok' : 'smap-faint'}>{r.at ? `보고 ${timelineTime(r.at)}` : '보고 없음'}</span></div>
                {r.at && <span className="smap-faint">{r.line || '요약 없음'}{r.files ? ` · 파일 ${r.files}개` : ''}</span>}
              </div>
            ))}
            {subs.length > 0 && <p className="smap-end">{allDone ? '모두 끝났어요 → 결과를 확인하고 올리기 승인' : '모두 끝나면 → 올리기 승인이 내 차례로 와요.'}</p>}
          </aside>
        </div>
      </section>
    </div>
  );
}
