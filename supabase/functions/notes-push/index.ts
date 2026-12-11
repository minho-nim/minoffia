// 옵시디언 세컨드 브레인 올리기(v0.8.5 소유자 "대화·업무를 모아 옵시디언으로"): 앱이 만든 노트를 노트 보관함(minoffia-notes)에 커밋 한 번으로 올린다.
// 소유자만. AI 호출 없음. Actions도 쓰지 않는다(분량 아끼기). 토큰은 서버 비밀값 NOTES_REPO_TOKEN(없으면 GITHUB_REPO_TOKEN)이고 값은 내려보내지 않는다.
// 자동 노트 자리(업무·채팅·위키·데일리)만 쓰고 '내 메모/'와 다른 파일은 건드리지 않는다(notePaths.ts). 같은 내용이면 커밋하지 않는다.
import { createClient } from 'npm:@supabase/supabase-js@2.118.0';
import { checkFiles } from './notePaths.ts';
import { dropSkippedLinks, mapLinks, skipPath, vaultPath } from './vault.ts';
import { DIGEST_DIR, DIGEST_SYSTEM, GONE_WARN, MAX_DIGEST_SOURCES, tocVault, digestNotes, digestPrompt, lintVault, parseNote, type IndexedNote } from './wiki.ts';

const env = (key: string) => (Deno.env.get(key) ?? '').trim();
const cors = {
  'Access-Control-Allow-Origin': env('OFFICE_ALLOWED_ORIGIN') || '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const reply = (status: number, body: Record<string, unknown>) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return reply(405, { ok: false, error: 'POST만 받습니다.' });
  const ownerEmail = env('OFFICE_OWNER_EMAIL').toLowerCase();
  const token = env('NOTES_REPO_TOKEN') || env('GITHUB_REPO_TOKEN');
  const repo = env('NOTES_REPO') || 'minho-nim/minoffia-notes';
  if (!ownerEmail) return reply(500, { ok: false, error: '서버 설정(OFFICE_OWNER_EMAIL)이 빠졌습니다.' });
  if (!token) return reply(503, { ok: false, error: '노트 보관함 토큰(NOTES_REPO_TOKEN)이 없습니다.' });
  const userClient = createClient(env('SUPABASE_URL'), env('SUPABASE_ANON_KEY'), {
    global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } },
  });
  const { data: auth } = await userClient.auth.getUser();
  const user = auth?.user;
  if (!user) return reply(401, { ok: false, error: '로그인이 필요합니다.' });
  if ((user.email ?? '').toLowerCase() !== ownerEmail) return reply(403, { ok: false, error: '소유자 계정만 쓸 수 있습니다.' });

  let body: { files?: unknown; action?: unknown } = {};
  try {
    body = await req.json();
  } catch {
    return reply(400, { ok: false, error: '요청 형식이 올바르지 않습니다.' });
  }
  const action = body.action === 'index' ? 'index' : 'push';
  const files = action === 'push' ? checkFiles(body.files) : [];
  if (typeof files === 'string') return reply(400, { ok: false, error: files });

  const gh = (path: string, init: RequestInit = {}) =>
    fetch(`https://api.github.com/repos/${repo}${path}`, {
      ...init,
      headers: { authorization: `Bearer ${token}`, accept: 'application/vnd.github+json', 'x-github-api-version': '2022-11-28', 'user-agent': 'minoffia', 'content-type': 'application/json' },
      signal: AbortSignal.timeout(20_000),
    });
  const fail = async (step: string, res: Response) => {
    const why = res.status === 403 || res.status === 404 ? `토큰에 ${repo} 쓰기 권한이 없어요(NOTES_REPO_TOKEN: 이 저장소 Contents 읽기·쓰기)` : `GitHub 오류 ${res.status}`;
    console.log(JSON.stringify({ fn: 'notes-push', step, status: res.status }));
    await res.body?.cancel();
    return reply(502, { ok: false, error: `노트를 올리지 못했어요: ${why}.` });
  };
  // 기본 브랜치 끝 → 새 트리(바뀐 파일만) → 커밋 → 브랜치 옮기기. path는 이미 실제 경로
  const repoRes = await gh('');
  if (!repoRes.ok) return fail('repo', repoRes);
  const branch = String(((await repoRes.json()) as { default_branch?: string }).default_branch ?? 'main');
  const commit = async (out: { path: string; content: string }[], message: string): Promise<Response | { changed: number; sha: string }> => {
    const refRes = await gh(`/git/ref/heads/${encodeURIComponent(branch)}`);
    if (!refRes.ok) return fail('ref', refRes);
    const head = String(((await refRes.json()) as { object?: { sha?: string } }).object?.sha ?? '');
    const commitRes = await gh(`/git/commits/${head}`);
    if (!commitRes.ok) return fail('commit', commitRes);
    const baseTree = String(((await commitRes.json()) as { tree?: { sha?: string } }).tree?.sha ?? '');
    const treeRes = await gh('/git/trees', { method: 'POST', body: JSON.stringify({ base_tree: baseTree, tree: out.map((f) => ({ path: f.path, mode: '100644', type: 'blob', content: f.content })) }) });
    if (!treeRes.ok) return fail('tree', treeRes);
    const tree = String(((await treeRes.json()) as { sha?: string }).sha ?? '');
    if (tree === baseTree) return { changed: 0, sha: head };
    const newRes = await gh('/git/commits', { method: 'POST', body: JSON.stringify({ message, tree, parents: [head] }) });
    if (!newRes.ok) return fail('new-commit', newRes);
    const sha = String(((await newRes.json()) as { sha?: string }).sha ?? '');
    const moveRes = await gh(`/git/refs/heads/${encodeURIComponent(branch)}`, { method: 'PATCH', body: JSON.stringify({ sha, force: false }) });
    // 그사이 옵시디언이 먼저 올렸으면(빨리 감기 아님) 다음에 다시
    if (moveRes.status === 422) {
      await moveRes.body?.cancel();
      return reply(409, { ok: false, error: '그사이 보관함이 바뀌었어요. 잠시 뒤 다시 보내 주세요.' });
    }
    if (!moveRes.ok) return fail('move', moveRes);
    return { changed: out.length, sha };
  };

  if (action === 'index') return await indexVault({ gh, fail, commit, branch, ownerId: user.id });

  // 위키에 보내지 않는 프로젝트(시험용·아카이브에 없는 것)는 건너뛴다(v0.8.37)
  const keep = files.filter((f) => !skipPath(f.path));
  if (!keep.length) return reply(200, { ok: true, changed: 0, files: 0, skipped: files.length });
  const done = await commit(
    keep.map((f) => ({ path: vaultPath(f.path), content: f.path.endsWith('.md') ? mapLinks(dropSkippedLinks(f.content)) : f.content })),
    `세컨드 브레인: 노트 ${keep.length}개`,
  );
  if (done instanceof Response) return done;
  return reply(200, { ok: true, changed: done.changed, files: keep.length, skipped: files.length - keep.length, commit: done.sha.slice(0, 7) });
});

type Gh = (path: string, init?: RequestInit) => Promise<Response>;
interface Ctx {
  gh: Gh;
  fail: (step: string, res: Response) => Promise<Response>;
  commit: (out: { path: string; content: string }[], message: string) => Promise<Response | { changed: number; sha: string }>;
  branch: string;
  ownerId: string;
}

/**
 * LLM 위키(v0.8.22): ① 보관함 .md를 검색용 표(vault_notes)에 담고(바뀐 것만) ② 위키 점검 노트를 규칙으로 다시 쓰고
 * ③ 하루 한 번 새 자료(30 자료)를 Gemini로 주제 노트(40 지식/정리)로 묶는다. 사람 자리(받은편지함·영역·그 밖의 지식)는 읽기만 한다.
 */
async function indexVault({ gh, fail, commit, branch, ownerId }: Ctx): Promise<Response> {
  const admin = createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'));
  const treeRes = await gh(`/git/trees/${encodeURIComponent(branch)}?recursive=1`);
  if (!treeRes.ok) return fail('read-tree', treeRes);
  const tree = ((await treeRes.json()) as { tree?: { path: string; sha: string; type: string }[] }).tree ?? [];
  const allPaths = tree.filter((e) => e.type === 'blob' && !e.path.startsWith('.')).map((e) => e.path);
  const entries = tree.filter((e) => e.type === 'blob' && e.path.endsWith('.md') && !e.path.startsWith('.') && e.path.length <= 300);
  const { data: rows, error } = await admin.from('vault_notes').select('path, sha').eq('owner_id', ownerId);
  if (error) return reply(500, { ok: false, error: `노트 표를 읽지 못했어요: ${error.message}` });
  const have = new Map((rows ?? []).map((r: { path: string; sha: string }) => [r.path, r.sha]));
  const todo = entries.filter((e) => have.get(e.path) !== e.sha).slice(0, 300);
  const decode = (b64: string) => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\n/g, '')), (c) => c.charCodeAt(0)));
  let indexed = 0;
  for (let i = 0; i < todo.length; i += 10) {
    const part = await Promise.all(
      todo.slice(i, i + 10).map(async (e) => {
        const r = await gh(`/git/blobs/${e.sha}`);
        if (!r.ok) return (await r.body?.cancel(), null);
        const text = decode(String(((await r.json()) as { content?: string }).content ?? ''));
        const n = parseNote(e.path, text);
        return { owner_id: ownerId, path: e.path, sha: e.sha, title: n.title, body: n.body, links: n.links, updated_at: new Date().toISOString() };
      }),
    );
    const ok = part.filter((x): x is NonNullable<typeof x> => x !== null);
    if (ok.length) {
      const { error: upErr } = await admin.from('vault_notes').upsert(ok);
      if (upErr) return reply(500, { ok: false, error: `노트 표에 쓰지 못했어요: ${upErr.message}` });
      indexed += ok.length;
    }
  }
  const alive = new Set(entries.map((e) => e.path));
  const gone = [...have.keys()].filter((p) => !alive.has(p));
  for (let i = 0; i < gone.length; i += 100) await admin.from('vault_notes').delete().eq('owner_id', ownerId).in('path', gone.slice(i, i + 100));

  const { data: all } = await admin.from('vault_notes').select('path, title, body, links, updated_at').eq('owner_id', ownerId).limit(5000);
  const notes: IndexedNote[] = (all ?? []).map((r: { path: string; title: string; body: string; links: string[]; updated_at: string }) => ({ path: r.path, title: r.title, body: r.body, links: r.links ?? [], updatedAt: r.updated_at }));
  const out: { path: string; content: string }[] = [{ path: '90 대시보드/위키 점검.md', content: lintVault(notes, Date.now(), 30, allPaths, gone) }, { path: '90 대시보드/목차.md', content: tocVault(allPaths) }];

  // ③ 자료 → 지식 정리: 하루 한 번, 아직 정리 안 한 자료만
  const { data: state } = await admin.from('vault_state').select('digested_at, digested').eq('owner_id', ownerId).maybeSingle();
  const done = new Set<string>((state?.digested as string[] | null) ?? []);
  const today = new Date().toISOString().slice(0, 10);
  const due = !state?.digested_at || String(state.digested_at).slice(0, 10) !== today;
  const sources = notes.filter((n) => n.path.startsWith('30 자료/') && !done.has(n.path)).sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt))).slice(0, MAX_DIGEST_SOURCES);
  let digested = 0;
  let digestError = '';
  const keys = [env('GEMINI_API_KEY'), env('GEMINI_API_KEY2')].filter(Boolean);
  if (due && sources.length && keys.length) {
    const topics = notes.filter((n) => n.path.startsWith(`${DIGEST_DIR}/`)).slice(0, 8);
    const prompt = digestPrompt(sources, topics);
    const got = await askGemini(keys, prompt);
    await admin.from('ai_calls').insert({ owner_id: ownerId, provider: 'gemini', purpose: 'wiki', key_slot: got.slot, ok: got.ok, http_status: got.status || null, model: got.model, prompt_chars: prompt.length, answer_chars: got.text.length, error: got.ok ? '' : got.error.slice(0, 300) });
    if (got.ok) {
      const made = digestNotes(got.text, sources.map((s) => s.path), today);
      out.push(...made);
      digested = made.length;
      const next = [...done, ...sources.map((s) => s.path)].slice(-3000);
      await admin.from('vault_state').upsert({ owner_id: ownerId, digested_at: new Date().toISOString(), digested: next, indexed_at: new Date().toISOString() });
    } else digestError = got.error;
  } else await admin.from('vault_state').upsert({ owner_id: ownerId, indexed_at: new Date().toISOString(), ...(state ? {} : { digested: [] }) });

  const wrote = await commit(out, digested ? `LLM 위키: 정리 ${digested}개 · 점검` : 'LLM 위키: 점검');
  if (wrote instanceof Response) return wrote;
  return reply(200, { ok: true, indexed, removed: gone.length, goneWarn: gone.length >= GONE_WARN, notes: notes.length, digested, wrote: wrote.changed, ...(digestError ? { digestError } : {}) });
}

/** Gemini 한 번(JSON). A 키 → 안 되면 B 키, 모델은 Flash → Lite */
async function askGemini(keys: string[], prompt: string): Promise<{ ok: boolean; text: string; status: number; model: string; slot: number; error: string }> {
  const models = [env('GEMINI_MODEL') || 'gemini-3.5-flash', 'gemini-3.5-flash-lite'];
  let last = { ok: false, text: '', status: 0, model: models[0], slot: 1, error: '' };
  for (const [ki, key] of keys.entries())
    for (const model of models) {
      try {
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
          method: 'POST',
          headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
          body: JSON.stringify({ systemInstruction: { parts: [{ text: DIGEST_SYSTEM }] }, contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig: { responseMimeType: 'application/json', maxOutputTokens: 6000, temperature: 0.3 } }),
          signal: AbortSignal.timeout(60_000),
        });
        if (!res.ok) {
          last = { ok: false, text: '', status: res.status, model, slot: ki + 1, error: `Gemini 오류 ${res.status}` };
          await res.body?.cancel();
          if ([429, 503, 404, 500].includes(res.status)) continue;
          return last;
        }
        const j = (await res.json()) as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
        const text = (j.candidates?.[0]?.content?.parts ?? []).map((p) => p.text ?? '').join('');
        return { ok: !!text, text, status: 200, model, slot: ki + 1, error: text ? '' : '빈 답' };
      } catch (e) {
        last = { ok: false, text: '', status: 0, model, slot: ki + 1, error: (e as Error).message.slice(0, 200) };
      }
    }
  return last;
}
