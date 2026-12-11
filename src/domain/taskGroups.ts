// 왼쪽 업무 목록 묶기(v0.8.48, 소유자 "코덱스 느낌 시안 A"): 내 차례를 맨 위에, 나머지는 프로젝트별로.
// 끝난 업무는 프로젝트마다 최근 3개만 보여 주고 나머지는 개수만 돌려준다(목록이 길어지지 않게).
import type { MyTurn } from './myTurn';
import type { Project, Task } from './types';

export const DONE_SHOWN = 3;

export interface ProjectGroup {
  project: Project;
  tasks: Task[];
  /** 접어 둔 끝난 업무 수 */
  hiddenDone: number;
}

export function groupTasks(tasks: Task[], turns: MyTurn[], projects: Project[]): { turn: Task[]; byProject: ProjectGroup[] } {
  const turnIds = new Set(turns.map((t) => t.taskId));
  const byId = new Map(tasks.map((t) => [t.id, t]));
  const turn = turns.map((t) => byId.get(t.taskId)).filter((t): t is Task => !!t);
  const rest = tasks.filter((t) => !turnIds.has(t.id));
  const known = new Set(projects.map((p) => p.id));
  // 프로젝트가 지워졌어도 업무는 보여 준다(이름은 id로)
  const orphans = [...new Set(rest.filter((t) => !known.has(t.projectId)).map((t) => t.projectId))].map(
    (id) => ({ id, name: id }) as Project,
  );
  const byProject: ProjectGroup[] = [];
  for (const project of [...projects, ...orphans]) {
    const mine = rest.filter((t) => t.projectId === project.id);
    if (!mine.length) continue;
    const live = mine.filter((t) => t.status !== 'done').sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    const done = mine.filter((t) => t.status === 'done').sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    byProject.push({ project, tasks: [...live, ...done.slice(0, DONE_SHOWN)], hiddenDone: Math.max(0, done.length - DONE_SHOWN) });
  }
  return { turn, byProject };
}
