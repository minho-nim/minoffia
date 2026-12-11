// 캐릭터 얼굴(v0.8.54, 소유자 "캐릭터 얼굴 표시 해줘야돼 예전에 있었어"): 기록에 남은 이름 → 사무실 캐릭터.
// 이름이 확실한 것만 잇고, 모르는 쪽(평가 등)은 null(얼굴 없이 글자만). AI 호출 없음.
import type { AgentId } from './types';
import { subTaskRows } from './statusPane';
import type { WorkflowView } from './workflow';

const BY_NAME: Record<string, AgentId> = {
  Claude: 'claude',
  Codex: 'codex',
  미노: 'ci',
  자동: 'ci',
  'Gemini A': 'studioA',
  'Gemini A·B': 'studioA',
  'Gemini B': 'studioB',
  Gemini: 'studioB',
};

/** 기록의 '누가'(timeline who) → 캐릭터. 나·평가·빈 값은 null */
export function agentOfWho(who: string): AgentId | null {
  return BY_NAME[who.trim()] ?? null;
}

/** 목록 오른쪽 얼굴: 시작이 확인된(started) 하위 작업의 담당만. 배정만 된 것은 얼굴을 띄우지 않는다(배정 ≠ 실행) */
export function runningAgent(view: Pick<WorkflowView, 'plan' | 'assignments'>): AgentId | null {
  const run = subTaskRows(view).find((r) => r.state === 'running');
  return run ? agentOfWho(run.agent) : null;
}
