// LLM 위키 채우기(v0.8.25, 소유자 "llm 위키 전체 한번 실행"): Actions가 손으로 시작할 때 부른다.
// 보관함(.md)을 검색 표(vault_notes)에 담고(바뀐 것만), 위키 점검 노트를 쓰고, 새 자료가 있으면 Gemini(무료 키)로 주제 노트를 만든다.
// 서버 함수 notes-push의 action 'index'와 같은 일을 같은 규칙(supabase/functions/notes-push/wiki.ts)으로 한다(앱을 안 열어도 돌릴 수 있게).
// 사용: node scripts/vault-index.mjs <보관함 폴더>   환경: SUPABASE_ACCESS_TOKEN, SUPABASE_REF, GEMINI_API_KEY(·2, 없으면 정리 건너뜀)
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { DIGEST_DIR, DIGEST_SYSTEM, MAX_DIGEST_SOURCES, digestNotes, digestPrompt, lintVault, parseNote, tocVault } from '../supabase/functions/notes-push/wiki.ts';

const TAG = '$vlt$';
const OWNER = '(select owner_id from public.managed_repos order by created_at limit 1)';

/** 보관함 .md → 행(경로·blob sha·제목·본문·링크) */
export function readVault(dir) {
  const ls = execFileSync('git', ['-C', dir, '-c', 'core.quotepath=false', 'ls-files', '-s', '--', '*.md'], { encoding: 'utf8' }).trim().split('\n');
  const rows = [];
  for (const line of ls) {
    const m = /^\d+ ([0-9a-f]+) \d+\t(.+)$/.exec(line);
    if (!m || m[2].startsWith('.') || m[2].length > 300) continue;
    const n = parseNote(m[2], fs.readFileSync(path.join(dir, m[2]), 'utf8'));
    rows.push({ path: n.path, sha: m[1], title: n.title, body: n.body, links: n.links });
  }
  return rows;
}

/** 바뀐 행만 넣는 SQL(한 덩어리 약 400KB). 달러 따옴표가 글에 있으면 멈춘다 */
export function upsertSql(rows, max = 400_000) {
  const out = [];
  let part = [];
  let size = 0;
  const flush = () => {
    if (!part.length) return;
    const j = JSON.stringify(part);
    if (j.includes(TAG)) throw new Error('노트에 쓸 수 없는 글자가 있어요');
    out.push(`insert into public.vault_notes (owner_id, path, sha, title, body, links, updated_at)
select ${OWNER}, r.path, r.sha, left(r.title, 200), left(r.body, 12000), coalesce(r.links, '{}'), now()
from jsonb_to_recordset(${TAG}${j}${TAG}::jsonb) as r(path text, sha text, title text, body text, links text[])
on conflict (owner_id, path) do update set sha = excluded.sha, title = excluded.title, body = excluded.body, links = excluded.links, updated_at = now();`);
    part = [];
    size = 0;
  };
  for (const r of rows) {
    const s = JSON.stringify(r).length;
    if (size + s > max) flush();
    part.push(r);
    size += s;
  }
  flush();
  return out;
}

async function sql(query) {
  const res = await fetch(`https://api.supabase.com/v1/projects/${process.env.SUPABASE_REF}/database/query`, {
    method: 'POST',
    headers: { authorization: `Bearer ${process.env.SUPABASE_ACCESS_TOKEN}`, 'content-type': 'application/json' },
    body: JSON.stringify({ query }),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`DB 오류 ${res.status}: ${text.slice(0, 300)}`);
  return text ? JSON.parse(text) : [];
}

async function gemini(prompt) {
  for (const key of [process.env.GEMINI_API_KEY, process.env.GEMINI_API_KEY2].filter(Boolean))
    for (const model of ['gemini-3.5-flash', 'gemini-3.5-flash-lite']) {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify({ systemInstruction: { parts: [{ text: DIGEST_SYSTEM }] }, contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig: { responseMimeType: 'application/json', maxOutputTokens: 6000, temperature: 0.3 } }),
      });
      if (!res.ok) {
        console.log(`Gemini ${model} ${res.status}`);
        continue;
      }
      const j = await res.json();
      const t = (j.candidates?.[0]?.content?.parts ?? []).map((p) => p.text ?? '').join('');
      if (t) return { text: t, model };
    }
  return null;
}

async function main(dir) {
  const rows = readVault(dir);
  const have = new Map((await sql(`select path, sha from public.vault_notes where owner_id = ${OWNER}`)).map((r) => [r.path, r.sha]));
  const changed = rows.filter((r) => have.get(r.path) !== r.sha);
  for (const q of upsertSql(changed)) await sql(q);
  const alive = new Set(rows.map((r) => r.path));
  const gone = [...have.keys()].filter((p) => !alive.has(p));
  if (gone.length) await sql(`delete from public.vault_notes where owner_id = ${OWNER} and path = any(${TAG}${JSON.stringify(gone).replace(/^\[/, '{').replace(/\]$/, '}')}${TAG}::text[])`);
  console.log(`노트 ${rows.length}개 · 새로 담음 ${changed.length} · 지움 ${gone.length}`);

  const allPaths = execFileSync('git', ['-C', dir, '-c', 'core.quotepath=false', 'ls-files'], { encoding: 'utf8' }).trim().split('\n').filter((p) => p && !p.startsWith('.'));
  const write = [['90 대시보드/위키 점검.md', lintVault(rows.map((r) => ({ ...r, updatedAt: new Date().toISOString() })), Date.now(), 30, allPaths, gone)], ['90 대시보드/목차.md', tocVault(allPaths)]];

  const state = (await sql(`select digested_at, digested from public.vault_state where owner_id = ${OWNER}`))[0] ?? null;
  const done = new Set(state?.digested ?? []);
  const sources = rows.filter((r) => r.path.startsWith('30 자료/') && !done.has(r.path)).slice(0, MAX_DIGEST_SOURCES);
  let digested = 0;
  if (sources.length && (process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY2)) {
    const topics = rows.filter((r) => r.path.startsWith(`${DIGEST_DIR}/`)).slice(0, 8);
    const got = await gemini(digestPrompt(sources, topics));
    if (got) {
      const made = digestNotes(got.text, sources.map((s) => s.path), new Date().toISOString().slice(0, 10));
      for (const n of made) write.push([n.path, n.content]);
      digested = made.length;
      const next = JSON.stringify([...done, ...sources.map((s) => s.path)].slice(-3000));
      await sql(`insert into public.vault_state (owner_id, digested_at, digested, indexed_at) values (${OWNER}, now(), array(select jsonb_array_elements_text(${TAG}${next}${TAG}::jsonb)), now())
on conflict (owner_id) do update set digested_at = now(), digested = excluded.digested, indexed_at = now()`);
    }
  } else {
    await sql(`insert into public.vault_state (owner_id, indexed_at) values (${OWNER}, now()) on conflict (owner_id) do update set indexed_at = now()`);
  }
  console.log(`정리 대상 자료 ${sources.length} · 주제 노트 ${digested}`);
  for (const [p, c] of write) {
    fs.mkdirSync(path.dirname(path.join(dir, p)), { recursive: true });
    fs.writeFileSync(path.join(dir, p), c);
  }
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) await main(process.argv[2]);
