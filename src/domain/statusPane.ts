// 업무 오른쪽 상태 칸(v0.8.50, 소유자 "시안 A와 똑같이" 조각 3): DB 기록만으로 승인·하위 작업·스킬·커넥터·변경 사항을 계산한다.
// 확인한 기록만 보여 준다(배정 ≠ 실행, 세션 시작 ≠ 완료).
import { usedSkills } from './skills';
import { diffStats } from './fileTree';
import type { WorkflowView } from './workflow';
import type { WorkflowData } from './workflow-types';
import type { Task } from './types';

export type GateState = 'done' | 'turn' | 'wait';
export interface GateRow { gate: 'A' | 'B' | 'C'; label: string; state: GateState; at: string | null }

const GATE_LABEL = { A: '① 기획', B: '② 올리기', C: '③ 배포' } as const;

/** 승인 3개: 끝남(승인 시각) / 내 차례 / 대기 */
export function gateRows(taskId: string, view: Pick<WorkflowView, 'aApproved' | 'bApproved' | 'cApproved'>, approvals: WorkflowData['approvals'], turnGate?: 'A' | 'B' | 'C'): GateRow[] {
  const done = { A: view.aApproved, B: view.bApproved, C: view.cApproved };
  return (['A', 'B', 'C'] as const).map((gate) => {
    const last = approvals
      .filter((a) => a.taskId === taskId && a.gate === gate && a.decision === 'approved')
      .reduce<string | null>((m, a) => (!m || a.createdAt > m ? a.createdAt : m), null);
    const state: GateState = done[gate] ? 'done' : turnGate === gate ? 'turn' : 'wait';
    return { gate, label: GATE_LABEL[gate], state, at: done[gate] ? last : null };
  });
}

/** 결과 요약의 "쓴 MCP: Supabase, Playwright" 줄(기본 규칙)을 읽는다. 이름은 글자·숫자·공백·-·.만, 32자까지 */
export function usedMcp(summary: string): string[] {
  const out = new Set<string>();
  for (const m of summary.matchAll(/^쓴 MCP\s*[:：]\s*(.+)$/gim)) {
    for (const n of m[1].split(/[,，、]+/)) {
      const name = n.trim().replace(/[`'"]/g, '').replace(/\.$/, '');
      if (/^[A-Za-z0-9가-힣][A-Za-z0-9가-힣 .-]{0,31}$/.test(name)) out.add(name);
    }
  }
  return [...out];
}

/** 한 프로젝트의 업무들 결과에서 많이 쓴 스킬(같은 업무는 한 번만 셈) */
export function skillCountsByProject(results: { taskId: string; summary: string; testLog?: string }[], taskIds: Set<string>, top = 3): { name: string; count: number }[] {
  const seen = new Map<string, Set<string>>();
  for (const r of results) {
    if (!taskIds.has(r.taskId)) continue;
    for (const n of usedSkills(r.summary, r.testLog ?? '')) seen.set(n, (seen.get(n) ?? new Set()).add(r.taskId));
  }
  return [...seen]
    .map(([name, s]) => ({ name, count: s.size }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
    .slice(0, top);
}

export type SubState = 'done' | 'running' | 'waiting' | 'todo' | 'stuck';
export interface SubRow { id: string; title: string; state: SubState; waitFor: string[]; agent: string; missing: string[]; /** 진행 중이면 시작 시각(기록된 것만) */ since: string | null }

const AGENT_WORD = { claude: 'Claude', codex: 'Codex', gemini: 'Gemini' } as const;

/** 최신 계획의 하위 작업과 그 상태. 시작 확인(started)·완료(completed)만 그 상태로 보여 준다.
 *  계획에 없는 작업을 기다리면(missing) 영영 시작할 수 없으니 멈춤으로 본다 */
export function subTaskRows(view: Pick<WorkflowView, 'plan' | 'assignments'>): SubRow[] {
  const items = view.plan?.plan.work_items ?? [];
  const known = new Set(items.map((w) => w.id));
  const byItem = new Map(view.assignments.map((a) => [a.workItemId, a]));
  const finished = (id: string) => byItem.get(id)?.dispatchStatus === 'completed';
  return items.map((w) => {
    const a = byItem.get(w.id);
    const missing = (w.dependencies ?? []).filter((d) => !known.has(d));
    const waitFor = (w.dependencies ?? []).filter((d) => known.has(d) && !finished(d));
    const s = a?.dispatchStatus;
    const state: SubState =
      s === 'completed' ? 'done'
        : s === 'failed' || s === 'blocked_integration' || s === 'blocked_quota' || missing.length ? 'stuck'
          : s === 'started' ? 'running'
            : waitFor.length ? 'waiting' : 'todo';
    return { id: w.id, title: w.title, state, waitFor, missing, agent: a ? AGENT_WORD[a.assignee] : '', since: state === 'running' ? a?.startedAt ?? null : null };
  });
}

/** 결과 diff의 파일 수와 더한·뺀 줄 */
export function changeTotals(diff: string): { files: number; add: number; del: number } {
  const st = diffStats(diff);
  return { files: st.length, add: st.reduce((n, f) => n + f.add, 0), del: st.reduce((n, f) => n + f.del, 0) };
}

export interface InboxRow { id: string; title: string; at: string | null; line: string; files: number }

/** 결과 인박스: 하위 작업마다 가장 최근 결과 하나(요약 첫 줄·시각·바뀐 파일 수). 결과가 없으면 at=null */
export function inboxRows(items: { id: string; title: string }[], results: { workItemId: string; createdAt: string; summary: string; diff: string; planRevision: number | null }[], planRevision: number | null): InboxRow[] {
  return items.map((w) => {
    const last = results
      .filter((r) => r.workItemId === w.id && (planRevision === null || r.planRevision === null || r.planRevision === planRevision))
      .reduce<(typeof results)[number] | null>((m, r) => (!m || r.createdAt > m.createdAt ? r : m), null);
    const line = last ? (last.summary.split('\n').map((x) => x.replace(/^[#>*\-\s]+/, '').trim()).find(Boolean) ?? '') : '';
    return { id: w.id, title: w.title, at: last?.createdAt ?? null, line: line.slice(0, 120), files: last ? diffStats(last.diff).length : 0 };
  });
}

/** 진행 시간 한 마디(v0.8.51): "방금"·"12분째"·"3시간째"·"2일째". 시각이 없거나 미래면 빈 글 */
export function elapsedWord(from: string | null, now: number = Date.now()): string {
  if (!from) return '';
  const ms = now - new Date(from).getTime();
  if (!Number.isFinite(ms) || ms < 0) return '';
  const min = Math.floor(ms / 60000);
  if (min < 1) return '방금';
  if (min < 60) return `${min}분째`;
  const h = Math.floor(min / 60);
  return h < 24 ? `${h}시간째` : `${Math.floor(h / 24)}일째`;
}

/** 휴대폰 목록 둘째 줄(v0.8.51 시안): 담당 · 상태 · 하위 작업 진행. 기록에 있는 것만 */
export function navSubLine(task: Pick<Task, 'status'>, view: Pick<WorkflowView, 'plan' | 'assignments' | 'bApproved' | 'cApproved'>, who: string): string {
  if (task.status === 'blocked') return '막힘';
  if (task.status === 'done') return view.bApproved && !view.cApproved ? '끝남 · 배포 기다림' : '끝남';
  if (task.status === 'queued') return '대기';
  const subs = subTaskRows(view);
  const done = subs.filter((x) => x.state === 'done').length;
  if (task.status === 'in_progress') return `${who} 작업 중${subs.length ? ` · ${done}/${subs.length} 하위 작업` : ''}`;
  return `${who} · 검토`;
}
