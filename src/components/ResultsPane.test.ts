import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { sampleSnapshot } from '../data/sample';
import type { Gate } from '../domain/workflow-types';
import { ResultsPane } from './ResultsPane';

it('승인할 수 있는 결과만 내 차례로 센다', () => {
  const snap = sampleSnapshot();
  const spec = snap.workflow.specs[0];
  const task = snap.tasks.find((t) => t.id === spec.taskId)!;
  const taskId = task.id;
  const approve = (gate: Gate) => snap.workflow.approvals.push({
    id: gate, taskId, gate, approvedRevision: 1, decision: 'approved', previousRevision: null,
    workItemId: '', scope: {}, actor: 'owner', createdAt: task.createdAt,
  });
  const render = () => renderToStaticMarkup(createElement(ResultsPane, {snap, onTask: () => undefined}));
  snap.workflow.results.push({ id: 'r', taskId, revision: 1, planRevision: 1, workItemId: 'W1', source: 'manual', summary: '완료', diff: 'diff --git a/x b/x', testLog: '', remainingIssues: '', sha256: '', createdAt: task.createdAt });
  approve('A');
  expect(render()).toContain('올리기 승인 차례');
  expect(render()).toContain('내 차례 1');
  approve('B');
  expect(render()).not.toContain('내 차례');
  task.prUrl = 'https://github.com/o/r/pull/1';
  snap.workflow.prChecks.push({ id: 'c', taskId, prUrl: task.prUrl, prState: 'open', merged: false, headSha: 'abc', ciState: 'pending', checks: [], checkedAt: task.createdAt });
  expect(render()).not.toContain('내 차례');
  snap.workflow.prChecks[0].ciState = 'success';
  expect(render()).toContain('배포 승인 차례');
  expect(render()).toContain('내 차례 1');
});
