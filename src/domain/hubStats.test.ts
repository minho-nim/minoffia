import { describe, expect, it } from 'vitest';
import { hubAppLabel, parseHubStats } from './hubStats';

describe('미니허브 통계 화면용(v0.8.71)', () => {
  it('연결 전이면 이유만', () => {
    const r = parseHubStats({ ok: false, why: '토큰이 아직 없어요.' });
    expect(r.ok).toBe(false);
    expect(r.why).toBe('토큰이 아직 없어요.');
    expect(parseHubStats({}).why).toBe('미니허브 통계를 읽지 못했어요.');
  });
  it('숫자를 다시 확인한다(음수·글자는 0)', () => {
    const r = parseHubStats({ ok: true, since: '2026-12-01T00:00:00.000Z', ai: [{ app: 'minilog', calls: 5, errors: -1, tokens: 'x' }], minoclaw: [{ user: 'C', play: 3, win: 1, scan: 0 }], mimoticon: 'no' });
    expect(r).toEqual({ ok: true, since: '2026-12-01T00:00:00.000Z', ai: [{ app: 'minilog', calls: 5, errors: 0, tokens: 0 }], minoclaw: [{ user: 'C', play: 3, win: 1, scan: 0 }], mimoticon: [] });
  });
  it('앱 폴더 이름을 화면 이름으로', () => {
    expect(hubAppLabel('mini-log')).toBe('미니로그');
    expect(hubAppLabel('minially')).toBe('미니어리');
    expect(hubAppLabel('etc')).toBe('etc');
  });
});
