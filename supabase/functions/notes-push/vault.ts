// 옵시디언 보관함 구조(v0.8.20). scripts/vaultLayout.mjs와 같은 내용(같은지는 시험이 확인).
// 앱이 보낸 '논리 경로'를 실제 폴더로 바꾸고, 노트 안의 경로 링크도 함께 바꾼다.
export const INBOX = '00 받은편지함';
export const PROJECTS = '10 프로젝트';
export const AREAS = '20 영역';
export const SOURCES = '30 자료';
export const KNOWLEDGE = '40 지식';
export const LOGS = '50 기록';
export const BOARDS = '90 대시보드';
export const ARCHIVE = '99 보관';
export const SUB_PROJECTS: Record<string, string> = { '미니어리 (Minially)': '미니허브 (MiniHub)/미니어리' };
export const SHARED_DIRS = { 스킬: `${KNOWLEDGE}/스킬`, AI: `${KNOWLEDGE}/AI`, MCP: `${KNOWLEDGE}/MCP` };

/** 위키에 보내지 않는 프로젝트(v0.8.37 소유자 "아카이브에 없는 저장소는 빼"·"이런 필요없는것도 들어있는데"): 시험용·MinLab 아카이브에 없는 것 */
export const WIKI_SKIP: readonly string[] = ['테스트Repo', 'TestRepo', '2048 Puzzle Billiards', 'MINIGLASS'];
/** 이 논리 경로(첫 칸 = 프로젝트 이름)를 보관함에 쓰지 않는가. 채팅은 '프로젝트/채팅/…'으로 온다 */
export const skipPath = (logical: string): boolean => WIKI_SKIP.includes(String(logical).split('/')[0]);
const SKIP_LINK = new RegExp(`!?\\[\\[(?:${WIKI_SKIP.map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})/[^\\]]*\\]\\]`);
const SKIP_ITEM = new RegExp(` · ${SKIP_LINK.source}|${SKIP_LINK.source} · |${SKIP_LINK.source}`, 'g');
/** 링크 글자만 남긴다: [[p/a/b\\|보일 말]] → 보일 말, 없으면 마지막 이름 */
const linkText = (link: string): string => {
  const inner = link.replace(/^!?\[\[|\]\]$/g, '');
  const bar = inner.search(/\\?\|/);
  return bar >= 0 ? inner.slice(inner.indexOf('|', bar) + 1) : inner.split('/').pop() ?? '';
};
/** 보관함에 쓰지 않는 프로젝트(WIKI_SKIP) 노트로 가는 링크를 뺀다(v0.8.46 노트 점검: 데일리·한눈에·스킬 노트에 끊긴 링크가 남았다).
 *  다른 링크가 남는 줄은 그 링크만, 목록·표 줄은 통째로 빼고, 그 밖의 글은 링크를 보통 글자로 바꿔 문장을 지킨다(v0.8.47 코드 리뷰).
 *  shortcut: 글을 다 만든 뒤 링크만 빼서 주간·데일리의 건수 숫자에는 시험용 업무가 남는다, 숫자가 헷갈린다는 말이 나오면 brainNotes에서 처음부터 빼기. */
export const dropSkippedLinks = (text: string): string =>
  String(text).split('\n').flatMap((line) => {
    if (!SKIP_LINK.test(line)) return [line];
    const kept = line.replace(SKIP_ITEM, '');
    if (kept.includes('[[')) return [kept];
    if (/^\s*([-*+]\s|\|)/.test(line)) return [];
    return [line.replace(new RegExp(SKIP_LINK.source, 'g'), (m) => linkText(m))];
  }).join('\n');

/** 같은 프로젝트의 옛 이름 → 지금 이름(2026-12-07 소유자: 12-01 지난 기록 채우기가 '미니허브'로 돌아 폴더가 둘로 갈렸다) */
export const PROJECT_ALIASES: Record<string, string> = { '미니허브': '미니허브 (MiniHub)' };
export const canonicalProject = (name: string): string => PROJECT_ALIASES[name] ?? name;

export const projectDir = (name: string) => `${PROJECTS}/${SUB_PROJECTS[canonicalProject(name)] ?? canonicalProject(name)}`;

const TOP: Record<string, string> = { 채팅: `${LOGS}/채팅`, 데일리: `${LOGS}/데일리`, 주간: `${LOGS}/주간`, 대화: `${LOGS}/대화`, 아이디어: `${SOURCES}/아이디어`, 결정: `${PROJECTS}/미노피아/결정`, 대시보드: BOARDS, 스킬: SHARED_DIRS.스킬, AI: SHARED_DIRS.AI, MCP: SHARED_DIRS.MCP, '내 메모': INBOX };
const NEW_TOPS = [INBOX, PROJECTS, AREAS, SOURCES, KNOWLEDGE, LOGS, BOARDS, ARCHIVE];

export function vaultPath(logical: string): string {
  const parts = String(logical).split('/');
  if (NEW_TOPS.includes(parts[0]) || parts.length === 1) return logical;
  const [head, ...rest] = parts;
  if (head === '자료') return `${SOURCES}/${/^유튜브 /.test(rest[0] ?? '') ? '유튜브' : '웹'}/${rest.join('/')}`;
  if (TOP[head]) return [TOP[head], ...rest].join('/');
  return [projectDir(head), ...rest].join('/');
}

export function mapLinks(text: string): string {
  return String(text).replace(/(!?\[\[)([^\]|#]+?)(\\?)([#|][^\]]*)?\]\]/g, (all: string, open: string, target: string, esc: string, tail = '') => {
    if (!target.includes('/')) return all;
    const ext = /\.[a-z0-9]{2,5}$/i.test(target) ? '' : '.md';
    const mapped = vaultPath(`${target}${ext}`);
    return `${open}${ext ? mapped.slice(0, -ext.length) : mapped}${esc}${tail}]]`;
  });
}
