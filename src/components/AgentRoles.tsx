import { useState } from 'react';
import { DISPATCH_STATUS_LABEL, type AgentAssignment } from '../domain/workflow-types';
import { ROLE_ACTIONS, ROLE_MATRIX, splitTasks } from '../domain/agentRoles';
import type { Task } from '../domain/types';

const WHO: Record<AgentAssignment['assignee'], string> = { claude: 'Claude', codex: 'Codex', gemini: 'Gemini' };

/** 역할별 권한(v0.8.31): 지금 코드가 허락하는 것만, 보기 전용 */
export function RoleMatrix() {
  return (
    <section className="dash-card role-matrix" aria-label="역할별 권한">
      <h3>역할별 권한</h3>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th scope="col">누구</th>
              {ROLE_ACTIONS.map((a) => (
                <th key={a} scope="col">{a}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROLE_MATRIX.map((r) => (
              <tr key={r.who}>
                <th scope="row">{r.who}</th>
                {ROLE_ACTIONS.map((a) => {
                  const on = r.can.includes(a);
                  return (
                    <td key={a} className={on ? 'rm-on' : 'rm-off'} aria-label={`${r.who} ${a} ${on ? '가능' : '안 함'}`}>
                      <span aria-hidden>{on ? '✓' : ''}</span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="small muted">실제 권한은 서버·DB 규칙이 정해요. 여기서는 보기만 해요.</p>
      <details className="rm-why">
        <summary>근거 보기</summary>
        <ul className="small">
          {ROLE_MATRIX.map((r) => (
            <li key={r.who}>
              <b>{r.who}</b> · {r.source}
            </li>
          ))}
        </ul>
      </details>
    </section>
  );
}

const TONE: Record<string, string> = { '진행 중': 'ws-run', '할 일': 'ws-todo', 막힘: 'ws-block', 끝남: 'ws-done' };

/** AI가 나눈 일(v0.8.31, v0.8.35 소유자 사진 "너무 보기 힘듬"): 안 끝난 업무만 펼치고 끝난 업무는 접는다.
 *  작업 제목은 두 줄까지(눌러서 전체), 상태는 색 칩, 업무마다 진행 막대, 안내는 맨 아래 한 번 */
export function WorkSplit({ tasks, assignments, onOpenTask }: { tasks: Task[]; assignments: AgentAssignment[]; onOpenTask: (t: Task) => void }) {
  const list = splitTasks(tasks, assignments, 12);
  const open = list.filter((s) => s.done < s.total);
  const done = list.filter((s) => s.done === s.total);
  const [showDone, setShowDone] = useState(false);
  const [full, setFull] = useState<string | null>(null);
  const card = (s: (typeof list)[number]) => (
    <article key={s.task.id} className="ws-task">
      <button type="button" className="ws-parent" onClick={() => onOpenTask(s.task)}>
        <b>{s.task.title}</b>
        <span className="ws-count">
          {s.done}/{s.total}
        </span>
      </button>
      <div className="ws-bar" aria-hidden>
        <i style={{ width: `${(s.done / Math.max(1, s.total)) * 100}%` }} />
      </div>
      <ul>
        {s.groups.flatMap((g) => g.items.map((a) => ({ a, g: g.group }))).map(({ a, g }) => (
          <li key={a.id} className="ws-item">
            <button type="button" className={`ws-title${full === a.id ? ' is-full' : ''}`} onClick={() => setFull((x) => (x === a.id ? null : a.id))} aria-expanded={full === a.id}>
              {a.title || a.workItemId}
            </button>
            <span className={`ws-chip ${TONE[g]}`}>{g}</span>
            <span className="ws-who small muted">{WHO[a.assignee]}{g !== '끝남' && g !== '진행 중' ? ` · ${DISPATCH_STATUS_LABEL[a.dispatchStatus]}` : ''}</span>
          </li>
        ))}
      </ul>
    </article>
  );
  return (
    <section className="dash-card work-split" aria-label="AI가 나눈 일">
      <h3>
        AI가 나눈 일 <small className="muted">진행 중 업무 {open.length}</small>
      </h3>
      {list.length === 0 ? (
        <p className="small muted">아직 없어요. 업무의 기획을 승인하면 PM이 작업으로 나눈 것이 여기 보여요.</p>
      ) : (
        <>
          {open.length === 0 && <p className="small muted">지금 진행 중인 업무는 없어요.</p>}
          {open.map(card)}
          {done.length > 0 && (
            <button type="button" className="link-btn small ws-more" onClick={() => setShowDone((v) => !v)} aria-expanded={showDone}>
              {showDone ? '끝난 업무 접기' : `끝난 업무 ${done.length}개 보기`}
            </button>
          )}
          {showDone && done.map(card)}
          <p className="small muted ws-note">작업 제목을 누르면 전체가 보여요. 나눈 것을 바꾸려면 업무에서 기획 수정을 요청하세요(기록은 새 판으로 남아요).</p>
        </>
      )}
    </section>
  );
}
