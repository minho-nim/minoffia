// 일하는 중 한 줄(v0.8.21 소유자 "화면도 ㄱ"(4), agent-run-inspector 착안): 프로젝트마다 지금 일하는 AI·작업·몇 분째.
// 확인된 상태만(시작이 확인된 'started'). 시작 요청만 보낸 것('starting')은 '시작 중'으로 따로 적는다.
import type { Task } from './types';
import type { AgentAssignment } from './workflow-types';

const WHO: Record<AgentAssignment['assignee'], string> = { claude: 'Claude', codex: 'Codex', gemini: 'Gemini' };

export interface WorkingLine {
  taskId: string;
  text: string;
}

export function workingNow(projectId: string, tasks: Task[], assignments: AgentAssignment[], now = Date.now()): WorkingLine[] {
  const mine = new Map(tasks.filter((t) => t.projectId === projectId && t.status !== 'done' && t.stage !== 'cancelled').map((t) => [t.id, t]));
  return assignments
    .filter((a) => mine.has(a.taskId) && (a.dispatchStatus === 'started' || a.dispatchStatus === 'starting'))
    .sort((a, b) => (a.startedAt ?? a.updatedAt).localeCompare(b.startedAt ?? b.updatedAt))
    .map((a) => {
      const since = Date.parse(a.startedAt ?? a.updatedAt);
      const min = Number.isFinite(since) ? Math.max(0, Math.floor((now - since) / 60_000)) : null;
      const title = mine.get(a.taskId)!.title;
      const lastUpdate = Date.parse(a.updatedAt);
      const stale = Number.isFinite(lastUpdate) && now - lastUpdate >= 24 * 60 * 60_000;
      const state = stale ? '최근 소식 없음' : a.dispatchStatus === 'starting' ? '시작 중' : min === null ? '일하는 중' : min < 60 ? `${min}분째` : `${Math.floor(min / 60)}시간째`;
      return { taskId: a.taskId, text: `${WHO[a.assignee] ?? a.assignee} · ${title.length > 24 ? `${title.slice(0, 23)}…` : title} · ${state}` };
    });
}
