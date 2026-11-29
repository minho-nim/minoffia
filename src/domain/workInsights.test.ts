import { describe, expect, it } from 'vitest';
import { addedBlocks, circling, copyGroups, copyRule, hasCopyRule, parallelClashes } from './workInsights';
import type { PmPlan, ResultPackage } from './workflow-types';

const diffOf = (...files: string[]) => files.map((f) => `diff --git a/${f} b/${f}\n+x`).join('\n');
const res = (revision: number, workItemId: string, diff: string, taskId = 't'): ResultPackage => ({
  id: `${taskId}-${revision}`,
  taskId,
  revision,
  planRevision: 1,
  workItemId,
  source: 'manual',
  summary: '',
  diff,
  testLog: '',
  remainingIssues: '',
  sha256: 'x',
  createdAt: `2026-11-2${revision}T00:00:00Z`,
});
const plan = (items: { id: string; dependencies: string[] }[]) => ({ taskId: 't', planRevision: 1, plan: { work_items: items } }) as unknown as PmPlan;

describe('맴돌기', () => {
  it('같은 파일을 3번째 고치면 알린다', () => {
    const rs = [res(1, 'W1', diffOf('a.ts', 'b.ts')), res(2, 'W1', diffOf('a.ts')), res(3, 'W1', diffOf('a.ts', 'c.ts'))];
    expect(circling(rs[2], rs)).toEqual([{ path: 'a.ts', times: 3 }]);
    expect(circling(rs[1], rs)).toEqual([]);
  });
});

describe('동시 작업 겹침', () => {
  it('서로 기다리지 않는 작업이 같은 파일을 고치면 알리고, 순서가 있으면 넘어간다', () => {
    const rs = [res(1, 'W1', diffOf('a.ts', 'b.ts')), res(2, 'W2', diffOf('b.ts')), res(3, 'W3', diffOf('a.ts'))];
    const p = plan([
      { id: 'W1', dependencies: [] },
      { id: 'W2', dependencies: [] },
      { id: 'W3', dependencies: ['W2', 'W1'] },
    ]);
    expect(parallelClashes(p, rs)).toEqual([{ a: 'W1', b: 'W2', files: ['b.ts'] }]);
    expect(parallelClashes(plan([{ id: 'W1', dependencies: [] }]), rs)).toEqual([]);
  });
});

describe('복붙 찾기', () => {
  const fn = (name: string, url: string) =>
    [
      `+export async function ${name}(params) {`,
      '+  try {',
      `+    const response = await http.post('${url}', { concept: params.concept }, { timeout: 60000 });`,
      '+    if (response.data.usage) saveUsage(response.data.usage);',
      '+    return response.data;',
      '+  } catch (error) {',
      '+    console.error(error);',
      '+    throw error;',
      '+  }',
      '+}',
    ].join('\n');
  const diff = `diff --git a/svc.ts b/svc.ts\n${fn('generateCode', '/code')}\n${fn('polishContent', '/polish')}\n${fn('suggestToc', '/toc')}\n+export function other() {\n+  let x = 1;\n+  for (const y of list) x += y;\n+  doSomething(x, 'different');\n+  more();\n+  return x * 2;\n+}`;

  it('새로 더한 함수 덩어리를 뽑는다', () => {
    expect(addedBlocks(diff).map((b) => b.name)).toEqual(['generateCode', 'polishContent', 'suggestToc', 'other']);
  });

  it('거의 같은 함수 3개를 한 묶음으로 찾는다', () => {
    const g = copyGroups(diff);
    expect(g).toHaveLength(1);
    expect(g[0].names).toEqual(['generateCode', 'polishContent', 'suggestToc']);
    expect(copyGroups(diff, 0.6, 4)).toEqual([]);
  });

  it('규칙 글과 이미 넣었는지', () => {
    const r = copyRule(['a', 'b', 'c']);
    expect(r).toContain('a, b, c');
    expect(hasCopyRule([r])).toBe(true);
    expect(hasCopyRule(['다른 규칙'])).toBe(false);
  });
});
