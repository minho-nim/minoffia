import { describe, expect, it } from 'vitest';
import { changeTotals, gateRows, skillCountsByProject, subTaskRows, usedMcp } from './statusPane';

describe('usedMcp', () => {
  it('"쓴 MCP" 줄의 이름만 읽는다', () => {
    expect(usedMcp('요약\n쓴 스킬: ui-check\n쓴 MCP: Supabase, Playwright.')).toEqual(['Supabase', 'Playwright']);
  });
  it('줄이 없거나 이상한 이름은 버린다', () => {
    expect(usedMcp('MCP는 안 씀')).toEqual([]);
    expect(usedMcp('쓴 MCP: <script>, ok')).toEqual(['ok']);
  });
});

describe('skillCountsByProject', () => {
  const results = [
    { taskId: 't1', summary: '쓴 스킬: ui-check, db-security-check' },
    { taskId: 't1', summary: '쓴 스킬: ui-check' },
    { taskId: 't2', summary: '쓴 스킬: ui-check' },
    { taskId: 'other', summary: '쓴 스킬: repo-map' },
  ];
  it('같은 업무는 한 번만, 그 프로젝트 업무만 센다', () => {
    expect(skillCountsByProject(results, new Set(['t1', 't2']))).toEqual([
      { name: 'ui-check', count: 2 },
      { name: 'db-security-check', count: 1 },
    ]);
  });
});

describe('gateRows', () => {
  const approvals = [
    { id: 'a', taskId: 't', gate: 'A', decision: 'approved', approvedRevision: 1, previousRevision: null, workItemId: '', scope: {}, actor: '', createdAt: '2026-12-11T02:02:00Z' },
  ] as Parameters<typeof gateRows>[2];
  it('승인한 것은 시각, 내 차례, 나머지는 대기', () => {
    const rows = gateRows('t', { aApproved: true, bApproved: false, cApproved: false }, approvals, 'B');
    expect(rows.map((r) => r.state)).toEqual(['done', 'turn', 'wait']);
    expect(rows[0].at).toBe('2026-12-11T02:02:00Z');
    expect(rows[1].at).toBeNull();
  });
});

describe('subTaskRows', () => {
  const plan = { plan: { work_items: [
    { id: 'A', title: '부위 고르기', dependencies: [] },
    { id: 'B', title: '기록 목록', dependencies: ['A'] },
    { id: 'C', title: '화면 확인', dependencies: ['B'] },
  ] } } as unknown as Parameters<typeof subTaskRows>[0]['plan'];
  it('완료·진행·기다림을 기록대로 보여 준다(배정만 된 건 진행 아님)', () => {
    const assignments = [
      { workItemId: 'A', dispatchStatus: 'completed' },
      { workItemId: 'B', dispatchStatus: 'started' },
      { workItemId: 'C', dispatchStatus: 'ready' },
    ] as unknown as Parameters<typeof subTaskRows>[0]['assignments'];
    expect(subTaskRows({ plan, assignments }).map((r) => [r.state, r.waitFor])).toEqual([
      ['done', []],
      ['running', []],
      ['waiting', ['B']],
    ]);
  });
});

describe('changeTotals', () => {
  it('파일 수와 줄 수를 더한다', () => {
    const diff = 'diff --git a/x b/x\n--- a/x\n+++ b/x\n+a\n+b\n-c\ndiff --git a/y b/y\n--- a/y\n+++ b/y\n+d\n';
    expect(changeTotals(diff)).toEqual({ files: 2, add: 3, del: 1 });
  });
});
