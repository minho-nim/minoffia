// Codex를 Linear로 맡기기(v0.5.2): Linear GraphQL 글과 응답 해석(외부 의존 없음: Deno 함수와 vitest가 같이 쓴다).

export const LOOKUP_QUERY = `query MinLabCodexLookup {
  teams(first: 20) { nodes { id key name } }
  users(first: 250, includeDisabled: false) { nodes { id name displayName } }
  issueInput: __type(name: "IssueCreateInput") { inputFields { name } }
  issueLabels(first: 250) { nodes { id name team { id } } }
}`;

export const CREATE_ISSUE = `mutation MinLabCodexIssue($input: IssueCreateInput!) {
  issueCreate(input: $input) { success issue { id identifier url } }
}`;

export const CREATE_COMMENT = `mutation MinLabCodexComment($input: CommentCreateInput!) {
  commentCreate(input: $input) { success }
}`;

export const UPDATE_ISSUE = `mutation MinLabCodexReassign($id: String!, $input: IssueUpdateInput!) {
  issueUpdate(id: $id, input: $input) { success }
}`;

export const STATUS_QUERY = `query MinLabCodexStatus($id: String!) {
  issue(id: $id) {
    id identifier url
    state { name type }
    comments(last: 20) { nodes { body createdAt user { name displayName } botActor { name } } }
  }
}`;

type Lookup = {
  teams?: { nodes?: { id?: string; key?: string; name?: string }[] };
  users?: { nodes?: { id?: string; name?: string; displayName?: string }[] };
  issueInput?: { inputFields?: { name?: string }[] } | null;
  issueLabels?: { nodes?: { id?: string; name?: string; team?: { id?: string } | null }[] };
};

/** 팀(키·이름을 정했으면 그 팀, 아니면 첫 팀), Codex 앱 사용자, 위임 칸 여부, AI Office 라벨(v0.5.4 소유자: 라벨 이름 "ai office") */
export function readLookup(data: Lookup, teamKey = '', labelName = 'ai office'): { teamId: string | null; codexId: string | null; canDelegate: boolean; canSetId: boolean; labelId: string | null } {
  const teams = data.teams?.nodes ?? [];
  const want = teamKey.trim().toLowerCase();
  const team = want ? teams.find((t) => (t.key ?? '').toLowerCase() === want || (t.name ?? '').toLowerCase() === want) : teams[0];
  // 라벨은 그 팀 라벨이나 워크스페이스 공통 라벨(team 없음)만, 이름은 대소문자·공백 무시
  const norm = (s: string) => s.toLowerCase().replace(/\s+/g, ' ').trim();
  const label = (data.issueLabels?.nodes ?? []).find((l) => norm(l.name ?? '') === norm(labelName) && (!l.team?.id || l.team.id === team?.id));
  const codex = (data.users?.nodes ?? []).find((u) => /^codex$/i.test((u.displayName ?? '').trim()) || /^codex$/i.test((u.name ?? '').trim())) ??
    (data.users?.nodes ?? []).find((u) => /codex/i.test(`${u.name ?? ''} ${u.displayName ?? ''}`));
  return {
    teamId: team?.id ?? null,
    codexId: codex?.id ?? null,
    canDelegate: (data.issueInput?.inputFields ?? []).some((f) => f.name === 'delegateId'),
    canSetId: (data.issueInput?.inputFields ?? []).some((f) => f.name === 'id'),
    labelId: label?.id ?? null,
  };
}

/** 이슈 입력: 위임 칸이 있으면 Codex에게 위임, 없으면 담당자로 */
export function issueInput(p: { teamId: string; codexId: string | null; canDelegate: boolean; title: string; description: string; labelId?: string | null; issueId?: string }): Record<string, unknown> {
  return {
    teamId: p.teamId,
    ...(p.issueId ? { id: p.issueId } : {}),
    ...(p.labelId ? { labelIds: [p.labelId] } : {}),
    title: p.title.slice(0, 250),
    description: p.description,
    ...(p.codexId ? (p.canDelegate ? { delegateId: p.codexId } : { assigneeId: p.codexId }) : {}),
  };
}

export interface CodexNews {
  /** Codex가 남긴 마지막 말(짧게) */
  last: string;
  /** 'error' = 시작하지 못함(한도·환경 없음 등), 'failed' = 시작은 했는데 끝내지 못함(v0.6.80), 'working' = 소식 있음, 'none' = 아직 없음 */
  kind: 'error' | 'failed' | 'working' | 'none';
  /** Codex 작업 주소(있으면) */
  taskUrl: string | null;
  issueState: string;
  /** Codex가 일한 환경 이름("Kicked off a task in '…' environment", v0.6.86) */
  environment: string | null;
}

type Status = {
  issue?: {
    state?: { name?: string } | null;
    comments?: { nodes?: { body?: string; createdAt?: string; user?: { name?: string; displayName?: string } | null; botActor?: { name?: string } | null }[] };
  } | null;
};

/** 이슈 댓글에서 Codex 소식만 읽는다(사람 댓글·지시문은 해석하지 않는다) */
export function readNews(data: Status, since?: string | null): CodexNews {
  const comments = data.issue?.comments?.nodes ?? [];
  // v0.6.20: 이번에 맡긴 뒤의 댓글만(예전엔 다시 맡겨도 지난 '시작 못 함' 댓글을 읽어 바로 실패로 바꿨다)
  const from = since ? Date.parse(since) : NaN;
  const fromCodex = comments
    .filter((c) => Number.isNaN(from) || Date.parse(String(c.createdAt)) >= from - 5_000)
    .filter((c) => /codex/i.test(`${c.user?.name ?? ''} ${c.user?.displayName ?? ''} ${c.botActor?.name ?? ''}`))
    .sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)));
  const lastC = fromCodex[fromCodex.length - 1];
  const body = (lastC?.body ?? '').replace(/\s+/g, ' ').trim();
  const all = fromCodex.map((c) => c.body ?? '').join('\n');
  const taskUrl = all.match(/https:\/\/chatgpt\.com\/codex\/tasks\/[A-Za-z0-9_-]+/)?.[0] ?? null;
  if (fromCodex.some((c) => /^\s*(?:[-*]\s*)?\[작업공간 연결 필요\]/m.test(c.body ?? ''))) {
    return { last: '작업공간 연결 필요 — 대상 저장소를 연결한 뒤 다시 시작하세요.', kind: 'failed', taskUrl, issueState: data.issue?.state?.name ?? '', environment: null };
  }
  const kind: CodexNews['kind'] = !lastC
    ? 'none'
    : /couldn'?t start|cannot start|usage limits?|no available environments/i.test(body)
      ? 'error'
      : /couldn'?t complete|could not complete|failed to complete|unable to complete/i.test(body)
        ? 'failed'
        : 'working';
  // v0.6.19(소유자 "Codex 주, Claude 보조"): 오늘 두 번 막힌 '환경 없음'을 쉬운 말로
  const hint = /no available environments/i.test(body) ? 'Codex 환경 없음 — Codex 웹 설정 > 환경에서 이 저장소 환경을 만들고 "게시"하세요(프로젝트마다 한 번). ' : '';
  const environment = all.match(/kicked off a task in ['"`]([^'"`]{1,100})['"`] environment/i)?.[1] ?? null;
  return { last: (hint + body).slice(0, 240), kind, taskUrl, issueState: data.issue?.state?.name ?? '', environment };
}

/**
 * Codex가 업무 저장소와 다른 환경에서 일했는지(v0.6.86 소유자 MIN-22: 미노피아 스킬 일을 worthit 환경에서 해 실패).
 * Linear로 맡기면 그 저장소 환경이 없을 때 Codex가 다른 환경을 고른다. 이름만 비교한다(저장소 이름이 바뀐 경우는 경고만 하고 막지 않는다).
 */
export function envMismatch(environment: string | null, repo: string | null | undefined): boolean {
  if (!environment || !repo) return false;
  if (environment.includes('/') && repo.includes('/')) return environment.toLowerCase() !== repo.toLowerCase();
  const norm = (s: string) => s.toLowerCase().split('/').pop()!.replace(/[^a-z0-9]/g, '');
  const e = norm(environment), r = norm(repo);
  return !!e && !!r && !e.includes(r) && !r.includes(e);
}

/** 경고 문구(작업 상태 앞에 붙인다) */
export function envWarning(environment: string, repo: string): string {
  return `환경 확인 — ${environment} 환경에서 대상 저장소 ${repo}를 확인 중이에요. `;
}

/** Linear는 실행 전 체크아웃을 제공하지 않으므로 작업자가 편집 전에 확인한다. */
export function checkoutCheck(repo: string): string {
  return `파일을 수정하기 전에 현재 체크아웃의 Git 원격 저장소가 GitHub의 ${repo}인지 확인한다(HTTPS·SSH 주소, .git 접미사 허용). origin이 없으면 실행 환경이 제공하는 실제 체크아웃의 저장소 식별자를 확인한다. 폴더명이나 이 지시서만으로 판단하지 않는다. 다르거나 확인할 수 없으면 수정·커밋·결과 제출을 중단하고, 마지막 답변 첫 줄에 [작업공간 연결 필요]를 그대로 적는다. 원격 주소나 인증정보는 출력하지 않는다.`;
}
