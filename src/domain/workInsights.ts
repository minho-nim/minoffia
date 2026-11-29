// 일하는 모습 살피기(v0.8.18, 소유자 "전부 ㄱ": Whaatcher·orca-orchestration-kit·Agent-Blackbox 아이디어):
// ① 맴돌기: 같은 업무에서 같은 파일을 3번째 고치면 방향을 정해 달라고 알린다.
// ② 동시 작업 겹침: 서로 기다리지 않는 작업끼리 같은 파일을 고쳤으면 순서로 묶자고 알린다(orca '쓰기 범위 소유권').
// ③ 복붙: 결과에 거의 같은 함수가 3개 이상 새로 생기면 '지켜야 할 것' 규칙을 제안하고, 넣은 뒤에도 또 생기면 알린다.
// 모두 결과 diff·계획 기록만 쓴다(모델 0, 외부 호출 0).
import { diffStats } from './fileTree';
import type { PmPlan, ResultPackage } from './workflow-types';

const files = (diff: string) => diffStats(diff).map((f) => f.path);

/** ① 이번 결과까지 같은 파일을 몇 번째 고치나: 3번 이상인 파일만(이번 포함) */
export function circling(result: ResultPackage, results: ResultPackage[], min = 3): { path: string; times: number }[] {
  const mine = results.filter((r) => r.taskId === result.taskId && r.revision <= result.revision);
  const count = new Map<string, number>();
  for (const r of mine) for (const p of new Set(files(r.diff))) count.set(p, (count.get(p) ?? 0) + 1);
  return files(result.diff)
    .map((path) => ({ path, times: count.get(path) ?? 1 }))
    .filter((x) => x.times >= min)
    .sort((a, b) => b.times - a.times);
}

/** 계획에서 a가 b를 (직접·간접으로) 기다리는가 */
function waitsFor(plan: PmPlan, a: string, b: string, seen = new Set<string>()): boolean {
  if (seen.has(a)) return false;
  seen.add(a);
  const deps = plan.plan.work_items.find((w) => w.id === a)?.dependencies ?? [];
  return deps.includes(b) || deps.some((d) => waitsFor(plan, d, b, seen));
}

/** ② 서로 기다리지 않는 작업 둘이 같은 파일을 고친 곳(작업마다 이 계획의 최신 결과) */
export function parallelClashes(plan: PmPlan | null, results: ResultPackage[]): { a: string; b: string; files: string[] }[] {
  if (!plan || plan.plan.work_items.length < 2) return [];
  const latest = new Map<string, ResultPackage>();
  for (const r of results) {
    if (r.taskId !== plan.taskId || r.planRevision !== plan.planRevision) continue;
    const cur = latest.get(r.workItemId);
    if (!cur || r.revision > cur.revision) latest.set(r.workItemId, r);
  }
  const ids = [...latest.keys()].sort();
  const out: { a: string; b: string; files: string[] }[] = [];
  for (let i = 0; i < ids.length; i++)
    for (let j = i + 1; j < ids.length; j++) {
      const [a, b] = [ids[i], ids[j]];
      if (waitsFor(plan, a, b) || waitsFor(plan, b, a)) continue;
      const fb = new Set(files(latest.get(b)!.diff));
      const both = files(latest.get(a)!.diff).filter((p) => fb.has(p));
      if (both.length) out.push({ a, b, files: both });
    }
  return out;
}

// ③ 복붙 찾기 ------------------------------------------------------------

const START = /^\s*(?:export\s+)?(?:default\s+)?(?:async\s+)?(?:function\s*\*?\s*([A-Za-z_$][\w$]*)|(?:const|let)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:async\s*)?(?:\([^)]*\)|[A-Za-z_$][\w$]*)\s*=>|(?:public\s+|private\s+|static\s+)*([A-Za-z_$][\w$]*)\s*\([^)]*\)\s*(?::\s*[^{]+)?\{\s*$|def\s+([A-Za-z_][\w]*)\s*\()/;
const KEYWORDS = new Set(['if', 'for', 'while', 'switch', 'catch', 'return', 'else']);

interface Block {
  name: string;
  file: string;
  tokens: Set<string>;
}

/** 새로 더한 줄에서 함수 덩어리(6줄 이상)를 뽑는다 */
export function addedBlocks(diff: string, minLines = 6): Block[] {
  const out: Block[] = [];
  let file = '';
  let cur: { name: string; lines: string[] } | null = null;
  const close = () => {
    if (cur && cur.lines.length >= minLines) out.push({ name: cur.name, file, tokens: shingles(cur.lines.join('\n')) });
    cur = null;
  };
  for (const line of diff.split('\n')) {
    const head = /^diff --git a\/\S+ b\/(\S+)$/.exec(line);
    if (head) {
      close();
      file = head[1];
      continue;
    }
    if (!line.startsWith('+') || line.startsWith('+++')) {
      // 더한 줄이 끊기면 덩어리도 끝
      if (!line.startsWith(' ')) close();
      else if (cur) cur.lines.push(line.slice(1));
      continue;
    }
    const body = line.slice(1);
    const m = START.exec(body);
    const name = m ? m[1] || m[2] || m[3] || m[4] : '';
    if (name && !KEYWORDS.has(name)) {
      close();
      cur = { name, lines: [body] };
    } else if (cur) cur.lines.push(body);
  }
  close();
  return out;
}

/** 글자·숫자 값은 지우고 토큰 3개씩 묶음(이름이 달라도 모양이 같으면 비슷하게) */
function shingles(code: string): Set<string> {
  const toks = code
    .replace(/(["'`])(?:\\.|(?!\1).)*\1/g, 'S')
    .replace(/\b\d+(\.\d+)?\b/g, 'N')
    .match(/[A-Za-z_$][\w$]*|\S/g) ?? [];
  const set = new Set<string>();
  for (let i = 0; i + 2 < toks.length; i++) set.add(`${toks[i]} ${toks[i + 1]} ${toks[i + 2]}`);
  return set;
}

const jaccard = (a: Set<string>, b: Set<string>) => {
  let both = 0;
  for (const x of a) if (b.has(x)) both++;
  return both / Math.max(1, a.size + b.size - both);
};

/** 거의 같은 새 함수 묶음(묶음마다 3개 이상, 큰 묶음 먼저) */
export function copyGroups(diff: string, threshold = 0.6, minGroup = 3): { names: string[]; similarity: number }[] {
  const blocks = addedBlocks(diff);
  const used = new Set<number>();
  const groups: { names: string[]; similarity: number }[] = [];
  for (let i = 0; i < blocks.length; i++) {
    if (used.has(i)) continue;
    const members = [i];
    let low = 1;
    for (let j = i + 1; j < blocks.length; j++) {
      if (used.has(j)) continue;
      const s = jaccard(blocks[i].tokens, blocks[j].tokens);
      if (s >= threshold) {
        members.push(j);
        low = Math.min(low, s);
      }
    }
    if (members.length >= minGroup) {
      members.forEach((m) => used.add(m));
      groups.push({ names: members.map((m) => blocks[m].name), similarity: Math.round(low * 100) });
    }
  }
  return groups.sort((a, b) => b.names.length - a.names.length);
}

/** 복붙 규칙(지켜야 할 것). 같은 표시로 시작해 넣었는지 알아본다 */
export const COPY_RULE_MARK = '[복붙 줄이기]';
export function copyRule(names: string[]): string {
  return `${COPY_RULE_MARK} 비슷한 함수를 또 복사해 만들지 않는다(예: ${names.slice(0, 4).join(', ')}). 같은 모양이 3번 이상이면 공통 함수 하나로 묶고, 새 것도 그 함수를 쓴다.`.slice(0, 300);
}
export const hasCopyRule = (rules: string[]) => rules.some((r) => r.startsWith(COPY_RULE_MARK));
