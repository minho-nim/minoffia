// 세션 기록 확인 훅(v0.8.24, 소유자 "무조건 이거 쓰게"): Claude가 답을 마칠 때(Stop) 한 번 본다.
// 이 세션에서 커밋·push를 했는데 세션 기록(session-log)을 아직 안 남겼으면, 딱 한 번 "기록 남기고 끝내세요"라고 돌려보낸다.
// 미노피아 지시서로 일하는 개발 세션(결과가 앱으로 감)은 건너뛴다. 규칙만, 외부 호출 없음. 실패하면 아무것도 막지 않는다.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const WORK = /git (?:commit|push)\b/;
const LOGGED = /session-log\/scripts\/save\.sh|세션 기록: (?:50 기록|보고 끝에 붙임)/;
const DISPATCHED = /MinLab AI Office 보조 개발 \(업무 ID|업무 ID[^\n]{0,40}작업 ID/;

export const REASON =
  '이 세션에서 커밋·push를 했는데 세션 기록이 아직 없어요. 스킬 session-log로 한 일·정한 것·남은 일을 옵시디언(50 기록/세션)에 남기고, 보고 끝에 "세션 기록: …" 한 줄을 적은 뒤 끝내세요. 올릴 수 없으면 보고 끝에 노트를 붙이면 됩니다.';

/** 돌려보낼 이유(막지 않으면 null) */
export function decide(input, transcript, reminded = false) {
  if (!input || input.stop_hook_active || reminded) return null;
  const t = String(transcript ?? '');
  if (DISPATCHED.test(t)) return null;
  if (!WORK.test(t)) return null;
  if (LOGGED.test(t)) return null;
  return REASON;
}

function main() {
  let input = {};
  try {
    input = JSON.parse(fs.readFileSync(0, 'utf8') || '{}');
  } catch {
    return;
  }
  const id = String(input.session_id ?? '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 80) || 'unknown';
  const mark = path.join(os.tmpdir(), `minoffia-session-log-${id}`);
  let transcript = '';
  try {
    transcript = input.transcript_path ? fs.readFileSync(input.transcript_path, 'utf8') : '';
  } catch {
    return;
  }
  const why = decide(input, transcript, fs.existsSync(mark));
  if (!why) return;
  try {
    fs.writeFileSync(mark, new Date().toISOString());
  } catch {
    /* 표시를 못 남겨도 한 번은 알린다 */
  }
  process.stdout.write(JSON.stringify({ decision: 'block', reason: why }));
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) main();
