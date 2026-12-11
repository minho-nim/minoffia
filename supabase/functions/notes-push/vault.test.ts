import { describe, expect, it } from 'vitest';
import * as ts from './vault';
// @ts-expect-error 스크립트(JS)
import * as js from '../../../scripts/vaultLayout.mjs';

const SAMPLES = [
  '미노피아/업무/2026-11-20 달력.md',
  '미니어리 (Minially)/버전/미니어리 v0.1.md',
  '미니허브 (MiniHub)/업무 목록.md',
  '미니허브/버전/미니허브 2026.12.md',
  '채팅/오늘 날씨 f135fe.md',
  '데일리/2026-11-20.md',
  '주간/2026-W47.md',
  '대화/2026-11-20.md',
  '자료/유튜브 짐코딩 abc.md',
  '자료/쿠팡 이츠 정리.md',
  '아이디어/2026-11-20 블로그.md',
  '결정/v0.8.md',
  '대시보드/업무.base',
  '스킬/분류/화면.md',
  '내 메모/여기에 메모하세요.md',
  '홈.md',
  '10 프로젝트/미노피아/미노피아.md',
];

describe('보관함 구조', () => {
  it('논리 경로 → 새 폴더', () => {
    expect(SAMPLES.map(ts.vaultPath)).toEqual([
      '10 프로젝트/미노피아/업무/2026-11-20 달력.md',
      '10 프로젝트/미니허브 (MiniHub)/미니어리/버전/미니어리 v0.1.md',
      '10 프로젝트/미니허브 (MiniHub)/업무 목록.md',
      '10 프로젝트/미니허브 (MiniHub)/버전/미니허브 2026.12.md',
      '50 기록/채팅/오늘 날씨 f135fe.md',
      '50 기록/데일리/2026-11-20.md',
      '50 기록/주간/2026-W47.md',
      '50 기록/대화/2026-11-20.md',
      '30 자료/유튜브/유튜브 짐코딩 abc.md',
      '30 자료/웹/쿠팡 이츠 정리.md',
      '30 자료/아이디어/2026-11-20 블로그.md',
      '10 프로젝트/미노피아/결정/v0.8.md',
      '90 대시보드/업무.base',
      '40 지식/스킬/분류/화면.md',
      '00 받은편지함/여기에 메모하세요.md',
      '홈.md',
      '10 프로젝트/미노피아/미노피아.md',
    ]);
  });

  it('경로 링크만 바꾸고 이름 링크·표 안 링크도 지킨다', () => {
    const text = '[[미노피아]] · [[미노피아/업무 목록|업무 목록]] · [[데일리/2026-11-20|11-20]] · | [[미노피아/지식\\|지식]] | ![[미노피아/업무/그림-r1.png]]';
    expect(ts.mapLinks(text)).toBe(
      '[[미노피아]] · [[10 프로젝트/미노피아/업무 목록|업무 목록]] · [[50 기록/데일리/2026-11-20|11-20]] · | [[10 프로젝트/미노피아/지식\\|지식]] | ![[10 프로젝트/미노피아/업무/그림-r1.png]]',
    );
    // 이미 새 구조면 그대로
    expect(ts.mapLinks('[[10 프로젝트/미노피아/위키|위키]]')).toBe('[[10 프로젝트/미노피아/위키|위키]]');
  });

  it('스크립트(JS)와 서버 함수(TS)가 같다', () => {
    expect(SAMPLES.map(js.vaultPath)).toEqual(SAMPLES.map(ts.vaultPath));
    const text = '[[미노피아/업무 목록|a]] [[자료/유튜브 x|b]] [[미니어리 (Minially)/미니어리 (Minially)]]';
    expect(js.mapLinks(text)).toBe(ts.mapLinks(text));
    expect(js.SUB_PROJECTS).toEqual(ts.SUB_PROJECTS);
    expect(js.WIKI_SKIP).toEqual(ts.WIKI_SKIP);
  });

  it('위키에 보내지 않는 프로젝트(시험용·아카이브에 없는 것)', () => {
    expect(ts.skipPath('테스트Repo/채팅/ㅎㅇ 381f0d.md')).toBe(true);
    expect(ts.skipPath('2048 Puzzle Billiards/버전/v1.md')).toBe(true);
    expect(ts.skipPath('미노피아/업무/a.md')).toBe(false);
    expect(ts.skipPath('채팅/ㅎㅇ 381f0d.md')).toBe(false);
    expect(js.skipPath('TestRepo/위키.md')).toBe(true);
  });
});

describe('보내지 않는 프로젝트로 가는 링크 줄 빼기(v0.8.46)', () => {
  const note = [
    '# 2026-12-10',
    '- 업무 접수: [[테스트Repo/업무/2026-12-10 회의 메모.|회의 메모]] (테스트Repo)',
    '- 업무 접수: [[미노피아/업무/2026-12-10 달력|달력]] (미노피아)',
    '| 테스트Repo | [[테스트Repo/업무 목록\\|업무]] | [[테스트Repo/지식\\|지식]] |',
    '| 미노피아 | [[미노피아/업무 목록\\|업무]] |',
    '- 쓴 곳: [[2048 Puzzle Billiards/업무/2026-11-01 공|공]]',
    '- 쓴 업무: [[테스트Repo/업무/2026-11-16 띠|띠]] · [[MinSnakey/업무/2026-11-20 뱀|뱀]] · [[TestRepo/업무/x|x]]',
    '테스트Repo라는 글자만 있는 줄은 그대로',
  ].join('\n');
  it('시험용 프로젝트 링크만 빼고, 다른 링크가 안 남은 줄은 통째로 뺀다(두 복사본 같게)', () => {
    const want = [
      '# 2026-12-10',
      '- 업무 접수: [[미노피아/업무/2026-12-10 달력|달력]] (미노피아)',
      '| 미노피아 | [[미노피아/업무 목록\\|업무]] |',
      '- 쓴 업무: [[MinSnakey/업무/2026-11-20 뱀|뱀]]',
      '테스트Repo라는 글자만 있는 줄은 그대로',
    ].join('\n');
    expect(ts.dropSkippedLinks(note)).toBe(want);
    expect(js.dropSkippedLinks(note)).toBe(want);
  });
  it('보통 문장은 지우지 않고 링크만 글자로 바꾸며, 그림 넣기(!)도 같이 뺀다(v0.8.47 코드 리뷰)', () => {
    const note = [
      '오늘 [[테스트Repo/업무/x|시험 업무]]로 시험한 뒤 배포 준비를 마쳤다',
      '참고: [[TestRepo/업무 목록\\|업무]]와 [[MINIGLASS/지식]]',
      '- 그림: ![[테스트Repo/업무/a.png]] · [[미노피아/업무/b|b]]',
    ].join('\n');
    const want = [
      '오늘 시험 업무로 시험한 뒤 배포 준비를 마쳤다',
      '참고: 업무와 지식',
      '- 그림: [[미노피아/업무/b|b]]',
    ].join('\n');
    expect(ts.dropSkippedLinks(note)).toBe(want);
    expect(js.dropSkippedLinks(note)).toBe(want);
  });
});
