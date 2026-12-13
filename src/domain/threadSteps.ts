// 업무 = 대화 한 줄기(v0.8.49, 시안 A 조각 2): 업무 기록(taskTimeline)을 대화처럼 보이게 묶는다.
// 같은 AI가 연달아 남긴 줄은 한 단계로 접고(펼치면 원래 줄), 사람(나)이 한 일은 하나씩 둔다. AI 호출 없음.
import type { TimelineEvent, TimelineTone } from './timeline';
import type { TaskSpec } from './workflow-types';

export interface ThreadStep {
  kind: 'me' | 'ai';
  who: string;
  /** 접힌 단계는 마지막 줄 */
  title: string;
  at: string;
  tone: TimelineTone;
  children: TimelineEvent[];
}

const ME = new Set(['나', '']);
const RANK: Record<TimelineTone, number> = { info: 0, ok: 1, turn: 2, bad: 3 };

export function threadSteps(events: TimelineEvent[]): ThreadStep[] {
  const out: ThreadStep[] = [];
  for (const e of events) {
    const who = e.who ?? '';
    const me = ME.has(who);
    const last = out[out.length - 1];
    if (!me && last && last.kind === 'ai' && last.who === who) {
      last.children.push(e);
      last.title = e.text;
      last.at = e.at;
      if (RANK[e.tone] > RANK[last.tone]) last.tone = e.tone;
      continue;
    }
    out.push({ kind: me ? 'me' : 'ai', who: who || '나', title: e.text, at: e.at, tone: e.tone, children: [e] });
  }
  return out;
}

// 메신저처럼 보이기(v0.8.55 소유자 "채팅에 나는 오른쪽"): 승인·반려·자동 기록은 말이 아니라 상태 변화라 가운데 작은 알림으로 둔다.
// v0.8.59 소유자 "평가는 왜 채팅으로 뜸?": 채점 기록(timeline who '평가')은 누가 말한 게 아니라 상태 기록이라 가운데 알림으로
const SYSTEM_WHO = new Set(['자동', '자동 평가', '규칙', '평가']);
export function isSystemStep(s: Pick<ThreadStep, 'kind' | 'who' | 'title'>): boolean {
  if (SYSTEM_WHO.has(s.who)) return true;
  return s.kind === 'me' && (s.title.startsWith('✓') || / 반려/.test(s.title));
}

/** 한국 시간 날짜가 바뀌는 곳에 넣을 구분 글(같은 날이면 null) */
export function dayDivider(at: string, prevAt: string | null): string | null {
  const k = (x: string) => new Date(new Date(x).getTime() + 9 * 3600_000);
  const d = k(at);
  if (Number.isNaN(d.getTime())) return null;
  if (prevAt && k(prevAt).toISOString().slice(0, 10) === d.toISOString().slice(0, 10)) return null;
  const wd = '일월화수목금토'[d.getUTCDay()];
  return `${d.getUTCMonth() + 1}월 ${d.getUTCDate()}일 ${wd}요일`;
}

/** 기획 승인 카드에 바로 보이는 기획서 요약(v0.8.61 소유자 UI 점검 1번 "기획서를 안 보고도 승인돼요").
 *  질문·확인 질문 기획서는 승인할 내용이 아니라 null. 글은 화면에서 텍스트로만 보인다. */
export interface PlanBrief {
  revision: number;
  goal: string;
  scope: string;
  keep: string;
  done: string[];
}

const clip = (text: string, max: number) => {
  const t = text.replace(/\s+/g, ' ').trim();
  return t.length > max ? `${t.slice(0, max - 1)}…` : t;
};

export function planBrief(spec: Pick<TaskSpec, 'revision' | 'intent' | 'finalPrompt' | 'changeScope' | 'preserveConstraints' | 'testCriteria'> | null | undefined): PlanBrief | null {
  if (!spec || spec.intent === 'question' || spec.intent === 'ambiguous') return null;
  const done = spec.testCriteria
    .split('\n')
    .map((l) => l.replace(/^\s*(?:[-*•]|\d+[.)])\s*/, '').trim())
    .filter(Boolean);
  return {
    revision: spec.revision,
    goal: clip(spec.finalPrompt, 240),
    scope: clip(spec.changeScope, 120),
    keep: clip(spec.preserveConstraints, 120),
    done: [...done.slice(0, 4).map((l) => clip(l, 100)), ...(done.length > 4 ? [`외 ${done.length - 4}개`] : [])],
  };
}
