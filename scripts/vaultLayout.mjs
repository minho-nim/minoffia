// 옵시디언 보관함 구조(v0.8.20, 소유자 "옵시디언은 내 모든 지식저장소이자 깃허브 저장소, 구조 다시 짜자"):
// 앱·Actions는 예전처럼 '논리 경로'(프로젝트/업무/…, 채팅/…)로 노트를 만들고, 쓰기 직전에 여기서 실제 폴더로 바꾼다.
// 🤖 앱 자리(10 프로젝트/*/업무·대화·채팅, 30 자료/웹·유튜브·아이디어, 40 지식/스킬·AI·MCP, 50 기록, 90 대시보드)만 쓰고,
// ✍️ 내 자리(00 받은편지함, 20 영역, 10 프로젝트/*/메모, 40 지식의 그 밖, 99 보관)는 절대 건드리지 않는다.
// supabase/functions/notes-push/vault.ts와 같은 내용(같은지는 시험이 확인).
export const INBOX = '00 받은편지함';
export const PROJECTS = '10 프로젝트';
export const AREAS = '20 영역';
export const SOURCES = '30 자료';
export const KNOWLEDGE = '40 지식';
export const LOGS = '50 기록';
export const BOARDS = '90 대시보드';
export const ARCHIVE = '99 보관';
/** 다른 프로젝트 아래에 두는 프로젝트(소유자 "미니어리는 미니허브 하위") */
export const SUB_PROJECTS = { '미니어리 (Minially)': '미니허브 (MiniHub)/미니어리' };
/** 모든 프로젝트가 같이 쓰는 공용 노트 폴더 */
export const SHARED_DIRS = { 스킬: `${KNOWLEDGE}/스킬`, AI: `${KNOWLEDGE}/AI`, MCP: `${KNOWLEDGE}/MCP` };

/** 위키에 보내지 않는 프로젝트(v0.8.37 소유자 "아카이브에 없는 저장소는 빼"·"이런 필요없는것도 들어있는데"): 시험용·MinLab 아카이브에 없는 것 */
export const WIKI_SKIP = ['테스트Repo', 'TestRepo', '2048 Puzzle Billiards', 'MINIGLASS'];
/** 이 논리 경로(첫 칸 = 프로젝트 이름)를 보관함에 쓰지 않는가. 채팅은 '프로젝트/채팅/…'으로 온다 */
export const skipPath = (logical) => WIKI_SKIP.includes(String(logical).split('/')[0]);
const SKIP_LINK = new RegExp(`!?\\[\\[(?:${WIKI_SKIP.map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})/[^\\]]*\\]\\]`);
const SKIP_ITEM = new RegExp(` · ${SKIP_LINK.source}|${SKIP_LINK.source} · |${SKIP_LINK.source}`, 'g');
/** 링크 글자만 남긴다: [[p/a/b\\|보일 말]] → 보일 말, 없으면 마지막 이름 */
const linkText = (link) => {
  const inner = link.replace(/^!?\[\[|\]\]$/g, '');
  const bar = inner.search(/\\?\|/);
  return bar >= 0 ? inner.slice(inner.indexOf('|', bar) + 1) : inner.split('/').pop() ?? '';
};
/** 보관함에 쓰지 않는 프로젝트(WIKI_SKIP) 노트로 가는 링크를 뺀다(v0.8.46 노트 점검: 데일리·한눈에·스킬 노트에 끊긴 링크가 남았다).
 *  다른 링크가 남는 줄은 그 링크만, 목록·표 줄은 통째로 빼고, 그 밖의 글은 링크를 보통 글자로 바꿔 문장을 지킨다(v0.8.47 코드 리뷰).
 *  shortcut: 글을 다 만든 뒤 링크만 빼서 주간·데일리의 건수 숫자에는 시험용 업무가 남는다, 숫자가 헷갈린다는 말이 나오면 brainNotes에서 처음부터 빼기. */
export const dropSkippedLinks = (text) =>
  String(text).split('\n').flatMap((line) => {
    if (!SKIP_LINK.test(line)) return [line];
    const kept = line.replace(SKIP_ITEM, '');
    if (kept.includes('[[')) return [kept];
    if (/^\s*([-*+]\s|\|)/.test(line)) return [];
    return [line.replace(new RegExp(SKIP_LINK.source, 'g'), (m) => linkText(m))];
  }).join('\n');

/** 같은 프로젝트의 옛 이름 → 지금 이름(2026-12-07 소유자: 12-01 지난 기록 채우기가 '미니허브'로 돌아 폴더가 둘로 갈렸다) */
export const PROJECT_ALIASES = { '미니허브': '미니허브 (MiniHub)' };
export const canonicalProject = (name) => PROJECT_ALIASES[name] ?? name;

export const projectDir = (name) => `${PROJECTS}/${SUB_PROJECTS[canonicalProject(name)] ?? canonicalProject(name)}`;

const TOP = { 채팅: `${LOGS}/채팅`, 데일리: `${LOGS}/데일리`, 주간: `${LOGS}/주간`, 대화: `${LOGS}/대화`, 아이디어: `${SOURCES}/아이디어`, 결정: `${PROJECTS}/미노피아/결정`, 대시보드: BOARDS, 스킬: SHARED_DIRS.스킬, AI: SHARED_DIRS.AI, MCP: SHARED_DIRS.MCP, '내 메모': INBOX };
const NEW_TOPS = [INBOX, PROJECTS, AREAS, SOURCES, KNOWLEDGE, LOGS, BOARDS, ARCHIVE];

/** 논리 경로 → 실제 경로. 이미 새 구조면 그대로 */
export function vaultPath(logical) {
  const parts = String(logical).split('/');
  if (NEW_TOPS.includes(parts[0]) || parts.length === 1) return logical;
  const [head, ...rest] = parts;
  if (head === '자료') return `${SOURCES}/${/^유튜브 /.test(rest[0] ?? '') ? '유튜브' : '웹'}/${rest.join('/')}`;
  if (TOP[head]) return [TOP[head], ...rest].join('/');
  return [projectDir(head), ...rest].join('/');
}

/** 노트 안의 경로 링크([[프로젝트/업무 목록|…]])도 실제 경로로. 이름만 쓴 링크([[미노피아]])는 그대로 둔다 */
export function mapLinks(text) {
  return String(text).replace(/(!?\[\[)([^\]|#]+?)(\\?)([#|][^\]]*)?\]\]/g, (all, open, target, esc, tail = '') => {
    if (!target.includes('/')) return all;
    const ext = /\.[a-z0-9]{2,5}$/i.test(target) ? '' : '.md';
    const mapped = vaultPath(`${target}${ext}`);
    return `${open}${ext ? mapped.slice(0, -ext.length) : mapped}${esc}${tail}]]`;
  });
}
