import { describe, expect, it } from 'vitest';
import { EMPTY_WORKFLOW } from '../domain/workflow-types';
import type { Snapshot } from '../domain/types';
import { advanceDemo, demoNext, demoTask, newDemoTask, sampleNext, DEMO_TAG } from './demoServer';

const snapOf = (tasks: Snapshot['tasks'], wf = {}): Snapshot => ({ projects: [], tasks, usage: [], workflow: { ...EMPTY_WORKFLOW, ...wf } } as unknown as Snapshot);

describe('체험 업무(v0.7.7)', () => {
  it('체험 업무를 만들고, 기획서가 없으면 먼저 기획서를 쓴다', () => {
    const t = newDemoTask('p1', '2026-11-13T00:00:00Z');
    expect(t.title.startsWith(DEMO_TAG)).toBe(true);
    const s = snapOf([t]);
    expect(demoTask(s)?.id).toBe(t.id);
    expect(demoNext(t, s)).toBe('spec');
  });
  it('끝난 체험 업무는 다시 잡지 않는다', () => {
    const t = { ...newDemoTask('p1'), status: 'done' as const };
    expect(demoTask(snapOf([t]))).toBeNull();
  });
});

describe('체험 넘겨주기(v0.7.58)', () => {
  it('W1이 끝날 때가 되면 W2(기다리던 작업)에게 넘긴다', () => {
    const t = newDemoTask('p1', '2026-11-13T00:00:00Z');
    const base = { taskId: t.id, planRevision: 1, executionMode: 'manual_handoff', statusSource: 'server_verified', providerExecutionId: null, providerTaskUrl: null, actualProviderStatus: '', lastVerifiedAt: null, updatedAt: '2026-11-13T00:00:00Z' };
    const spec = { id: 's', taskId: t.id, revision: 1, intent: 'change_request', createdAt: '2026-11-13T00:00:00Z' };
    const appr = { id: 'a', taskId: t.id, gate: 'A', decision: 'approved', approvedRevision: 1, createdAt: '2026-11-13T00:00:00Z' };
    const plan = { id: 'p', taskId: t.id, planRevision: 1, approvedSpecRevision: 1, plan: { status: 'planned', work_items: [] }, createdAt: '2026-11-13T00:00:00Z' };
    const wf = (w2: string) => ({ specs: [spec], approvals: [appr], plans: [plan], assignments: [{ ...base, id: '1', workItemId: 'W1', assignee: 'codex', dispatchStatus: 'started', startedAt: '2026-11-13T00:00:00Z' }, { ...base, id: '2', workItemId: 'W2', assignee: 'claude', dispatchStatus: w2, startedAt: null }] });
    const later = Date.parse('2026-11-13T00:00:11Z');
    expect(demoNext(t, snapOf([t], wf('proposed')), later)).toBe('handoff');
    expect(demoNext(t, snapOf([t], wf('proposed')), Date.parse('2026-11-13T00:00:01Z'))).toBeNull();
  });
});

describe('체험 업무 담당(v0.7.66, 키 나눠 쓰기)', () => {
  it('기획서 초안은 업무 담당 Studio B가 쓴다고 안내한다', async () => {
    const task = newDemoTask('p1', '2026-11-17T00:00:00Z');
    const snap = snapOf([task]);
    expect(demoNext(task, snap, Date.now())).toBe('spec');
    const store = new Proxy({}, { get: () => async () => undefined }) as unknown as Parameters<typeof advanceDemo>[0];
    expect(await advanceDemo(store, snap)).toContain('Studio B');
  });
});

describe('데모 예시 업무도 끝까지(v0.8.58)', () => {
  const t0 = '2026-12-12T00:00:00Z';
  const task = { id: 's-2', projectId: 'p', title: '선택지 분기 구조 설계', type: 'planning', assignee: 'claude', status: 'queued', stage: 'received', dispatch: { state: 'none' }, createdAt: t0, updatedAt: t0 } as unknown as Snapshot['tasks'][number];
  const spec = { id: 'sp', taskId: 's-2', revision: 1, intent: 'change_request', createdAt: t0 };
  const appr = { id: 'a', taskId: 's-2', gate: 'A', decision: 'approved', approvedRevision: 1, workItemId: '', createdAt: t0 };
  it('기획 승인 뒤 PM 전달에서 멈추지 않고 계획을 만든다', () => {
    expect(sampleNext(task, snapOf([task], { specs: [spec], approvals: [appr] }))).toBe('plan');
  });
  it('기획 승인 전이거나 체험 업무면 건드리지 않는다', () => {
    expect(sampleNext(task, snapOf([task], { specs: [spec] }))).toBeNull();
    const demo = newDemoTask('p', t0);
    expect(sampleNext(demo, snapOf([demo]))).toBeNull();
  });
  it('데모가 만든 계획만 결과까지 진행한다(예시 그림의 B·C 장면은 그대로)', () => {
    const plan = (base: string) => ({ id: 'p', taskId: 's-2', planRevision: 1, approvedSpecRevision: 1, targetBaseRevision: base, plan: { status: 'planned', work_items: [] }, createdAt: t0 });
    const asg = { id: '1', taskId: 's-2', planRevision: 1, workItemId: 'W1', assignee: 'claude', dispatchStatus: 'started', startedAt: t0, updatedAt: t0 };
    const later = Date.parse('2026-12-12T00:00:05Z');
    expect(sampleNext(task, snapOf([task], { specs: [spec], approvals: [appr], plans: [plan('demo000')], assignments: [asg] }), later)).toBe('result');
    expect(sampleNext(task, snapOf([task], { specs: [spec], approvals: [appr], plans: [plan('main')], assignments: [asg] }), later)).toBeNull();
  });
  it('올리기 승인 뒤 PR 검사가 없으면 PR 검사를 한다(데모 계획만)', () => {
    const plan = { id: 'p', taskId: 's-2', planRevision: 1, approvedSpecRevision: 1, targetBaseRevision: 'demo000', plan: { status: 'planned', work_items: [] }, createdAt: t0 };
    const res = { id: 'r', taskId: 's-2', revision: 1, planRevision: 1, workItemId: 'W1', createdAt: t0 };
    const b = { id: 'b', taskId: 's-2', gate: 'B', decision: 'approved', approvedRevision: 1, workItemId: '', createdAt: t0 };
    expect(sampleNext(task, snapOf([task], { specs: [spec], approvals: [appr, b], plans: [plan], results: [res] }))).toBe('pr');
    expect(sampleNext(task, snapOf([task], { specs: [spec], approvals: [appr], plans: [plan], results: [res] }))).toBeNull();
  });
  it('advanceDemo(samples)가 예시 업무의 계획을 만들어 저장한다', async () => {
    const saved: string[] = [];
    const store = new Proxy({}, { get: (_t, k) => async () => { saved.push(String(k)); } }) as unknown as Parameters<typeof advanceDemo>[0];
    const msg = await advanceDemo(store, snapOf([task], { specs: [spec], approvals: [appr] }), new Date(t0), { samples: true });
    expect(msg).toContain('선택지 분기 구조 설계');
    expect(saved).toContain('addPlan');
    expect(await advanceDemo(store, snapOf([task], { specs: [spec], approvals: [appr] }), new Date(t0))).toBeNull();
  });
  it('예시 업무 결과도 AI 셋이 채점해 점수가 붙는다(v0.8.60)', async () => {
    const reviews: { total: number | null; verdict: string; panel?: unknown[] }[] = [];
    const store = new Proxy({}, { get: (_t, k) => k === 'putDemoReview' ? async (r: (typeof reviews)[number]) => { reviews.push(r); } : async () => undefined }) as unknown as Parameters<typeof advanceDemo>[0];
    const plan = { id: 'p', taskId: 's-2', planRevision: 1, approvedSpecRevision: 1, targetBaseRevision: 'demo000', plan: { status: 'planned', work_items: [] }, createdAt: t0 };
    const asg = { id: '1', taskId: 's-2', planRevision: 1, workItemId: 'W1', assignee: 'claude', dispatchStatus: 'started', startedAt: t0, updatedAt: t0 };
    const msg = await advanceDemo(store, snapOf([task], { specs: [spec], approvals: [appr], plans: [plan], assignments: [asg] }), new Date('2026-12-12T00:00:05Z'), { samples: true });
    expect(msg).toContain('결과');
    expect(reviews).toHaveLength(1);
    expect(reviews[0].total).toBeGreaterThan(80);
    expect([reviews[0].verdict, (reviews[0] as { reasons?: string[] }).reasons]).toEqual(['pass', []]);
    expect(reviews[0].panel).toHaveLength(3);
  });
});
