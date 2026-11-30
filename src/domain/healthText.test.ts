import { describe, expect, it } from 'vitest';
import { appMapKinds, fixRequest, koIssue, parseAppMap, parseHealth } from './healthText';
import { checkAllSummary, checkTargets, evidenceBuckets } from './healthText';

describe('앱 점검 결과(v0.5.53)', () => {
  it('종류별로 한국어로 바꾸고 모르는 종류는 원문', () => {
    expect(koIssue({ kind: 'large-file', severity: 'low', title: '3 files are very large', detail: 'x', items: [] })).toMatchObject({ title: '너무 큰 파일이 있어요', severity: '사소' });
    expect(koIssue({ kind: 'new-kind', severity: 'high', title: 'Something', detail: 'd', items: [] })).toEqual({ title: 'Something', detail: 'd', severity: '중요' });
  });
  it('모양이 이상하면 버리고, 맞으면 정리한다', () => {
    expect(parseHealth(null)).toBeNull();
    expect(parseHealth({ checkedAt: 'x' })).toBeNull();
    const r = parseHealth({ checkedAt: '2026-11-08T00:00:00Z', head: 'abc', files: 10, summary: { high: 1, medium: -2, low: 'x' }, issues: [{ kind: 'secret', severity: 'high', title: 't', detail: 'd', items: ['a.ts', 3] }, 5] });
    expect(r).toMatchObject({ summary: { high: 1, medium: 0, low: 0 }, issues: [{ kind: 'secret', items: ['a.ts', '3'] }] });
  });
});

describe('스킬 모음 저장소 지도(v0.6.70)', () => {
  it('by=skill이면 칸을 스킬 분류로 두고 모르는 분류는 기타로', () => {
    const m = parseAppMap({ summary: 's', by: 'skill', parts: [{ name: '버그 고치기', kind: '시험·점검', what: 'x', folder: '.claude/skills/a', files: [] }, { name: 'b', kind: '화면', what: '', folder: '', files: [] }] });
    expect(m?.by).toBe('skill');
    expect(m?.parts.map((p) => p.kind)).toEqual(['시험·점검', '기타']);
    expect(appMapKinds(m!)).toContain('화면·디자인');
  });
  it('앱 지도는 그대로(화면·기능·서버…)', () => {
    const m = parseAppMap({ summary: '', by: 'ai', parts: [{ name: 'a', kind: '시험·점검', what: '', folder: '', files: [] }] });
    expect(m?.parts[0].kind).toBe('기능');
    expect(appMapKinds(m!)).toEqual(['화면', '기능', '서버', '데이터', '설정']);
  });
});

describe('점검 고치기 요청(v0.6.95)', () => {
  const a = { kind: 'x', severity: 'high', title: 'Secret leak', detail: '열쇠가 보여요', items: Array.from({ length: 12 }, (_, i) => `f${i}.ts`) };
  const b = { kind: 'y', severity: 'low', title: 'Big file', detail: '큼', items: [] };
  it('하나면 설명까지, 대상은 10개까지', () => {
    const t = fixRequest([a]);
    expect(t).toContain('점검에서 나온 문제를 고쳐줘.');
    expect(t).toContain('f9.ts 외 2개');
    expect(t).not.toContain('f10.ts');
  });
  it('여러 개면 목록으로, 없으면 빈 글', () => {
    expect(fixRequest([a, b]).split('\n')).toHaveLength(3);
    expect(fixRequest([])).toBe('');
  });
});

describe('근거 바구니(v0.8.33)', () => {
  it('바로 보이는 사실은 확인, 패턴으로 찾은 건 추정, 중요한 것부터; 못 본 것은 늘 있음', () => {
    const i = (kind: string, severity: string) => ({ kind, severity, title: kind, detail: '', items: [] });
    const b = evidenceBuckets([i('unused-file', 'low'), i('secret', 'high'), i('large-file', 'medium'), i('env-file', 'high')]);
    expect(b.sure.map((x) => x.kind)).toEqual(['env-file', 'large-file']);
    expect(b.guess.map((x) => x.kind)).toEqual(['secret', 'unused-file']);
    expect(b.unseen.length).toBeGreaterThan(0);
  });
});

describe('전체 다시 점검(v0.8.34)', () => {
  it('저장소가 있는 진짜 프로젝트만, MinLab은 빼고', () => {
    const t = checkTargets([
      { id: 'a', repo: 'minho-nim/minoffia' },
      { id: 'b', repo: '' },
      { id: 'c', repo: 'minho-nim/MinLab' },
      { id: 'd', repo: 'x/y', sample: true },
      { id: 'e', repo: 'not a repo' },
    ]);
    expect(t.map((p) => p.id)).toEqual(['a']);
  });
  it('결과 한 줄', () => {
    expect(checkAllSummary({ started: ['A', 'B'], same: ['C'], failed: [] })).toBe('점검 시작 2개 · 코드가 그대로라 건너뜀 1개. 2~5분 뒤 프로젝트마다 결과가 보여요.');
    expect(checkAllSummary({ started: [], same: ['C'], failed: [{ name: 'D', error: '연결된 GitHub 저장소가 없는 프로젝트예요.' }] })).toContain('못 함 1개(D:');
  });
});

