// 앱 점검(floorplan 1단계, v0.5.53): 검사기가 영어로 낸 결과를 종류별로 쉬운 한국어로 바꾼다(규칙, 모델 호출 없음).
import { SKILL_CATEGORIES } from './skills';

export type HealthIssue = { kind: string; severity: 'high' | 'medium' | 'low' | string; title: string; detail: string; items: string[] };
/** 쉬운 앱 지도(v0.5.94): 점검 때 AI(또는 규칙)가 화면·기능별로 쉬운 말로 정리 */
export type AppMapPart = { name: string; kind: string; what: string; folder: string; files: string[] };
/** by: ai = AI 설명, rule = 폴더로만, skill = 스킬 모음 저장소(분류 = 스킬 분류, v0.6.70) */
export type AppMap = { summary: string; parts: AppMapPart[]; by: 'ai' | 'rule' | 'skill' };
/** tree(v0.6.78): 점검 때 함께 저장한 저장소 파일 목록(구조도를 열 때 GitHub를 다시 읽지 않게) */
export type HealthReport = { checkedAt: string; head: string; files: number | null; summary: { high: number; medium: number; low: number }; issues: HealthIssue[]; appMap?: AppMap | null; tree?: string[] };

/** 앱 지도 묶는 순서(사장님이 먼저 볼 것부터) */
export const APP_MAP_KINDS = ['화면', '기능', '서버', '데이터', '설정'] as const;

/** 이 지도의 칸 순서: 스킬 모음 저장소면 스킬 분류(스킬 탭과 같은 분류) */
export const appMapKinds = (m: Pick<AppMap, 'by'>): readonly string[] => (m.by === 'skill' ? SKILL_CATEGORIES : APP_MAP_KINDS);

export function parseAppMap(raw: unknown): AppMap | null {
  const m = raw as Partial<AppMap> | null;
  if (!m || typeof m !== 'object' || !Array.isArray(m.parts)) return null;
  const by: AppMap['by'] = m.by === 'ai' || m.by === 'skill' ? m.by : 'rule';
  const kinds = appMapKinds({ by });
  const other = by === 'skill' ? '기타' : '기능';
  const s = (v: unknown, n: number) => String(v ?? '').slice(0, n);
  const parts = m.parts
    .filter((p): p is AppMapPart => !!p && typeof p === 'object' && typeof (p as AppMapPart).name === 'string')
    .map((p) => ({ name: s(p.name, 40), kind: kinds.includes(p.kind) ? p.kind : other, what: s(p.what, 160), folder: s(p.folder, 200), files: (Array.isArray(p.files) ? p.files : []).map((f) => s(f, 200)).slice(0, 8) }))
    .slice(0, by === 'skill' ? 40 : 24);
  return parts.length ? { summary: s(m.summary, 300), parts, by } : null;
}

const KO: Record<string, [string, string]> = {
  secret: ['코드에 비밀 열쇠가 적혀 있어요', '열쇠가 GitHub에 남아 있어 누구든 볼 수 있어요. 열쇠를 새로 바꾸고 서버 비밀값으로 옮겨야 해요.'],
  'public-env-secret': ['화면 코드에 숨겨야 할 열쇠가 있어요', '브라우저로 가는 설정(VITE_ 등)에 비밀 열쇠가 있어요. 방문자 누구나 볼 수 있어요.'],
  'env-file': ['.env 파일이 저장소에 올라가 있어요', '비밀값을 담는 파일이라 저장소에서 빼고 열쇠를 바꾸는 게 안전해요.'],
  'unprotected-endpoint': ['아무나 부를 수 있는 서버 주소가 있어요', '로그인 확인 없이 쓰기·지우기가 되는 주소예요. 일부러 연 것이 아니면 확인이 필요해요.'],
  'database-rules': ['DB 보안 규칙이 느슨해요', '로그인 안 한 사람도 읽거나 쓸 수 있는 표가 있을 수 있어요.'],
  cors: ['아무 사이트에서나 서버를 부를 수 있어요(CORS)', '다른 사이트가 로그인한 사용자 대신 요청을 보낼 수 있어요. 허용 주소를 정해 두는 게 좋아요.'],
  'stripe-webhook': ['결제 알림의 서명 확인이 없어요', '가짜 결제 완료 알림을 받아들일 수 있어요.'],
  'hardcoded-url': ['주소가 코드에 박혀 있어요', '서버 주소가 바뀌면 코드를 고쳐야 해요. 설정값으로 빼면 편해요.'],
  'large-file': ['너무 큰 파일이 있어요', '1,000줄이 넘는 파일은 AI가 고칠 때 다른 곳을 망가뜨리기 쉬워요. 하는 일별로 나누면 안전해요.'],
  'unused-file': ['안 쓰는 파일이 있어요', '어디에서도 불러 쓰지 않는 파일이에요. 정말 안 쓰면 지워도 돼요.'],
};

export const SEVERITY_KO: Record<string, string> = { high: '중요', medium: '고칠 만함', low: '사소' };

export function koIssue(i: HealthIssue): { title: string; detail: string; severity: string } {
  const [title, detail] = KO[i.kind] ?? [i.title, i.detail];
  return { title, detail, severity: SEVERITY_KO[i.severity] ?? '참고' };
}

/** 받은 JSON이 점검 결과 모양인지 확인(이상하면 null) */
export function parseHealth(raw: unknown): HealthReport | null {
  const r = raw as Partial<HealthReport> | null;
  if (!r || typeof r !== 'object' || typeof r.checkedAt !== 'string' || !r.summary || !Array.isArray(r.issues)) return null;
  const n = (v: unknown) => (typeof v === 'number' && v >= 0 ? v : 0);
  return {
    checkedAt: r.checkedAt,
    head: typeof r.head === 'string' ? r.head : '',
    files: typeof r.files === 'number' ? r.files : null,
    summary: { high: n(r.summary.high), medium: n(r.summary.medium), low: n(r.summary.low) },
    issues: r.issues
      .filter((i): i is HealthIssue => !!i && typeof i === 'object' && typeof (i as HealthIssue).kind === 'string')
      .map((i) => ({ kind: i.kind, severity: String(i.severity), title: String(i.title ?? ''), detail: String(i.detail ?? ''), items: (Array.isArray(i.items) ? i.items : []).map(String).slice(0, 20) })),
    appMap: parseAppMap((r as { appMap?: unknown }).appMap),
    ...(Array.isArray((r as { tree?: unknown }).tree) ? { tree: ((r as { tree: unknown[] }).tree).filter((x): x is string => typeof x === 'string').slice(0, 3000) } : {}),
  };
}

/** 점검 결과 → 대화창에 넣을 고치기 요청(v0.6.95 소유자 "점검 경고를 고치는 버튼, 누르면 대화 탭에 자동으로 써지게"). AI 호출 없음 */
export function fixRequest(issues: HealthIssue[]): string {
  if (!issues.length) return '';
  const line = (i: HealthIssue) => {
    const k = koIssue(i);
    const where = i.items.length ? ` (대상: ${i.items.slice(0, 10).join(', ')}${i.items.length > 10 ? ` 외 ${i.items.length - 10}개` : ''})` : '';
    return `- [${k.severity}] ${k.title}${where}`;
  };
  return issues.length === 1
    ? `점검에서 나온 문제를 고쳐줘.\n${line(issues[0])}\n${koIssue(issues[0]).detail}`
    : `점검에서 나온 문제 ${issues.length}개를 고쳐줘. 중요한 것부터.\n${issues.map(line).join('\n')}`;
}

/**
 * 근거·한계(v0.8.33, 소유자 시안 "근거 B+A"): 점검 결과를 확인한 것·추정한 것·못 본 것으로 나눈다(규칙만).
 * 확인: 파일이 있다·줄 수 같은 바로 보이는 사실. 추정: 글자 모양(패턴)으로 찾은 것이라 실제로는 아닐 수 있음.
 * 못 본 것: 이 점검(코드만 읽음, 실행 안 함)이 원래 보지 않는 곳.
 */
export const SURE_KINDS = ['env-file', 'large-file', 'hardcoded-url'];
export const UNSEEN = ['앱을 실제로 실행한 화면(코드만 읽어요)', '운영 사이트(점검 요청을 보내지 않아요)', '로그인한 뒤의 화면과 권한'];
export function evidenceBuckets(issues: HealthIssue[]): { sure: HealthIssue[]; guess: HealthIssue[]; unseen: string[] } {
  const rank = (i: HealthIssue) => ({ high: 0, medium: 1, low: 2 })[i.severity as 'high'] ?? 3;
  const by = (a: HealthIssue, b: HealthIssue) => rank(a) - rank(b);
  return {
    sure: issues.filter((i) => SURE_KINDS.includes(i.kind)).sort(by),
    guess: issues.filter((i) => !SURE_KINDS.includes(i.kind)).sort(by),
    unseen: UNSEEN,
  };
}

/** 전체 다시 점검(v0.8.34) 대상: 저장소가 이어진 프로젝트만(예시·MinLab 빼고) */
export function checkTargets<P extends { id: string; repo?: string | null; sample?: boolean }>(projects: P[]): P[] {
  return projects.filter((p) => !p.sample && /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(p.repo ?? '') && (p.repo ?? '').toLowerCase() !== 'minho-nim/minlab');
}

/** 전체 다시 점검 결과 한 줄 */
export function checkAllSummary(r: { started: string[]; same: string[]; failed: { name: string; error: string }[] }): string {
  const parts = [`점검 시작 ${r.started.length}개`];
  if (r.same.length) parts.push(`코드가 그대로라 건너뜀 ${r.same.length}개`);
  if (r.failed.length) parts.push(`못 함 ${r.failed.length}개(${r.failed.map((f) => `${f.name}: ${f.error}`).join(' · ')})`);
  return `${parts.join(' · ')}.${r.started.length ? ' 2~5분 뒤 프로젝트마다 결과가 보여요.' : ''}`;
}
