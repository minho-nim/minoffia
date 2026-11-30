import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { REASON, decide } from '../.github/templates/hooks/session-log-check.mjs';

const work = '{"type":"tool_use","name":"Bash","input":{"command":"git commit -qm \\"x\\" && git push -u origin claude/a"}}';

describe('세션 기록 확인 훅(v0.8.24)', () => {
  it('커밋했는데 기록이 없으면 한 번 돌려보낸다', () => {
    expect(decide({}, work)).toBe(REASON);
    expect(decide({ stop_hook_active: true }, work)).toBeNull();
    expect(decide({}, work, true)).toBeNull();
  });
  it('일을 안 했거나 이미 남겼거나 지시서 개발이면 그냥 끝낸다', () => {
    expect(decide({}, '{"command":"npm test"}')).toBeNull();
    expect(decide({}, `${work}\nbash .claude/skills/session-log/scripts/save.sh /tmp/n.md "a.md"`)).toBeNull();
    expect(decide({}, `${work}\n세션 기록: 보고 끝에 붙임`)).toBeNull();
    expect(decide({}, `MinLab AI Office 보조 개발 (업무 ID abc / 작업 W1)\n${work}`)).toBeNull();
  });
  it('실제로 돌리면 JSON으로 한 번만 알린다', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'slh-'));
    const tp = path.join(dir, 't.jsonl');
    fs.writeFileSync(tp, work);
    const id = `test${Date.now()}`;
    const run = () => execFileSync('node', ['.github/templates/hooks/session-log-check.mjs'], { input: JSON.stringify({ session_id: id, transcript_path: tp }), encoding: 'utf8' });
    expect(JSON.parse(run())).toEqual({ decision: 'block', reason: REASON });
    expect(run()).toBe('');
    fs.rmSync(path.join(os.tmpdir(), `minoffia-session-log-${id}`), { force: true });
  });
});

describe('훅 사본', () => {
  it('미노피아 자체 훅과 프로젝트용 틀이 같고, 설정에 Stop 훅이 있다', () => {
    expect(fs.readFileSync('.claude/hooks/session-log-check.mjs', 'utf8')).toBe(fs.readFileSync('.github/templates/hooks/session-log-check.mjs', 'utf8'));
    for (const p of ['.claude/settings.json', '.github/templates/hooks/claude-settings.json']) {
      const s = JSON.parse(fs.readFileSync(p, 'utf8'));
      expect(JSON.stringify(s.hooks.Stop)).toContain('session-log-check.mjs');
    }
  });
});
