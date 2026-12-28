#!/usr/bin/env node
// 버전 올리기(미노피아가 만듦, 2026-12-12 소유자 "버전정보를 자동으로 기록하고 업데이트 하는 스킬"). AI·인터넷 없음.
// 사용: node bump-version.mjs <patch|minor|major|auto> --title "짧은 제목" --why "소유자 \"요청\": 무엇을 왜" [--news "새 소식 한 줄"]
//        [--pkg package.json] [--changelog CHANGELOG.md] [--readme README.md] [--base origin/main] [--dry]
// 하는 일: package.json(과 옆 package-lock.json) 버전 → CHANGELOG 맨 위 항목 → README '## 새 소식' 맨 위 한 줄. 새 버전을 찍는다.
// auto: --base 뒤 커밋 머리말로 고른다(feat → minor, fix·style·refactor·perf → patch, '!:'·BREAKING → major, 그 밖(docs·test·chore)만 있으면 올리지 않음).
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

export function nextVersion(cur, level) {
  const m = /^(\d+)\.(\d+)\.(\d+)/.exec(cur);
  if (!m) throw new Error(`버전 모양이 이상해요: ${cur}`);
  let [ma, mi, pa] = m.slice(1).map(Number);
  if (level === 'major') { ma += 1; mi = 0; pa = 0; }
  else if (level === 'minor') { mi += 1; pa = 0; }
  else if (level === 'patch') pa += 1;
  else throw new Error(`단계는 patch·minor·major 중 하나예요: ${level}`);
  return `${ma}.${mi}.${pa}`;
}

/** 커밋 제목들로 단계 고르기(없으면 null = 올리지 않음) */
export function levelFromCommits(subjects) {
  let level = null;
  for (const s of subjects) {
    if (/^\w+(\(.+\))?!:/.test(s) || /BREAKING/.test(s)) return 'major';
    if (/^feat(\(.+\))?:/.test(s)) level = 'minor';
    else if (/^(fix|style|refactor|perf)(\(.+\))?:/.test(s) && level !== 'minor') level = 'patch';
  }
  return level;
}

const kstDate = (d = new Date()) => new Date(d.getTime() + 9 * 3600_000).toISOString().slice(0, 10);

export function bump({ root = '.', level, title, why, news, pkg = 'package.json', changelog = 'CHANGELOG.md', readme = 'README.md', dry = false, today = kstDate() }) {
  const pkgPath = path.resolve(root, pkg);
  const text = fs.readFileSync(pkgPath, 'utf8');
  const cur = JSON.parse(text).version;
  const next = nextVersion(cur, level);
  const out = { from: cur, to: next, files: [] };
  const write = (p, t) => { out.files.push(path.relative(root, p) || p); if (!dry) fs.writeFileSync(p, t); };
  write(pkgPath, text.replace(/"version":\s*"[^"]*"/, `"version": "${next}"`));
  const lock = path.join(path.dirname(pkgPath), 'package-lock.json');
  if (path.basename(pkgPath) === 'package.json' && fs.existsSync(lock)) {
    const j = JSON.parse(fs.readFileSync(lock, 'utf8'));
    j.version = next;
    if (j.packages?.['']) j.packages[''].version = next;
    write(lock, `${JSON.stringify(j, null, 2)}\n`);
  }
  if (title && why) {
    const cl = path.resolve(root, changelog);
    const entry = `## ${title}(v${next}) — ${today}\n\n- ${why}\n\n`;
    const old = fs.existsSync(cl) ? fs.readFileSync(cl, 'utf8') : '# 변경 기록\n\n';
    const h = /^# .*\n+/.exec(old);
    write(cl, h ? old.slice(0, h[0].length) + entry + old.slice(h[0].length) : entry + old);
  }
  const rd = path.resolve(root, readme);
  if (news && fs.existsSync(rd)) {
    const r = fs.readFileSync(rd, 'utf8');
    const h = /^## 새 소식[^\n]*\n+/m.exec(r);
    if (h) write(rd, r.slice(0, h.index + h[0].length) + `- **v${next}** — ${news}\n` + r.slice(h.index + h[0].length));
    else out.note = "README에 '## 새 소식' 제목이 없어 새 소식은 건너뜀";
  }
  return out;
}

function arg(name) { const i = process.argv.indexOf(`--${name}`); return i > 0 ? process.argv[i + 1] : undefined; }

if (process.argv[1] && path.resolve(process.argv[1]) === new URL(import.meta.url).pathname) {
  let level = process.argv[2];
  if (!level || level.startsWith('--')) { console.error('단계(patch·minor·major·auto)를 먼저 적어 주세요.'); process.exit(2); }
  if (level === 'auto') {
    const base = arg('base') ?? 'origin/main';
    const subjects = execFileSync('git', ['log', `${base}..HEAD`, '--format=%s'], { encoding: 'utf8' }).split('\n').filter(Boolean);
    level = levelFromCommits(subjects);
    if (!level) { console.log(`${base} 뒤 커밋이 문서·시험·정리뿐이라 버전을 올리지 않아요.`); process.exit(0); }
  }
  const r = bump({ level, title: arg('title'), why: arg('why'), news: arg('news'), pkg: arg('pkg'), changelog: arg('changelog'), readme: arg('readme'), dry: process.argv.includes('--dry') });
  console.log(`${r.from} → ${r.to} (${level})${process.argv.includes('--dry') ? ' [미리 보기, 파일 안 바꿈]' : ''}`);
  for (const f of r.files) console.log(`- ${f}`);
  if (r.note) console.log(r.note);
}
