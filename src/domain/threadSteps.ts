// 업무 = 대화 한 줄기(v0.8.49, 시안 A 조각 2): 업무 기록(taskTimeline)을 대화처럼 보이게 묶는다.
// 같은 AI가 연달아 남긴 줄은 한 단계로 접고(펼치면 원래 줄), 사람(나)이 한 일은 하나씩 둔다. AI 호출 없음.
import type { TimelineEvent, TimelineTone } from './timeline';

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
