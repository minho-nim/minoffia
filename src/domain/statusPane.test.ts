import { describe, expect, it } from 'vitest';
import { changeTotals, elapsedWord, gateRows, inboxRows, navSubLine, skillCountsByProject, subTaskRows, usedMcp } from './statusPane';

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

describe('subTaskRows 지도용', () => {
  it('A가 끝나면 B는 기다림이 아니고, 계획에 없는 작업을 기다리면 멈춤', () => {
    const plan = { plan: { work_items: [
      { id: 'A', title: 'a', dependencies: [] },
      { id: 'B', title: 'b', dependencies: ['A'] },
      { id: 'C', title: 'c', dependencies: ['Z'] },
    ] } } as unknown as Parameters<typeof subTaskRows>[0]['plan'];
    const assignments = [
      { workItemId: 'A', dispatchStatus: 'completed', assignee: 'codex' },
      { workItemId: 'B', dispatchStatus: 'ready', assignee: 'claude' },
    ] as unknown as Parameters<typeof subTaskRows>[0]['assignments'];
    const rows = subTaskRows({ plan, assignments });
    expect(rows.map((r) => [r.state, r.agent, r.missing])).toEqual([
      ['done', 'Codex', []],
      ['todo', 'Claude', []],
      ['stuck', '', ['Z']],
    ]);
  });
});

describe('inboxRows', () => {
  it('작업마다 가장 최근 결과의 첫 줄과 파일 수만', () => {
    const results = [
      { workItemId: 'A', createdAt: '2026-12-11T01:00:00Z', summary: '옛 결과', diff: '', planRevision: 1 },
      { workItemId: 'A', createdAt: '2026-12-11T02:00:00Z', summary: '## 부위 고르기 끝\n자세히', diff: 'diff --git a/x b/x\n+a\n', planRevision: 1 },
      { workItemId: 'A', createdAt: '2026-12-11T03:00:00Z', summary: '이전 계획 결과', diff: '', planRevision: 0 },
    ];
    expect(inboxRows([{ id: 'A', title: 'a' }, { id: 'B', title: 'b' }], results, 1)).toEqual([
      { id: 'A', title: 'a', at: '2026-12-11T02:00:00Z', line: '부위 고르기 끝', files: 1 },
      { id: 'B', title: 'b', at: null, line: '', files: 0 },
    ]);
  });
});

describe('elapsedWord', () => {
  const now = Date.parse('2026-12-11T10:00:00Z');
  it('분·시간·일로', () => {
    expect(elapsedWord('2026-12-11T09:59:40Z', now)).toBe('방금');
    expect(elapsedWord('2026-12-11T09:48:00Z', now)).toBe('12분째');
    expect(elapsedWord('2026-12-11T07:00:00Z', now)).toBe('3시간째');
    expect(elapsedWord('2026-12-09T09:00:00Z', now)).toBe('2일째');
  });
  it('없거나 미래·잘못된 시각은 빈 글', () => {
    expect(elapsedWord(null, now)).toBe('');
    expect(elapsedWord('2026-12-11T11:00:00Z', now)).toBe('');
    expect(elapsedWord('nope', now)).toBe('');
  });
});

describe('navSubLine', () => {
  const plan = { plan: { work_items: [{ id: 'A', title: 'a', dependencies: [] }, { id: 'B', title: 'b', dependencies: ['A'] }] } } as unknown as Parameters<typeof subTaskRows>[0]['plan'];
  const assignments = [{ workItemId: 'A', dispatchStatus: 'completed', assignee: 'codex' }] as unknown as Parameters<typeof subTaskRows>[0]['assignments'];
  const v = { plan, assignments, bApproved: false, cApproved: false };
  it('진행 중이면 담당과 하위 작업 진행', () => {
    expect(navSubLine({ status: 'in_progress' }, v, 'Codex')).toBe('Codex 작업 중 · 1/2 하위 작업');
    expect(navSubLine({ status: 'in_progress' }, { ...v, plan: null, assignments: [] }, 'Claude')).toBe('Claude 작업 중');
  });
  it('끝남은 배포 기다림까지, 막힘·대기는 한 낱말', () => {
    expect(navSubLine({ status: 'done' }, { ...v, bApproved: true }, 'x')).toBe('끝남 · 배포 기다림');
    expect(navSubLine({ status: 'done' }, { ...v, bApproved: true, cApproved: true }, 'x')).toBe('끝남');
    expect(navSubLine({ status: 'blocked' }, v, 'x')).toBe('막힘');
    expect(navSubLine({ status: 'queued' }, v, 'x')).toBe('대기');
  });
});
