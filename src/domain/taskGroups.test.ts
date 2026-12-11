import { describe, expect, it } from 'vitest';
import { groupTasks } from './taskGroups';
import type { MyTurn } from './myTurn';
import type { Project, Task } from './types';

const proj = (id: string) => ({ id, name: `프로젝트 ${id}` }) as unknown as Project;
const task = (id: string, projectId: string, status: Task['status'] = 'in_progress', updatedAt = '2026-12-01T00:00:00Z') =>
  ({ id, projectId, title: `업무 ${id}`, status, updatedAt, createdAt: updatedAt }) as unknown as Task;
const turn = (taskId: string) => ({ taskId, title: '', word: '기획', label: '', at: '2026-12-01T00:00:00Z' }) as MyTurn;

describe('groupTasks', () => {
  it('내 차례 업무는 맨 위에만 나오고 프로젝트 묶음에서는 빠진다', () => {
    const g = groupTasks([task('a', 'p1'), task('b', 'p1')], [turn('a')], [proj('p1')]);
    expect(g.turn.map((t) => t.id)).toEqual(['a']);
    expect(g.byProject[0].tasks.map((t) => t.id)).toEqual(['b']);
  });

  it('프로젝트 순서를 지키고 업무가 없는 프로젝트는 뺀다', () => {
    const g = groupTasks([task('a', 'p2'), task('b', 'p1')], [], [proj('p1'), proj('p3'), proj('p2')]);
    expect(g.byProject.map((x) => x.project.id)).toEqual(['p1', 'p2']);
  });

  it('끝난 업무는 프로젝트마다 최근 3개만 보여 주고 나머지 개수를 돌려준다', () => {
    const done = ['1', '2', '3', '4', '5'].map((n) => task(`d${n}`, 'p1', 'done', `2026-12-0${n}T00:00:00Z`));
    const g = groupTasks([task('live', 'p1'), ...done], [], [proj('p1')]);
    expect(g.byProject[0].tasks.map((t) => t.id)).toEqual(['live', 'd5', 'd4', 'd3']);
    expect(g.byProject[0].hiddenDone).toBe(2);
  });

  it('프로젝트가 지워진 업무도 잃어버리지 않는다', () => {
    const g = groupTasks([task('x', 'gone')], [], [proj('p1')]);
    expect(g.byProject.map((x) => x.project.id)).toEqual(['gone']);
    expect(g.byProject[0].tasks.map((t) => t.id)).toEqual(['x']);
  });
});
