// 결과물 칸(v0.8.6 소유자 "PC 오른쪽 탭: 사무실·대시보드·결과물"): 최근 결과를 업무마다 한 장씩, 바뀐 점 3줄과 지금 상태.
// v0.8.16: 프로젝트별로 묶고, 한 저장소에 앱이 여럿이면(미니허브 → 미니어리·미니로그·허브) 앱별로 한 번 더 나눈다.
// 이미 가진 기록만(모델 0). 누르면 그 업무 카드로.
import type { Snapshot } from '../domain/types';
import { changeLines } from '../domain/approvalSummary';
import { nowInfo } from '../domain/nowAction';
import { STAGE_LABEL } from '../domain/workflow-types';
import { deriveWorkflow, latestPrCheck, prCheckPasses, latestDeployment } from '../domain/workflow';
import { ago } from '../domain/dashboard';
import { appsOf, byApp } from '../domain/resultGroups';
import { afterDeploy } from '../domain/fileHeat';

type Result = Snapshot['workflow']['results'][number];
type Task = Snapshot['tasks'][number];
type Row = { r: Result; t: Task; turn: boolean; state: string; after: { title: string; files: string[] }[] | null };

export function ResultsPane({ snap, onTask }: { snap: Snapshot; onTask: (id: string) => void }) {
  const latest = new Map<string, Result>();
  for (const r of snap.workflow.results) {
    const cur = latest.get(r.taskId);
    if (!cur || r.revision > cur.revision) latest.set(r.taskId, r);
  }
  const rows: Row[] = [...latest.values()]
    .map((r) => ({ r, t: snap.tasks.find((x) => x.id === r.taskId) }))
    .filter((x): x is { r: Result; t: Task } => Boolean(x.t) && (!x.t!.sample || snap.tasks.every((t) => t.sample)))
    .sort((a, b) => b.r.createdAt.localeCompare(a.r.createdAt))
    .map(({ r, t }) => {
      const v = deriveWorkflow(t, snap.workflow);
      const now = nowInfo(v, { done: t.status === 'done', prUrl: t.prUrl, ciPassed: prCheckPasses(latestPrCheck(t, snap.workflow)), deploy: latestDeployment(t, snap.workflow) });
      const approval = now.primary?.action.kind;
      const turn = approval === 'approveB' || approval === 'approveC';
      let state = STAGE_LABEL[v.stage];
      if (v.stage === 'cancelled') state = '취소';
      else if (turn) state = approval === 'approveC' ? '배포 승인 차례' : '올리기 승인 차례';
      else if (v.cApproved) state = now.tone === 'failed' ? '배포 실패' : now.tone === 'working' ? '배포 중' : '완료';
      else if (v.bApproved) state = t.prUrl ? 'PR 검사 확인 중' : 'PR 준비 중';
      else if (v.waitingWork.length) state = '다른 작업 대기';
      else if (v.stage === 'github_approval_pending') state = '결과 확인 필요';
      return {
        r,
        t,
        turn,
        state,
        // 배포 뒤 7일 일지(v0.8.17, Whaatcher 'PR 일지'): 같은 파일을 곧 다시 고쳤으면 알린다
        after: v.cApproved ? afterDeploy(t, snap.workflow.deployments, snap.workflow.results, snap.tasks) : null,
      };
    });
  if (!rows.length) return <p className="muted small dash-empty">아직 받은 결과가 없어요.</p>;

  // 프로젝트별: 내 차례가 있는 프로젝트 먼저, 그다음 최근 결과 순
  const byProject = new Map<string, Row[]>();
  for (const x of rows) {
    const k = x.t.projectId ?? '';
    if (!byProject.has(k)) byProject.set(k, []);
    byProject.get(k)!.push(x);
  }
  const groups = [...byProject.entries()]
    .map(([id, items]) => ({ id, project: snap.projects.find((p) => p.id === id) ?? null, items, turns: items.filter((x) => x.turn).length }))
    .sort((a, b) => Number(b.turns > 0) - Number(a.turns > 0) || b.items[0].r.createdAt.localeCompare(a.items[0].r.createdAt));

  const card = ({ r, t, turn, state, after }: Row) => (
    <li key={r.id} className="dash-card">
      <button type="button" onClick={() => onTask(t.id)}>
        <span className="results-head">
          <b>{t.title}</b>
          <span className={`dash-pill${turn ? ' is-turn' : ''}`}>{state}</span>
        </span>
        <small className="muted">
          결과 {r.revision} · {ago(r.createdAt)}
          {t.prUrl ? ' · PR 있음' : ''}
        </small>
        {after && (
          <small className={after.length ? 'results-after is-warn' : 'results-after'} title={after.map((a) => `${a.title}: ${a.files.join(', ')}`).join('\n')}>
            {after.length ? `배포 뒤 7일: 같은 파일을 다른 업무 ${after.length}건이 다시 고침` : '배포 뒤 7일: 같은 파일 다시 고친 업무 없음'}
          </small>
        )}
        <ul className="appr-changes">
          {changeLines(r.summary).map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
      </button>
    </li>
  );

  return (
    <div className="results-groups">
      {groups.map((g, gi) => {
        const apps = appsOf(g.project?.description ?? '');
        const parts = byApp(apps, g.items, (x) => ({ title: x.t.title, diff: x.r.diff }));
        return (
          <details key={g.id || 'none'} className="results-project" open={g.turns > 0 || gi === 0}>
            <summary>
              <b>{g.project?.name ?? '프로젝트 없음'}</b>
              <small className="muted">
                결과 {g.items.length}
                {apps.length ? ` · 앱 ${apps.map((a) => a.name).join('·')}` : ''}
              </small>
              {g.turns > 0 && <span className="dash-pill is-turn">내 차례 {g.turns}</span>}
            </summary>
            {parts.map((p) =>
              p.label ? (
                <section key={p.key || 'etc'} className="results-app">
                  <h4>
                    {p.label} <small className="muted">{p.items.length}</small>
                  </h4>
                  <ul className="results-pane">{p.items.map(card)}</ul>
                </section>
              ) : (
                <ul key="all" className="results-pane">
                  {p.items.map(card)}
                </ul>
              ),
            )}
          </details>
        );
      })}
    </div>
  );
}
