import { describe, expect, it } from 'vitest';
import { workingNow } from './workingNow';
import type { Task } from './types';
import type { AgentAssignment } from './workflow-types';

const t = (id: string, projectId: string, title = `업무 ${id}`) => ({ id, projectId, title }) as Task;
const a = (taskId: string, assignee: AgentAssignment['assignee'], dispatchStatus: string, startedAt: string | null) =>
  ({ taskId, assignee, dispatchStatus, startedAt, updatedAt: '2026-11-29T00:00:00Z' }) as unknown as AgentAssignment;

describe('일하는 중 한 줄', () => {
  it('확인된 진행만, 오래된 것 먼저, 몇 분째', () => {
    const now = Date.parse('2026-11-29T01:30:00Z');
    const lines = workingNow('p', [t('1', 'p'), t('2', 'p', '아주 긴 제목이 들어가도 줄여서 보이는지 확인하는 업무'), t('3', 'q')], [
      a('1', 'claude', 'started', '2026-11-29T01:18:00Z'),
      a('2', 'codex', 'started', '2026-11-28T23:00:00Z'),
      a('3', 'claude', 'started', '2026-11-29T01:00:00Z'),
      a('1', 'gemini', 'completed', '2026-11-29T00:00:00Z'),
      a('1', 'codex', 'starting', null),
    ], now);
    expect(lines.map((l) => l.text)).toEqual(['Codex · 아주 긴 제목이 들어가도 줄여서 보이는지 … · 2시간째', 'Codex · 업무 1 · 시작 중', 'Claude · 업무 1 · 12분째']);
  });
});

it('끝난 업무는 숨기고 오래 갱신되지 않은 배정은 구분한다', () => {
  const jobs = [t('1', 'p'), { ...t('2', 'p'), status: 'done' as const }];
  const lines = workingNow('p', jobs, jobs.map((j) => a(j.id, 'codex', 'started', null)), Date.parse('2026-12-10T00:00:00Z'));
  expect(lines.map((l) => l.text)).toEqual(['Codex · 업무 1 · 최근 소식 없음']);
});
