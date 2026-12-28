import { describe, expect, it } from 'vitest';
import { skillPickRule, suggestSkills } from './skillPick';

describe('개발 스킬 고르기(v0.7.0)', () => {
  const installed = ['ui-check', 'frontend-ui-engineering', 'db-security-check', 'security-and-hardening', 'debugging-and-error-recovery', 'repo-map'];
  it('업무 글로 저장소에 있는 스킬만 추천', () => {
    expect(suggestSkills('로그인 버튼이 휴대폰에서 안 돼요', installed)).toEqual(['debugging-and-error-recovery', 'ui-check', 'frontend-ui-engineering', 'db-security-check']);
    expect(suggestSkills('README 한 줄 추가', installed)).toEqual([]);
    expect(suggestSkills('화면 디자인 다듬기', ['ui-check'])).toEqual(['ui-check']);
  });
  it('고른 스킬은 지시서 규칙 한 줄, 이상한 이름은 뺀다', () => {
    expect(skillPickRule([])).toEqual([]);
    expect(skillPickRule(undefined)).toEqual([]);
    const r = skillPickRule(['ui-check', 'Bad Name', 'ui-check']);
    expect(r).toHaveLength(1);
    expect(r[0]).toContain('소유자가 이 업무에 고른 스킬: ui-check —');
  });
});

describe('게임 스킬 추천(v0.7.46)', () => {
  const installed = ['game-design', 'game-gameplay', 'game-ui', 'game-qa', 'game-debug', 'ui-check', 'debugging-and-error-recovery'];
  it('게임 업무면 게임 스킬을 먼저', () => {
    expect(suggestSkills('MinSnakey 레벨 난이도 올려 줘', installed)).toEqual(['game-design', 'game-gameplay', 'game-ui', 'game-qa']);
    expect(suggestSkills('게임이 휴대폰에서 끊겨', installed)[0]).toBe('game-debug');
  });
  it('게임 스킬이 없는 저장소면 추천하지 않는다', () => {
    expect(suggestSkills('게임 점수판 버튼 고쳐', ['ui-check', 'debugging-and-error-recovery'])).toEqual(['debugging-and-error-recovery', 'ui-check']);
  });
});

describe('게임 손맛·그림·대화·저장 스킬 추천(v0.8.66)', () => {
  const g = ['game-feel', 'create-game-assets', 'dialogue-systems', 'save-systems', 'game-design', 'game-gameplay', 'game-ui', 'game-qa'];
  it('말에 맞는 게임 스킬을 먼저', () => {
    expect(suggestSkills('공 맞을 때 타격감이 없어, 화면 흔들림 넣어', g)[0]).toBe('game-feel');
    expect(suggestSkills('캐릭터 스프라이트 픽셀아트로 바꿔', g)[0]).toBe('create-game-assets');
    expect(suggestSkills('NPC 대사에 선택지 넣어', g)[0]).toBe('dialogue-systems');
    expect(suggestSkills('게임 이어하기 버튼과 자동 저장', g)[0]).toBe('save-systems');
  });
  it('저장소·채팅 같은 말에는 게임 저장·대화 스킬을 붙이지 않는다', () => {
    expect(suggestSkills('새 저장소 만들고 채팅 대화 목록 고쳐', g)).not.toContain('save-systems');
    expect(suggestSkills('새 저장소 만들고 채팅 대화 목록 고쳐', g)).not.toContain('dialogue-systems');
  });
});

describe('화면·게임·보안 새 스킬 추천(v0.7.48)', () => {
  const all = ['hallmark', 'impeccable', 'unslop', 'emil-design-eng', 'web-design-guidelines', 'ui-check', 'frontend-ui-engineering', 'security-audit', 'game-balance', 'game-playtest', 'game-design', 'game-gameplay', 'game-ui', 'game-qa'];
  it('새 화면이면 hallmark, 움직임이면 emil, 접근성이면 규칙 점검', () => {
    expect(suggestSkills('랜딩 새 페이지 만들어 줘', all)[0]).toBe('hallmark');
    expect(suggestSkills('팝업 열릴 때 애니메이션 다듬어', all)).toContain('emil-design-eng');
    expect(suggestSkills('버튼 접근성 키보드 점검', all)).toContain('web-design-guidelines');
  });
  it('게임 밸런스·플레이 기록', () => {
    expect(suggestSkills('MinSnakey 난이도가 너무 어려워', all)[0]).toBe('game-balance');
    expect(suggestSkills('게임 해 보니 첫 판이 헷갈려, 플레이 테스트 정리', all)[0]).toBe('game-playtest');
  });
  it('깊은 보안 감사는 요청할 때만', () => {
    expect(suggestSkills('로그인 권한 고쳐', all)).not.toContain('security-audit');
    expect(suggestSkills('전체 보안 감사 해 줘', all)).toContain('security-audit');
  });
});

describe('한국어 윤문·디자인 참고 추천(v0.7.49)', () => {
  const all = ['humanize-korean', 'design-reference', 'hallmark', 'ui-check', 'frontend-ui-engineering', 'impeccable', 'unslop'];
  it('README·포트폴리오·윤문이면 humanize-korean', () => {
    expect(suggestSkills('포트폴리오 소개 글 윤문해 줘', all)).toContain('humanize-korean');
    expect(suggestSkills('README 번역투 고쳐', all)).toContain('humanize-korean');
  });
  it('"○○ 느낌으로" 디자인이면 design-reference', () => {
    expect(suggestSkills('리니어 느낌으로 새 화면 디자인', all)).toContain('design-reference');
    expect(suggestSkills('버튼 색 고쳐', all)).not.toContain('design-reference');
  });
});

describe('새로 넣은 스킬 추천(v0.8.43)', () => {
  const all = ['diagram-design', 'last30days', 'receiving-code-review', 'test-driven-development', 'code-graph', 'debugging-and-error-recovery'];
  it('도표·최근 반응·리뷰 의견·새 기능', () => {
    expect(suggestSkills('로그인 순서를 시퀀스 도표로 그려 줘', all)).toContain('diagram-design');
    expect(suggestSkills('요즘 반응 어떤지 모아 줘', all)).toContain('last30days');
    expect(suggestSkills('PR 리뷰 의견 반영해', all)).toContain('receiving-code-review');
    expect(suggestSkills('검색 새 기능 추가', all)).toContain('test-driven-development');
  });
  it('저장소에 없으면 추천하지 않는다', () => {
    expect(suggestSkills('구조도 그려 줘', ['code-graph'])).not.toContain('diagram-design');
  });
});

describe('화면 맥락 먼저(v0.8.45)', () => {
  const all = ['screen-context', 'hallmark', 'impeccable', 'ui-check', 'frontend-ui-engineering'];
  it('새 화면·화면 개선이면 screen-context를 화면 스킬보다 먼저', () => {
    expect(suggestSkills('랜딩 새 페이지 만들어 줘', all).slice(0, 2)).toEqual(['screen-context', 'hallmark']);
    expect(suggestSkills('설정 화면 UI 개선해 줘', all)[0]).toBe('screen-context');
  });
  it('작은 화면 수정이나 스킬이 없는 저장소면 추천하지 않는다', () => {
    expect(suggestSkills('버튼 글자 하나 고쳐', all)).not.toContain('screen-context');
    expect(suggestSkills('랜딩 새 페이지 만들어 줘', ['hallmark'])).toEqual(['hallmark']);
  });
});

describe('버전 스킬 추천(v0.8.60)', () => {
  it('버전·변경 기록 업무면 version-bump, 아니면 추천하지 않는다', () => {
    expect(suggestSkills('앱 버전 올려 주고 변경 기록 써 줘', ['version-bump'])).toEqual(['version-bump']);
    expect(suggestSkills('README 새 소식 한 줄', ['version-bump', 'humanize-korean'])).toContain('version-bump');
    expect(suggestSkills('로그인 버튼 색 바꿔', ['version-bump'])).toEqual([]);
  });
  it('새 앱 올리기·미니허브 하위 앱·미노팩에 넣기면 cloudflare-app-deploy를 먼저(v0.8.70)', () => {
    const k = ['cloudflare-app-deploy', 'game-design', 'screen-context', 'ui-check', 'debugging-and-error-recovery'];
    expect(suggestSkills('새 게임 앱 클라우드플레어로 올려줘', k)[0]).toBe('cloudflare-app-deploy');
    expect(suggestSkills('미니허브 하위 앱 새로 만들자', k)[0]).toBe('cloudflare-app-deploy');
    expect(suggestSkills('이 앱 미노팩에 넣어줘', k)[0]).toBe('cloudflare-app-deploy');
    expect(suggestSkills('앱 배포 후 버튼이 안 눌려', k)).not.toContain('cloudflare-app-deploy');
    expect(suggestSkills('클라우드플레어로 올려', ['ui-check'])).not.toContain('cloudflare-app-deploy');
  });
});

describe('새로 들어온 스킬 추천(v0.8.72)', () => {
  const k = ['minlab-add-app', 'apple-design', 'unity-director', 'game-bosses', 'game-action-2d', 'pixel-game', 'animated-pixel-backgrounds', 'pixelcore', 'game-design', 'ui-check'];
  it('말에 맞는 새 스킬을 먼저', () => {
    expect(suggestSkills('이 게임 민랩 장비실에 등록해줘', k)[0]).toBe('minlab-add-app');
    expect(suggestSkills('설정 화면을 애플 스타일로', k)[0]).toBe('apple-design');
    expect(suggestSkills('유니티에서 주민이 식당 찾아가게', k)[0]).toBe('unity-director');
    expect(suggestSkills('보스 패턴 하나 더', k)[0]).toBe('game-bosses');
    expect(suggestSkills('2D 액션 공격 모션 다듬기', k)[0]).toBe('game-action-2d');
    expect(suggestSkills('픽셀 게임 점프', k)[0]).toBe('pixel-game');
    expect(suggestSkills('뒤에 흐르는 배경 넣어줘', k)[0]).toBe('animated-pixel-backgrounds');
    expect(suggestSkills('픽셀 아트에 빛 들어오게', k)[0]).toBe('pixelcore');
  });
  it('저장소에 없거나 상관없는 말이면 추천하지 않는다', () => {
    expect(suggestSkills('유니티로 옮기자', ['ui-check'])).not.toContain('unity-director');
    expect(suggestSkills('로그인 버튼 색 바꿔', k)).not.toContain('apple-design');
    expect(suggestSkills('장비실 사진 바꿔', k)).not.toContain('minlab-add-app');
  });
});
