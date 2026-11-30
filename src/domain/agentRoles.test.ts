import { describe, expect, it } from 'vitest';
import { ROLE_ACTIONS, ROLE_MATRIX, splitTasks } from './agentRoles';
import type { AgentAssignment } from './workflow-types';
import type { Task } from './types';

const task = (id: string, extra: Partial<Task> = {}) => ({ id, title: `업무 ${id}`, projectId: 'p', status: 'in_progress', createdAt: '2026-11-30T00:00:00Z', ...extra }) as unknown as Task;
const asg = (taskId: string, w: string, rev: number, s: AgentAssignment['dispatchStatus'], at = '2026-11-30T01:00:00Z') =>
  ({ id: `${taskId}-${w}-${rev}`, taskId, planRevision: rev, workItemId: w, title: `작업 ${w}`, assignee: 'claude', dispatchStatus: s, updatedAt: at }) as unknown as AgentAssignment;

describe('역할별 권한(v0.8.31)', () => {
  it('승인은 소유자만, 병합·배포는 서버만, 모든 칸은 정해진 이름', () => {
    expect(ROLE_MATRIX.filter((r) => r.can.includes('승인')).map((r) => r.who)).toEqual(['소유자']);
    expect(ROLE_MATRIX.filter((r) => r.can.includes('병합·배포')).map((r) => r.who)).toEqual(['서버(자동)']);
    for (const r of ROLE_MATRIX) for (const a of r.can) expect(ROLE_ACTIONS).toContain(a);
  });
});

describe('AI가 나눈 일(v0.8.31)', () => {
  it('최신 계획 판만, 상태별로 묶고, 끝나지 않은 업무 먼저(예시 업무도 보임, 취소는 빼고)', () => {
    const s = splitTasks(
      [task('a'), task('b'), task('c', { stage: 'cancelled' } as Partial<Task>), task('d', { sample: true } as Partial<Task>)],
      [asg('a', 'W1', 1, 'completed'), asg('a', 'W1', 2, 'started'), asg('a', 'W2', 2, 'awaiting_user_execution_approval'), asg('a', 'W3', 2, 'failed'),
        asg('b', 'W1', 1, 'completed'), asg('c', 'W1', 1, 'started'), asg('d', 'W1', 1, 'started')],
    );
    expect(s.map((x) => x.task.id)).toEqual(['a', 'd', 'b']);
    expect(s[0].revision).toBe(2);
    expect(s[0].groups.map((g) => g.group)).toEqual(['진행 중', '할 일', '막힘']);
    expect([s[0].done, s[0].total]).toEqual([0, 3]);
    expect([s[2].done, s[2].total]).toEqual([1, 1]);
  });
});
