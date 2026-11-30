// 역할별 권한·AI가 나눈 일(v0.8.31, 소유자 "Looper Teams 사진 1·2를 에이전트에"):
// 권한 표는 꾸민 것이 아니라 지금 코드가 실제로 허락하는 것만 적는다(바꾸려면 서버·DB 규칙을 바꿔야 함 → 여기서는 보기만).
import type { AgentAssignment, DispatchStatus } from './workflow-types';
import type { AgentId, Task } from './types';

export const ROLE_ACTIONS = ['접수', '기획서 초안', '개발 계획', '개발', '평가·검수', '웹 조사', '승인', '병합·배포'] as const;
export type RoleAction = (typeof ROLE_ACTIONS)[number];

export interface RoleRow {
  who: string;
  can: RoleAction[];
  /** 어디서 정해지나(코드·DB 근거) */
  source: string;
}

export const ROLE_MATRIX: RoleRow[] = [
  { who: '소유자', can: ['접수', '승인'], source: '기획(A)·올리기(B)·배포(C) 승인은 소유자만(DB approvals_guard)' },
  { who: '미니엉', can: ['접수'], source: '규칙으로 접수·분류(AI 호출 없음)' },
  { who: 'Claude', can: ['개발 계획', '개발', '평가·검수'], source: '기획 제출표로 계획, 결과 제출표로 개발 결과, 검토 제출표로 점수(종류별로 따로)' },
  { who: 'Codex (Linear)', can: ['개발'], source: 'Linear 이슈로 작업 브랜치 개발 → 결과 제출표' },
  { who: 'Studio A', can: ['평가·검수', '웹 조사'], source: 'Gemini 키 A: 대화·웹 조사 정리·평가 A' },
  { who: 'Studio B', can: ['기획서 초안', '평가·검수'], source: 'Gemini 키 B: 기획서 초안·화면 평가·평가 B' },
  { who: '미노', can: ['평가·검수'], source: 'CI 검수·구조도·앱 지도' },
  { who: 'Tavily · Firecrawl', can: ['웹 조사'], source: '웹 찾기·본문 읽기(돈 안 드는 한도 안)' },
  { who: '서버(자동)', can: ['병합·배포'], source: '배포 승인(C) 뒤에만 PR 병합·배포. 실행 승인(E)은 기획 승인에 포함해 자동 기록' },
];

export type SplitGroup = '진행 중' | '할 일' | '막힘' | '끝남';
const GROUP: Record<DispatchStatus, SplitGroup> = {
  proposed: '할 일', awaiting_user_execution_approval: '할 일', ready: '할 일',
  starting: '진행 중', started: '진행 중',
  blocked_integration: '막힘', blocked_quota: '막힘', failed: '막힘',
  completed: '끝남',
};

export interface SplitTask {
  task: Task;
  revision: number;
  groups: { group: SplitGroup; items: AgentAssignment[] }[];
  done: number;
  total: number;
}

/** AI(PM)가 업무를 작업으로 나눈 것: 업무마다 최신 계획 판의 작업만, 끝나지 않은 업무 먼저 최대 max개 */
export function splitTasks(tasks: Task[], assignments: AgentAssignment[], max = 5): SplitTask[] {
  const out: SplitTask[] = [];
  for (const t of tasks) {
    if (t.stage === 'cancelled') continue;
    const mine = assignments.filter((a) => a.taskId === t.id);
    if (!mine.length) continue;
    const revision = Math.max(...mine.map((a) => a.planRevision));
    const latest = mine.filter((a) => a.planRevision === revision);
    const order: SplitGroup[] = ['진행 중', '할 일', '막힘', '끝남'];
    const groups = order.map((group) => ({ group, items: latest.filter((a) => GROUP[a.dispatchStatus] === group) })).filter((g) => g.items.length);
    out.push({ task: t, revision, groups, done: latest.filter((a) => a.dispatchStatus === 'completed').length, total: latest.length });
  }
  const last = (s: SplitTask) => Math.max(...s.groups.flatMap((g) => g.items.map((a) => Date.parse(a.updatedAt) || 0)));
  return out.sort((a, b) => Number(a.done === a.total) - Number(b.done === b.total) || last(b) - last(a)).slice(0, max);
}

/** 지금 일하는 AI(v0.8.36, 소유자 시안 1): AI마다 끝나지 않은 업무 중 가장 급한 것 하나(막힘 > 진행 중 > 검토 > 대기) */
export type NowChip = '막힘' | '진행 중' | '검토' | '할 일';
const NOW: Partial<Record<Task['status'], NowChip>> = { blocked: '막힘', in_progress: '진행 중', review: '검토', queued: '할 일' };
const NOW_RANK: Record<NowChip, number> = { 막힘: 0, '진행 중': 1, 검토: 2, '할 일': 3 };
export function nowWorking(tasks: Task[], ids: AgentId[]): { working: { id: AgentId; task: Task; chip: NowChip; more: number }[]; idle: AgentId[] } {
  const working: { id: AgentId; task: Task; chip: NowChip; more: number }[] = [];
  const idle: AgentId[] = [];
  for (const id of ids) {
    const mine = tasks
      .filter((t) => t.assignee === id && t.stage !== 'cancelled' && NOW[t.status])
      .sort((a, b) => NOW_RANK[NOW[a.status]!] - NOW_RANK[NOW[b.status]!] || b.createdAt.localeCompare(a.createdAt));
    if (mine.length) working.push({ id, task: mine[0], chip: NOW[mine[0].status]!, more: mine.length - 1 });
    else idle.push(id);
  }
  working.sort((a, b) => NOW_RANK[a.chip] - NOW_RANK[b.chip]);
  return { working, idle };
}
