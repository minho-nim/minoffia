// 먼저 볼 파일·배포 뒤 7일(v0.8.17, 소유자 "Agent-Blackbox·Whaatcher 등 검토 → 적용"):
// Whaatcher의 '검토는 뜨거운 곳부터'와 'PR 일지(병합 뒤 7일)'를 우리가 이미 가진 결과 diff로만 흉내 낸다(모델 0, 외부 호출 0).
import type { Task } from './types';
import type { Deployment, ResultPackage } from './workflow-types';
import { diffStats } from './fileTree';

export interface FileHeat {
  /** 이 업무의 이전 결과에서도 고친 횟수(1 이상이면 '다시 고침') */
  redo: number;
  /** 최근 14일 같은 프로젝트의 다른 업무 중 이 파일을 고친 업무 제목 */
  others: string[];
}

const DAY = 24 * 60 * 60 * 1000;
const paths = (diff: string) => diffStats(diff).map((f) => f.path);

/** 결과 하나의 파일마다 다시 고침·다른 업무 겹침 */
export function fileHeat(result: ResultPackage, results: ResultPackage[], tasks: Task[] = [], windowDays = 14): Map<string, FileHeat> {
  const mine = paths(result.diff);
  const out = new Map<string, FileHeat>(mine.map((p) => [p, { redo: 0, others: [] }]));
  for (const r of results) {
    if (r.taskId === result.taskId && r.revision < result.revision) for (const p of paths(r.diff)) out.get(p) && out.get(p)!.redo++;
  }
  const task = tasks.find((t) => t.id === result.taskId);
  if (task) {
    const since = Date.parse(result.createdAt) - windowDays * DAY;
    // 다른 업무는 최신 결과만 본다
    const latest = new Map<string, ResultPackage>();
    for (const r of results) {
      if (r.taskId === result.taskId || Date.parse(r.createdAt) < since) continue;
      const cur = latest.get(r.taskId);
      if (!cur || r.revision > cur.revision) latest.set(r.taskId, r);
    }
    for (const r of latest.values()) {
      const t = tasks.find((x) => x.id === r.taskId);
      if (!t || t.projectId !== task.projectId) continue;
      for (const p of paths(r.diff)) {
        const h = out.get(p);
        if (h && !h.others.includes(t.title)) h.others.push(t.title);
      }
    }
  }
  return out;
}

/** 뜨거운 정도(정렬용): 다시 고침이 더 무겁다 */
export const heatScore = (h: FileHeat | undefined) => (h ? h.redo * 2 + h.others.length : 0);

/**
 * 배포 뒤 7일 일지: 이 업무가 배포된 뒤 7일 안에, 같은 프로젝트 다른 업무가 같은 파일을 다시 고친 것.
 * 없으면 빈 목록. 배포 기록이 없으면 null(아직 모름).
 */
export function afterDeploy(task: Task, deployments: Deployment[], results: ResultPackage[], tasks: Task[], days = 7): { title: string; files: string[] }[] | null {
  const dep = deployments.filter((d) => d.taskId === task.id && d.ok).sort((a, b) => a.createdAt.localeCompare(b.createdAt))[0];
  if (!dep) return null;
  const mineLatest = results.filter((r) => r.taskId === task.id).sort((a, b) => b.revision - a.revision)[0];
  if (!mineLatest) return [];
  const mine = new Set(paths(mineLatest.diff));
  const from = Date.parse(dep.createdAt);
  const to = from + days * DAY;
  const hits = new Map<string, Set<string>>();
  for (const r of results) {
    const at = Date.parse(r.createdAt);
    if (r.taskId === task.id || at <= from || at > to) continue;
    const t = tasks.find((x) => x.id === r.taskId);
    if (!t || t.projectId !== task.projectId) continue;
    for (const p of paths(r.diff)) if (mine.has(p)) (hits.get(t.title) ?? hits.set(t.title, new Set()).get(t.title)!).add(p);
  }
  return [...hits.entries()].map(([title, files]) => ({ title, files: [...files] }));
}
