import { describe, expect, it } from 'vitest';
import { afterDeploy, fileHeat, heatScore } from './fileHeat';
import type { Task } from './types';
import type { Deployment, ResultPackage } from './workflow-types';

const diff = (...files: string[]) => files.map((f) => `diff --git a/${f} b/${f}\n+x`).join('\n');
const res = (taskId: string, revision: number, at: string, ...files: string[]): ResultPackage => ({
  id: `${taskId}-${revision}`,
  taskId,
  revision,
  planRevision: 1,
  workItemId: 'w',
  source: 'manual',
  summary: '',
  diff: diff(...files),
  testLog: '',
  remainingIssues: '',
  sha256: 'x',
  createdAt: at,
});
const task = (id: string, projectId = 'p') => ({ id, title: `업무 ${id}`, projectId }) as Task;

describe('먼저 볼 파일', () => {
  it('이전 결과에서도 고친 파일과 최근 다른 업무 겹침을 센다', () => {
    const results = [
      res('a', 1, '2026-11-20T00:00:00Z', 'src/x.ts', 'src/y.ts'),
      res('a', 2, '2026-11-21T00:00:00Z', 'src/x.ts', 'src/z.ts'),
      res('b', 1, '2026-11-19T00:00:00Z', 'src/z.ts'),
      res('c', 1, '2026-11-19T00:00:00Z', 'src/z.ts'),
      // 다른 프로젝트·오래된 업무는 빼고
      res('d', 1, '2026-11-19T00:00:00Z', 'src/x.ts'),
      res('e', 1, '2026-10-01T00:00:00Z', 'src/x.ts'),
    ];
    const tasks = [task('a'), task('b'), task('c'), task('d', 'q'), task('e')];
    const h = fileHeat(results[1], results, tasks);
    expect(h.get('src/x.ts')).toEqual({ redo: 1, others: [] });
    expect(h.get('src/z.ts')).toEqual({ redo: 0, others: ['업무 b', '업무 c'] });
    expect(h.has('src/y.ts')).toBe(false);
    expect(heatScore(h.get('src/x.ts'))).toBe(2);
  });

  it('배포 뒤 7일 안에 같은 파일을 다시 고친 업무', () => {
    const dep: Deployment = { id: 'd1', taskId: 'a', repo: 'o/r', fromSha: '1', toSha: '2', ok: true, error: '', createdAt: '2026-11-20T00:00:00Z' };
    const results = [
      res('a', 1, '2026-11-19T00:00:00Z', 'src/x.ts', 'src/y.ts'),
      res('b', 1, '2026-11-22T00:00:00Z', 'src/x.ts', 'src/w.ts'),
      res('c', 1, '2026-11-30T00:00:00Z', 'src/y.ts'),
    ];
    const tasks = [task('a'), task('b'), task('c')];
    expect(afterDeploy(tasks[0], [dep], results, tasks)).toEqual([{ title: '업무 b', files: ['src/x.ts'] }]);
    expect(afterDeploy(tasks[1], [dep], results, tasks)).toBeNull();
  });
});
