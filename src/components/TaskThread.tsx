// 업무 = 대화 한 줄기(v0.8.49, 소유자 "코덱스 느낌 시안 A" 조각 2): 업무를 고르면 처음 요청 → 한 일(접힘) → 내 차례 카드가
// 대화처럼 이어진다. 모든 버튼이 있는 업무 카드(진행 단계)는 그대로 아래에 둔다(규칙·승인 게이트는 지금과 같음).
import { Fragment, useState, type ReactNode } from 'react';
import { dayDivider, isSystemStep, threadSteps, type PlanBrief } from '../domain/threadSteps';
import { timelineTime, type TimelineEvent } from '../domain/timeline';
import type { MyTurn } from '../domain/myTurn';
import type { Task } from '../domain/types';
import { agentOfWho } from '../domain/faces';
import { characterUrl } from '../office/assets';
import { AGENT_BY_ID } from '../domain/agents';

/** 줄 앞 얼굴(v0.8.54): 이름이 확실한 캐릭터만 그림, 나는 '나', 모르는 쪽은 첫 글자 */
function Face({ who }: { who: string }) {
  const id = agentOfWho(who);
  const src = id ? characterUrl(id, 'stand') : null;
  if (src) return <span className="thread-av" aria-hidden="true"><img src={src} alt="" /></span>;
  return <span className={`thread-av${who === '나' ? ' is-me' : ''}`} aria-hidden="true">{who === '나' ? '나' : (who.trim()[0] ?? '·')}</span>;
}

const QUICK_LABEL: Record<'A' | 'B' | 'C', string> = { A: '기획 승인', B: '올리기 승인', C: '배포 승인' };

export function TaskThread({ task, projectName, stageLabel, events, turn, plan, onQuick, onJump, onBack, onOffice, onSend, jumpKey = 0, side, officeTail, children }: {
  task: Task;
  projectName: string;
  stageLabel: string;
  events: TimelineEvent[];
  turn?: MyTurn;
  /** 기획 승인 차례에 카드 안에 바로 보이는 기획서 요약(v0.8.61) */
  plan?: PlanBrief | null;
  /** 목록에서 바로 누르는 승인(지금 내 차례 목록과 같은 함수) */
  onQuick: (gate: 'A' | 'B' | 'C') => Promise<boolean>;
  /** 내 차례 칸으로 내려가기(업무 카드의 그 단계) */
  onJump?: () => void;
  onBack: () => void;
  onOffice: () => void;
  /** 이 업무에 더 할 말: 대화와 같은 길로 보낸다(보내면 대화 탭으로 넘어가 답을 본다) */
  onSend: (text: string) => void;
  /** '기획서 전체 보기'·'자세히 보기'를 누를 때마다 바뀌는 수: 아래 업무 카드를 펼친다 */
  jumpKey?: number;
  /** 오른쪽 상태 칸(넓은 화면은 기둥, 휴대폰은 '상태 보기' 시트) */
  side?: ReactNode;
  /** '사무실 보기' 옆 짧은 말(넓은 화면, v0.8.55): 지금 주고받는 일 */
  officeTail?: ReactNode;
  children: ReactNode;
}) {
  const steps = threadSteps(events);
  const [busy, setBusy] = useState(false);
  const [sideOpen, setSideOpen] = useState(false);
  const [text, setText] = useState('');
  const send = () => {
    const v = text.trim();
    if (!v) return;
    setText('');
    onSend(v);
  };
  const request = (task.userOriginalText || task.description || '').trim();
  return (
    <div className="task-split">
    <section className="thread" aria-label={`업무: ${task.title}`}>
      <header className="thread-head">
        <button type="button" className="thread-back" onClick={onBack}>‹ 모든 업무</button>
        <div className="thread-title">
          <h2>{task.title}</h2>
          {/* 담당 AI(v0.8.65 소유자 '네': v0.8.62에서 카드 머리 줄을 숨기며 같이 빠진 것) */}
          <span className="muted small">{projectName} · {(AGENT_BY_ID[task.assignee]?.name ?? task.assignee).replace(/\s*\(.*\)$/, '')} · {stageLabel}</span>
        </div>
        {officeTail}
        <button type="button" className="thread-office" aria-haspopup="dialog" onClick={onOffice}>사무실 보기</button>
        {side && <button type="button" className="thread-side-btn" aria-expanded={sideOpen} onClick={() => setSideOpen((v) => !v)}>{/* ①②③ 대신 말로(v0.8.62 소유자 UI 점검 5번) */}상태{turn?.quick ? ` · ${({ A: '기획', B: '올리기', C: '배포' } as const)[turn.quick]} 승인` : ''}</button>}
      </header>
      <ol className="thread-steps">
        {request && (
          <li className="thread-ask">
            <p>{request}</p>
          </li>
        )}
        {steps.map((s, i) => {
          // 메신저처럼(v0.8.55 소유자 "채팅에 나는 오른쪽"): 나는 오른쪽 말풍선, AI는 왼쪽 얼굴·이름, 승인·자동 기록은 가운데 알림
          const day = dayDivider(s.at, i ? steps[i - 1].at : null);
          const sys = isSystemStep(s);
          const when = timelineTime(s.at);
          return (
            <Fragment key={`${s.at}-${i}`}>
              {day && <li className="thread-day" aria-label={day}><span>{day}</span></li>}
              {sys ? (
                <li className={`thread-sys tone-${s.tone}`}>{s.who} · {s.title} · <time dateTime={s.at}>{when}</time></li>
              ) : s.kind === 'me' ? (
                <li className="thread-me">
                  <span className="sr-only">나:</span>
                  <p className="thread-bub">{s.title}</p>
                  <time className="thread-time" dateTime={s.at}>{when}</time>
                </li>
              ) : (
                <li className={`thread-step is-ai tone-${s.tone}`}>
                  <Face who={s.who} />
                  <div className="thread-step-body">
                    <span className="who">{s.who}</span>
                    {s.children.length > 1 && (
                      <details>
                        <summary>한 일 {s.children.length - 1}개 더 보기 ›</summary>
                        <ul>
                          {s.children.slice(0, -1).map((c, j) => (
                            <li key={j}>{c.text}</li>
                          ))}
                        </ul>
                      </details>
                    )}
                    <span className="thread-bub-row">
                      <p className="thread-bub last">{s.title}</p>
                      <time className="thread-time" dateTime={s.at}>{when}</time>
                    </span>
                  </div>
                </li>
              )}
            </Fragment>
          );
        })}
        {!steps.length && <li className="thread-step muted">아직 기록이 없어요. PM이 기획서를 쓰면 여기에 이어져요.</li>}
        {turn && (
          <li className={`thread-turn${turn.alert ? ' is-alert' : ''}`}>
            <b>{turn.word} · 내 차례</b>
            <p>{turn.label}</p>
            {/* v0.8.61 소유자 UI 점검 1번: 기획서를 보지 않고 승인하지 않게 승인 버튼 바로 위에 요약 */}
            {turn.quick === 'A' && plan && (
              <dl className="thread-plan" aria-label={`기획서 v${plan.revision} 요약`}>
                <dt>할 일</dt>
                <dd>{plan.goal || '(적힌 내용 없음)'}</dd>
                {plan.scope && (<><dt>바꿀 곳</dt><dd>{plan.scope}</dd></>)}
                {plan.keep && (<><dt>지킬 것</dt><dd>{plan.keep}</dd></>)}
                {plan.done.length > 0 && (
                  <>
                    <dt>완료 기준</dt>
                    <dd><ul>{plan.done.map((d, i) => <li key={i}>{d}</li>)}</ul></dd>
                  </>
                )}
              </dl>
            )}
            <div className="thread-turn-actions">
              {turn.quick && (
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={busy}
                  onClick={async () => {
                    setBusy(true);
                    try { await onQuick(turn.quick!); } finally { setBusy(false); }
                  }}
                >
                  {QUICK_LABEL[turn.quick]}
                </button>
              )}
              {onJump && <button type="button" className="btn" onClick={onJump}>{turn.quick === 'A' ? '기획서 전체 보기' : '자세히 보기'}</button>}
            </div>
          </li>
        )}
      </ol>
      <details key={jumpKey} className={`thread-card${turn?.quick ? ' has-quick' : ''}`} open={jumpKey > 0 || (!!turn && !turn.quick)}>
        <summary>진행 단계와 모든 버튼</summary>
        {children}
      </details>
      <form className="thread-compose" onSubmit={(e) => { e.preventDefault(); send(); }}>
        <label htmlFor={`ask-${task.id}`} className="sr-only">이 업무에 더 할 말</label>
        <textarea
          id={`ask-${task.id}`}
          rows={2}
          value={text}
          maxLength={4000}
          placeholder="이 업무에 더 할 말 · 보내면 대화에서 답해요"
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(); }
          }}
        />
        <span className="thread-compose-row">
          <span className="thread-compose-chip" title="나머지는 AI가 해요. 내가 누를 것은 기획 승인·올리기 승인·배포 승인 3번뿐이에요.">내가 누를 것: 기획·올리기·배포 승인</span>
          <button type="submit" className="thread-compose-send" aria-label="보내기" disabled={!text.trim()}>↑</button>
        </span>
      </form>
    </section>
    {side && (
      <div className={`thread-side${sideOpen ? ' is-open' : ''}`}>
        <button type="button" className="thread-side-close" onClick={() => setSideOpen(false)}>닫기</button>
        {side}
      </div>
    )}
    </div>
  );
}
