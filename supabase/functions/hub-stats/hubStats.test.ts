import { describe, expect, it } from 'vitest';
import { hubWhy, summarizeHubStats } from './hubStats';

describe('미니허브 통계 정리(v0.8.71)', () => {
  it('앱별로 AI 호출·오류·토큰을 더하고 많이 쓴 순으로', () => {
    const s = summarizeHubStats({
      since: '2026-12-01T00:00:00.000Z',
      usage: [
        { user: 'C', app: 'minilog', model: 'a', task: 'x', calls: 3, errors: 1, input_tokens: 100, output_tokens: 20 },
        { user: 'D', app: 'minilog', model: 'b', task: 'y', calls: 2, errors: 0, input_tokens: 10, output_tokens: 5 },
        { user: 'C', app: 'minially', calls: 9, errors: 0, input_tokens: 1, output_tokens: 1 },
      ],
      minoclaw: [{ user: 'C', play: 12, win: 2, scan: 1 }],
      mimoticon: [{ user: 'D', made: 1, exports: 4 }],
    });
    expect(s.since).toBe('2026-12-01T00:00:00.000Z');
    expect(s.ai).toEqual([
      { app: 'minially', calls: 9, errors: 0, tokens: 2 },
      { app: 'minilog', calls: 5, errors: 1, tokens: 135 },
    ]);
    expect(s.minoclaw).toEqual([{ user: 'C', play: 12, win: 2, scan: 1 }]);
    expect(s.mimoticon).toEqual([{ user: 'D', made: 1, exports: 4 }]);
  });
  it('이상한 값은 0·빈 목록으로, 이름의 꺾쇠 같은 글자는 뺀다', () => {
    const s = summarizeHubStats({ since: 'x', usage: [{ app: '<b>hub</b>', calls: -3, errors: 'a' }], minoclaw: 'no', mimoticon: [null] });
    expect(s.since).toBe('');
    expect(s.ai).toEqual([{ app: 'bhubb', calls: 0, errors: 0, tokens: 0 }]);
    expect(s.minoclaw).toEqual([]);
    expect(s.mimoticon).toEqual([]);
    expect(summarizeHubStats(null)).toEqual({ since: '', ai: [], minoclaw: [], mimoticon: [] });
  });
  it('오류 상태를 쉬운 말로', () => {
    expect(hubWhy(401)).toContain('MINIHUB_STATS_TOKEN');
    expect(hubWhy(503)).toContain('STATS_API_TOKEN');
    expect(hubWhy(500)).toBe('미니허브 오류 500');
  });
});
