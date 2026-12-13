import { describe, expect, it } from 'vitest';
import { dayDivider, isSystemStep, planBrief, threadSteps } from './threadSteps';
import type { TimelineEvent } from './timeline';

const ev = (at: string, text: string, who?: string, tone: TimelineEvent['tone'] = 'info'): TimelineEvent => ({ at, text, tone, ...(who ? { who } : {}) });

describe('threadSteps', () => {
  it('같은 AI가 연달아 남긴 줄은 한 단계로 접는다', () => {
    const s = threadSteps([ev('1', 'Codex W1 시작', 'Codex'), ev('2', 'Codex W1 끝냄', 'Codex', 'ok'), ev('3', '결과 v1 도착', 'Codex', 'ok')]);
    expect(s).toHaveLength(1);
    expect(s[0]).toMatchObject({ kind: 'ai', who: 'Codex', title: '결과 v1 도착' });
    expect(s[0].children).toHaveLength(3);
  });

  it('사람(나)이 한 일은 접지 않고 하나씩 둔다', () => {
    const s = threadSteps([ev('1', '기획서 v1', '나'), ev('2', '✓ 기획 승인', '나', 'turn')]);
    expect(s.map((x) => x.kind)).toEqual(['me', 'me']);
  });

  it('누가 바뀌면 새 단계가 된다', () => {
    const s = threadSteps([ev('1', '계획 v1', 'Claude'), ev('2', 'Codex W1 시작', 'Codex'), ev('3', 'Claude W2 시작', 'Claude')]);
    expect(s.map((x) => x.who)).toEqual(['Claude', 'Codex', 'Claude']);
  });

  it('접힌 단계에 실패가 하나라도 있으면 bad로 보인다', () => {
    const s = threadSteps([ev('1', 'Codex W1 시작', 'Codex'), ev('2', 'Codex W1 실패: 시간 초과', 'Codex', 'bad'), ev('3', 'Codex W1 시작', 'Codex')]);
    expect(s[0].tone).toBe('bad');
  });

  it('기록이 없으면 빈 목록', () => {
    expect(threadSteps([])).toEqual([]);
  });

  it('내 승인·반려와 자동 기록은 가운데 알림, 내 말은 말풍선', () => {
    const s = threadSteps([ev('1', '기획서 v1', '나'), ev('2', '✓ 기획 승인', '나', 'turn'), ev('3', '올리기 승인 반려', '나', 'bad'), ev('4', '넘겨주기: Claude → Codex', '자동'), ev('5', '결과 v1 도착', 'Codex')]);
    expect(s.map(isSystemStep)).toEqual([false, true, true, true, false]);
  });

  it('채점 기록(평가)은 말풍선이 아니라 가운데 알림', () => {
    const s = threadSteps([ev('1', '결과 v1 도착', 'Codex'), ev('2', '채점 v1: 92점 (Gemini A·B·Claude)', '평가', 'ok')]);
    expect(s.map(isSystemStep)).toEqual([false, true]);
  });

  it('한국 날짜가 바뀔 때만 날짜 구분을 넣는다', () => {
    expect(dayDivider('2026-12-11T13:00:00Z', null)).toBe('12월 11일 금요일');
    expect(dayDivider('2026-12-11T14:00:00Z', '2026-12-11T13:00:00Z')).toBeNull();
    expect(dayDivider('2026-12-11T15:10:00Z', '2026-12-11T14:50:00Z')).toBe('12월 12일 토요일');
    expect(dayDivider('잘못된 시각', null)).toBeNull();
  });
});

describe('planBrief(v0.8.61)', () => {
  const spec = { revision: 2, intent: 'change_request' as const, finalPrompt: '  선택지 장면\n구조를 설계한다  ', changeScope: 'src/story', preserveConstraints: '기존 화면 유지', testCriteria: '- npm test 통과\n1. 예시 3개 로딩\n\n• 태그 → 선택\n- 넷째\n- 다섯째\n- 여섯째' };
  it('기획 승인 카드에 볼 요약: 목표·범위·유지·완료 기준(4개까지, 나머지는 개수)', () => {
    expect(planBrief(spec)).toEqual({ revision: 2, goal: '선택지 장면 구조를 설계한다', scope: 'src/story', keep: '기존 화면 유지', done: ['npm test 통과', '예시 3개 로딩', '태그 → 선택', '넷째', '외 2개'] });
  });
  it('긴 목표는 줄이고, 질문·확인 질문 기획서와 기획서 없음은 null', () => {
    expect(planBrief({ ...spec, finalPrompt: '가'.repeat(300) })!.goal).toHaveLength(240);
    expect(planBrief({ ...spec, intent: 'question' })).toBeNull();
    expect(planBrief({ ...spec, intent: 'ambiguous' })).toBeNull();
    expect(planBrief(null)).toBeNull();
  });
});
