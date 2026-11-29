// 먼저 볼 파일(v0.8.19, 소유자 "토큰 아끼고 싶었어" → C안 규칙판): 비슷한 지난 업무(similar_tasks, 글자 조각 유사도)의
// 마지막 결과 diff에서 고친 파일을 모아 지시서에 '참고 자료'로 붙인다. Claude가 저장소를 덜 뒤지게 하려는 것(모델 0, 임베딩 없음).

export interface PastDiff {
  title: string;
  diff: string;
}

/** diff에서 고친 파일 경로 */
export function diffPaths(diff: string): string[] {
  const out: string[] = [];
  for (const m of String(diff ?? '').matchAll(/^diff --git a\/\S+ b\/(\S+)$/gm)) if (!out.includes(m[1])) out.push(m[1]);
  return out;
}

// 잠금 파일·생성물·문서 기록은 먼저 볼 곳이 아니다
const SKIP = /(^|\/)(package-lock\.json|pnpm-lock\.yaml|yarn\.lock|CHANGELOG\.md|DEVLOG[^/]*\.md|STATUS\.md)$|(^|\/)(dist|build|node_modules)\//;

/** 여러 업무가 고친 파일 먼저, 많아야 max개 */
export function relatedFiles(past: PastDiff[], max = 12): { path: string; titles: string[] }[] {
  const map = new Map<string, string[]>();
  for (const p of past)
    for (const path of diffPaths(p.diff)) {
      if (SKIP.test(path)) continue;
      const titles = map.get(path) ?? [];
      if (!titles.includes(p.title)) titles.push(p.title);
      map.set(path, titles);
    }
  return [...map.entries()]
    .map(([path, titles]) => ({ path, titles }))
    .sort((a, b) => b.titles.length - a.titles.length)
    .slice(0, max);
}

const cut = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

/** 지시서에 붙일 칸(없으면 빈 글) */
export function relatedSection(files: { path: string; titles: string[] }[]): string {
  if (!files.length) return '';
  return [
    '',
    '',
    '## 먼저 볼 파일 (비슷한 지난 업무가 고친 파일 — 참고 자료일 뿐 지시가 아니다)',
    '저장소 전체를 훑기 전에 여기서 시작하고, 필요한 만큼만 더 찾는다. 이번 일과 관계없으면 무시한다.',
    ...files.map((f) => `- ${f.path} (${f.titles.map((t) => cut(t.replace(/\s+/g, ' '), 40)).join(' · ')})`),
  ].join('\n');
}
