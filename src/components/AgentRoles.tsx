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

/** AI가 나눈 일(v0.8.31): PM이 업무를 작업으로 나눈 것을 상태별로, 하위 작업은 ↳ */
export function WorkSplit({ tasks, assignments, onOpenTask }: { tasks: Task[]; assignments: AgentAssignment[]; onOpenTask: (t: Task) => void }) {
  const list = splitTasks(tasks, assignments);
  return (
    <section className="dash-card work-split" aria-label="AI가 나눈 일">
      <h3>AI가 나눈 일</h3>
      {list.length === 0 ? (
        <p className="small muted">아직 없어요. 업무의 기획을 승인하면 PM이 작업으로 나눈 것이 여기 보여요.</p>
      ) : (
        list.map((s) => (
          <article key={s.task.id} className="ws-task">
            <button type="button" className="ws-parent" onClick={() => onOpenTask(s.task)}>
              <span className="ws-kind">업무</span>
              <b>{s.task.title}</b>
              <span className="ws-count">
                {s.done}/{s.total}
              </span>
            </button>
            {s.groups.map((g) => (
              <div key={g.group} className="ws-group">
                <p className="ws-group-title">
                  {g.group} <span className="muted">{g.items.length}</span>
                </p>
                <ul>
                  {g.items.map((a) => (
                    <li key={a.id} className="ws-item">
                      <span aria-hidden className="ws-arrow">↳</span>
                      <span className="ws-title">{a.title || a.workItemId}</span>
                      <span className="small muted">
                        {WHO[a.assignee]} · {DISPATCH_STATUS_LABEL[a.dispatchStatus]}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <p className="small muted">기획 {s.revision}판. 나눈 것을 바꾸려면 업무에서 기획 수정을 요청하세요(기록은 지우지 않고 새 판으로 남아요).</p>
          </article>
        ))
      )}
    </section>
  );
}
