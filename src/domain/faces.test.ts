import { describe, expect, it } from 'vitest';
import { agentOfWho, runningAgent } from './faces';

describe('agentOfWho', () => {
  it('확실한 이름만 캐릭터로', () => {
    expect(agentOfWho('Claude')).toBe('claude');
    expect(agentOfWho('Codex')).toBe('codex');
    expect(agentOfWho('미노')).toBe('ci');
    expect(agentOfWho('Gemini A·B')).toBe('studioA');
  });
  it('나·평가·모르는 이름은 null', () => {
    expect(agentOfWho('나')).toBeNull();
    expect(agentOfWho('평가')).toBeNull();
    expect(agentOfWho('')).toBeNull();
  });
});

describe('runningAgent', () => {
  const plan = { plan: { work_items: [{ id: 'A', title: 'a', dependencies: [] }, { id: 'B', title: 'b', dependencies: [] }] } } as unknown as Parameters<typeof runningAgent>[0]['plan'];
  it('시작 확인된 하위 작업의 담당만', () => {
    const assignments = [
      { workItemId: 'A', dispatchStatus: 'completed', assignee: 'claude' },
      { workItemId: 'B', dispatchStatus: 'started', assignee: 'codex', startedAt: '2026-12-11T01:00:00Z' },
    ] as unknown as Parameters<typeof runningAgent>[0]['assignments'];
    expect(runningAgent({ plan, assignments })).toBe('codex');
  });
  it('배정만 됐으면(ready) 얼굴 없음', () => {
    const assignments = [{ workItemId: 'A', dispatchStatus: 'ready', assignee: 'codex' }] as unknown as Parameters<typeof runningAgent>[0]['assignments'];
    expect(runningAgent({ plan, assignments })).toBeNull();
  });
});
