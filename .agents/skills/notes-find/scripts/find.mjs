#!/usr/bin/env node
// 노트 찾기(minoffia notes-find): 옵시디언 보관함에서 낱말이 맞는 노트의 경로·제목·첫 줄만 보여 준다. AI 호출 없음.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export function vaultDir(env = process.env, cwd = process.cwd()) {
  const tries = [env.MINOFFIA_NOTES, path.resolve(cwd, '../minoffia-notes'), '/home/user/minoffia-notes', path.join(os.homedir(), 'minoffia-notes')].filter(Boolean);
  return tries.find((d) => fs.existsSync(path.join(d, '90 대시보드')) || fs.existsSync(path.join(d, '10 프로젝트'))) ?? null;
}

const SKIP = /^(\.|node_modules|99 보관)/;
export function listNotes(dir) {
  const out = [];
  const walk = (rel) => {
    for (const e of fs.readdirSync(path.join(dir, rel), { withFileTypes: true })) {
      const r = rel ? `${rel}/${e.name}` : e.name;
      if (SKIP.test(e.name)) continue;
      if (e.isDirectory()) walk(r);
      else if (e.name.endsWith('.md')) out.push(r);
    }
  };
  walk('');
  return out;
}

const words = (q) => q.toLowerCase().split(/[\s,./·]+/).filter((w) => w.length >= 2);

/** 점수: 경로·제목에 맞으면 3, 본문에 맞으면 1(낱말마다). 기록(데일리)은 조금 낮게 */
export function search(dir, query, max = 5) {
  const ws = words(query);
  if (!ws.length) return [];
  const rows = [];
  for (const rel of listNotes(dir)) {
    const text = fs.readFileSync(path.join(dir, rel), 'utf8').slice(0, 20000);
    const title = (text.match(/^#\s+(.+)$/m)?.[1] ?? path.basename(rel, '.md')).trim();
    const head = `${rel} ${title}`.toLowerCase();
    const body = text.toLowerCase();
    let score = 0;
    for (const w of ws) score += head.includes(w) ? 3 : body.includes(w) ? 1 : 0;
    if (!score) continue;
    if (rel.startsWith('50 기록/데일리') || rel.startsWith('90 대시보드')) score -= 1;
    if (rel.startsWith('40 지식/코드 레시피')) score += 1;
    const first = text.replace(/^---[\s\S]*?---\s*/, '').split('\n').find((l) => l.trim() && !l.startsWith('#'))?.trim().slice(0, 100) ?? '';
    rows.push({ rel, title, first, score });
  }
  return rows.sort((a, b) => b.score - a.score || a.rel.localeCompare(b.rel)).slice(0, max);
}

function main(argv) {
  const dir = vaultDir();
  if (!dir) {
    console.log('보관함을 못 찾음(MINOFFIA_NOTES를 정하거나 minoffia-notes를 세션에 붙이세요). 노트 없이 계속하세요.');
    return;
  }
  if (argv[0] === '--toc') {
    const f = path.join(dir, '90 대시보드/목차.md');
    console.log(fs.existsSync(f) ? fs.readFileSync(f, 'utf8').slice(0, 2500) : '목차 노트가 아직 없어요.');
    return;
  }
  if (argv[0] === '--recipes') {
    const list = listNotes(dir).filter((r) => r.startsWith('40 지식/코드 레시피/'));
    console.log(list.length ? list.map((r) => `- ${r}`).join('\n') : '코드 레시피가 아직 없어요.');
    return;
  }
  const hits = search(dir, argv.join(' '));
  if (!hits.length) return console.log('맞는 노트 없음.');
  console.log(`보관함: ${dir}`);
  for (const h of hits) console.log(`- ${h.rel} · ${h.title}${h.first ? ` — ${h.first}` : ''}`);
}

if (process.argv[1] && import.meta.url.endsWith(path.basename(process.argv[1]))) main(process.argv.slice(2));
