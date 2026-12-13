import { describe, expect, it } from 'vitest';
import { EMPTY_WORKFLOW } from './workflow-types';
import { flowNow, flowShort } from './flowNow';

describe('지금 주고받는 장면(v0.7.62)', () => {
  it('웹 조사: 찾는 중이면 Tavily 칸, 쓰는 중이면 Gemini 칸', () => {
    expect(flowNow(EMPTY_WORKFLOW, { step: 'search', studio: 'studioA' })).toMatchObject({ steps: ['search', 'firecrawl', 'studioA'], active: 0 });
    expect(flowNow(EMPTY_WORKFLOW, { step: 'write', studio: 'studioB' })).toMatchObject({ steps: ['search', 'firecrawl', 'studioB'], active: 2 });
  });
  it('업무: 앞 작업 AI → 기다리는 AI, 없으면 null', () => {
    const base = { taskId: 't', planRevision: 1, executionMode: 'manual_handoff', statusSource: 'server_verified', providerExecutionId: null, providerTaskUrl: null, actualProviderStatus: '', startedAt: null, lastVerifiedAt: null, updatedAt: '' };
    const wf = {
      ...EMPTY_WORKFLOW,
      plans: [{ id: 'p', taskId: 't', planRevision: 1, plan: { work_items: [{ id: 'W1', title: '화면 만들기', dependencies: [] }, { id: 'W2', dependencies: ['W1'] }] } }],
      assignments: [{ ...base, id: '1', workItemId: 'W1', assignee: 'codex', dispatchStatus: 'started' }, { ...base, id: '2', workItemId: 'W2', assignee: 'claude', dispatchStatus: 'proposed' }],
    } as never;
    expect(flowNow(wf, null)).toMatchObject({ steps: ['codex', 'claude'], active: 0 });
    // v0.8.62: 작업 번호 대신 제목(제목이 없으면 번호)
    expect(flowNow(wf, null)?.label).toBe("'화면 만들기' 하는 중 → 다음은 'W2'");
    expect(flowNow(EMPTY_WORKFLOW, null)).toBeNull();
    // v0.8.61 업무 화면: 그 업무 것만, 다른 업무를 보고 있으면 칩 없음. 웹 조사는 업무 화면에서 안 보임
    expect(flowNow(wf, null, 't')).toMatchObject({ steps: ['codex', 'claude'] });
    expect(flowNow(wf, null, 'other')).toBeNull();
    expect(flowNow(EMPTY_WORKFLOW, { step: 'search', studio: 'studioA' }, 't')).toBeNull();
  });

  it('얼굴 버튼 옆 짧은 말(v0.8.55)', () => {
    const name = (id: string) => ({ codex: 'Codex', claude: 'Claude' } as Record<string, string>)[id] ?? id;
    expect(flowShort(['search', 'firecrawl', 'studioA'], true, name)).toBe('웹 조사 중');
    expect(flowShort(['claude', 'codex'], false, name)).toBe('Claude → Codex 넘김');
    expect(flowShort([], false, name)).toBe('');
  });
});

import { sampleSnapshot } from '../data/sample';
describe('데모 예시 데이터(v0.8.56)', () => {
  it('데모를 열면 Codex → Claude 넘기는 장면이 있다', () => {
    expect(flowNow(sampleSnapshot().workflow, null)).toMatchObject({ steps: ['codex', 'claude'], active: 0 });
  });
});
