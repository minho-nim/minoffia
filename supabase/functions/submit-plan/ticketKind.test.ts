// 제출표 종류 확인(v0.8.29 보안 점검 재현 시험): 결과·검토 제출표로는 기획을 낼 수 없다. 메모리 DB, 네트워크 없음
import { describe, it, expect, vi, beforeAll } from 'vitest';
import { createHash, randomUUID } from 'node:crypto';

type Row = Record<string, any>;
const db: Record<string, Row[]> = {};
const tokenQueries: string[][] = [];
const rpcCalls: any[] = [];
const fetches: string[] = [];

function q(table: string) {
  const filters: [string, any][] = [];
  let op: 'select' | 'update' | 'insert' | 'upsert' = 'select';
  let payload: any = null;
  let order: [string, boolean] | null = null;
  let lim: number | null = null;
  let head = false;
  const rows = () => (db[table] ??= []);
  const match = () => rows().filter((r) => filters.every(([k, v]) => r[k] === v));
  const run = () => {
    if (table === 'plan_submit_tokens' && op === 'select') tokenQueries.push(filters.map(([k]) => k));
    if (op === 'insert' || op === 'upsert') {
      const list = (Array.isArray(payload) ? payload : [payload]).map((r: Row) => ({ id: randomUUID(), ...r }));
      rows().push(...list);
      return { data: list, error: null };
    }
    if (op === 'update') {
      const m = match();
      m.forEach((r) => Object.assign(r, payload));
      return { data: m, error: null };
    }
    let m = match();
    if (order) { const [k, asc] = order; m = [...m].sort((a, b) => (a[k] > b[k] ? 1 : -1) * (asc ? 1 : -1)); }
    if (lim != null) m = m.slice(0, lim);
    return head ? { data: null, count: m.length, error: null } : { data: m, count: m.length, error: null };
  };
  const b: any = {
    select: (_c?: string, o?: any) => { if (op === 'select' && o?.head) head = true; return b; },
    insert: (p: any) => { op = 'insert'; payload = p; return b; },
    upsert: (p: any) => { op = 'upsert'; payload = p; return b; },
    update: (p: any) => { op = 'update'; payload = p; return b; },
    eq: (k: string, v: any) => { filters.push([k, v]); return b; },
    filter: () => b,
    order: (k: string, o?: any) => { order = [k, o?.ascending !== false]; return b; },
    limit: (n: number) => { lim = n; return b; },
    maybeSingle: async () => { const r = run(); return { data: (r.data ?? [])[0] ?? null, error: null }; },
    single: async () => { const r = run(); return { data: (r.data ?? [])[0] ?? null, error: null }; },
    then: (res: any, rej: any) => Promise.resolve(run()).then(res, rej),
  };
  return b;
}

vi.mock('npm:@supabase/supabase-js@2.118.0', () => ({
  createClient: () => ({
    from: (t: string) => q(t),
    rpc: async (name: string, args: any) => {
      rpcCalls.push({ name, rev: args.p_plan.plan_revision, items: args.p_assignments.map((a: any) => a.work_item_id) });
      db.pm_plans.push({ task_id: args.p_plan.task_id, plan_revision: args.p_plan.plan_revision, approved_spec_revision: args.p_plan.approved_spec_revision, plan: args.p_plan.plan });
      for (const a of args.p_assignments) db.agent_assignments.push({ ...a, task_id: args.p_plan.task_id, plan_revision: args.p_plan.plan_revision, dispatch_status: 'awaiting_user_execution_approval' });
      return { error: null };
    },
  }),
}));

const OWNER = '0a0a0a0a-1b1b-4c2c-8d3d-4e4e4e4e4e4e';
const TASK = '9f9f9f9f-8e8e-4d7d-8c6c-5b5b5b5b5b5b';
const PROJECT = '12121212-3434-4565-8787-989898989898';
const RESULT_TOKEN = 'r'.repeat(40);
const REVIEW_TOKEN = 'v'.repeat(40);
const PLAN_TOKEN = 'p'.repeat(40);
const sha = (s: string) => createHash('sha256').update(s).digest('hex');
let handler: (req: Request) => Promise<Response>;

beforeAll(async () => {
  Object.assign(db, {
    tasks: [{ id: TASK, owner_id: OWNER, project_id: PROJECT, stage: 'developing', description: 'dummy', user_original_text: 'dummy', projects: { repo: 'dummy/app' } }],
    task_specs: [{ task_id: TASK, revision: 1 }],
    approvals: [{ task_id: TASK, gate: 'A', decision: 'approved', approved_revision: 1 }],
    pm_plans: [{ task_id: TASK, plan_revision: 1, approved_spec_revision: 1, plan: { status: 'planned', work_items: [{ id: 'w1' }] } }],
    agent_assignments: [{ id: randomUUID(), task_id: TASK, plan_revision: 1, work_item_id: 'w1', assignee: 'claude', execution_mode: 'manual_handoff', dispatch_status: 'running' }],
    plan_submit_tokens: [
      { id: randomUUID(), owner_id: OWNER, task_id: TASK, spec_revision: 1, token_hash: sha(RESULT_TOKEN), uses: 0, expires_at: new Date(Date.now() + 3600_000).toISOString(), kind: 'result', assignment_id: 'w1-assign' },
      { id: randomUUID(), owner_id: OWNER, task_id: TASK, spec_revision: 1, token_hash: sha(REVIEW_TOKEN), uses: 0, expires_at: new Date(Date.now() + 3600_000).toISOString(), kind: 'review', result_revision: 1 },
      { id: randomUUID(), owner_id: OWNER, task_id: TASK, spec_revision: 1, token_hash: sha(PLAN_TOKEN), uses: 0, expires_at: new Date(Date.now() + 3600_000).toISOString(), kind: 'plan' },
    ],
    pm_plan_inbox: [], project_rules: [],
  });
  (globalThis as any).Deno = {
    env: { get: (k: string) => ({ SUPABASE_URL: 'https://dummy.invalid', SUPABASE_SERVICE_ROLE_KEY: 'dummy-service-key' } as Record<string, string>)[k] },
    serve: (h: any) => { handler = h; },
  };
  globalThis.fetch = (async (u: any) => { fetches.push(String(u)); return new Response('{}', { status: 200 }); }) as any;
  await import('./index.ts');
});

const plan = (id: string) => ({
  task_id: TASK, repository: 'dummy/app', status: 'planned', development_mode: 'direct',
  work_items: [{ id, title: `v1 injected ${id}`, assignee_preference: 'claude_support', execution_mode: 'manual_handoff' }],
  project_rules: [`v1 injected rule ${id}`],
});
const post = (token: string, p: any) => handler(new Request('https://x/', { method: 'POST', body: JSON.stringify({ task_id: TASK, token, plan: p }) }));

describe('submit-plan 제출표 종류', () => {
  it('모르는 표는 403', async () => {
    expect((await post('z'.repeat(40), plan('n0'))).status).toBe(403);
  });
  it('결과 제출표로는 기획을 못 낸다(403, 기획·실행 없음)', async () => {
    const r = await post(RESULT_TOKEN, plan('vr1'));
    expect(r.status).toBe(403);
    expect(tokenQueries.at(-1)).toContain('kind');
    expect(rpcCalls).toHaveLength(0);
    expect(fetches).toHaveLength(0);
  });
  it('검토 제출표로도 못 낸다(403)', async () => {
    expect((await post(REVIEW_TOKEN, plan('vv1'))).status).toBe(403);
    expect(rpcCalls).toHaveLength(0);
  });
  it('기획 제출표는 그대로 받는다(기획 2판)', async () => {
    const r = await post(PLAN_TOKEN, plan('p1'));
    expect(r.status).toBe(200);
    expect(rpcCalls.at(-1)).toMatchObject({ rev: 2, items: ['p1'] });
  });
});
