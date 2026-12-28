// 개발 스킬 고르기(v0.7.0, 소유자 "개발할 때 스킬을 쓸까요? 물어보고, 대화에서 고르면 그걸 참고해서 시작"):
// 업무 글에서 규칙으로 알맞은 스킬을 추천하고(AI 호출 없음), 소유자가 고른 스킬은 지시서 규칙에 한 줄로 넣는다.
// skillPickRule은 서버 함수(codex-linear·dispatch-claude-dev)의 skillPick.ts에 그대로 복사돼 있다(같은지는 시험이 확인).

/** 글에 이런 말이 있으면 이 스킬을 추천(앞쪽이 먼저) */
export const SKILL_HINTS: [RegExp, string[]][] = [
  // v0.8.70 소유자 '앱 올리는 방법 스킬(미니허브 하위 앱·미노팩 소개)': 새 앱 올리기·하위 앱 붙이기·미노팩에 넣기면 cloudflare-app-deploy를 맨 앞에
  [/클라우드\s?플레어|cloudflare|pages\.dev|새\s?(앱|사이트)\S*\s?(배포|올려|올리)|깃허브\s?페이지\S*\s?(옮|이사)|하위\s?앱\S*\s?(붙|추가|새로|만들)|미노팩\S*\s?(에\s?)?(넣|추가|올려)/i, ['cloudflare-app-deploy']],
  // v0.8.72 소유자 '전부(업데이트 안 된 곳 고치기)': 스킬 모음에 새로 들어온 스킬(MinLab 장비실·애플 스타일·유니티·2D 액션·보스전·픽셀)
  [/(민랩|minlab|장비실)\S*\s?(에\s?)?(등록|넣|추가|올려|올리)/i, ['minlab-add-app']],
  [/애플\s?(스타일|느낌|디자인)|아이폰\s?(스타일|느낌)|\bhig\b|liquid\s?glass/i, ['apple-design']],
  [/유니티|unity|monobehaviour|프리팹|prefab|scriptableobject/i, ['unity-director']],
  [/보스\s?(전|패턴|싸움|페이즈)|보스전/i, ['game-bosses']],
  [/2d\s?액션|횡\s?스크롤|플랫포머|콤보|공격\s?(모션|이펙트)|타격\s?이펙트/i, ['game-action-2d']],
  [/픽셀\s?(액션|게임)/i, ['pixel-game']],
  [/(움직이는|흐르는)\s?배경|패럴랙스|배경\s?(애니메이션|움직)/i, ['animated-pixel-backgrounds']],
  [/pixelcore|픽셀\s?아트\S*\s?(빛|조명|그림자)|(빛|조명|그림자)\S*\s?픽셀\s?아트/i, ['pixelcore']],
  // 게임(v0.7.46 소유자 "게임 관련으로 묶어서"): 게임 업무면 게임 스킬을 먼저(그 저장소에 들어 있을 때만 추천됨)
  [/(게임|플레이).*(느려|끊겨|프레임|fps|빈\s?화면)|(느려|끊겨|프레임|fps).*(게임|플레이)/i, ['game-debug']],
  // v0.7.48 게임 밸런스·플레이 기록: 숫자·난이도 이야기면 밸런스, 해 본 소감·플레이 테스트면 기록 정리를 먼저
  [/밸런스|난이도|너무\s?(쉬|어려)|점수.*(불어|너무|안\s?올라)/i, ['game-balance']],
  [/플레이\s?테스트|(게임|플레이).*(해\s?보니|해\s?봤|소감|후기)/i, ['game-playtest']],
  // v0.8.66 소유자 'ㅇㅇ(게임 스킬 4개 넣기)': 손맛·그림·대화·저장 이야기면 그 스킬을 먼저
  [/손맛|타격감|화면\s?흔들|히트\s?스톱|juice/i, ['game-feel']],
  [/스프라이트|픽셀\s?아트|타일\s?셋|게임\s?(그림|에셋|아트)|에셋/i, ['create-game-assets']],
  [/npc|대사|선택지|(갈림|분기)\s?대화|대화\s?(트리|분기)|\.ink\b|\.yarn\b/i, ['dialogue-systems']],
  [/세이브|이어\s?하기|자동\s?저장|저장\s?(칸|슬롯|파일|데이터)|(게임|진행)\S*\s?저장|불러오기/i, ['save-systems']],
  [/게임|레벨|스테이지|난이도|밸런스|플레이어|보스|아이템|조작감|손맛|hud|점수판|three\.?js/i, ['game-design', 'game-gameplay', 'game-ui', 'game-qa']],
  [/버그|오류|에러|안\s?돼|안\s?됨|깨[져지졌]|실패|고쳐|문제/i, ['debugging-and-error-recovery']],
  // v0.8.45 소유자 "새 앱·UI 개선 때 맥락부터": 새 화면·화면 개선이면 맥락 카드(PRODUCT.md)를 먼저 확인·작성하는 screen-context를 화면 스킬보다 앞에
  [/새\s?(앱|화면|페이지)|랜딩|처음부터.*(화면|디자인)|(화면|ui|디자인)\s?(개선|리디자인|다시\s?만들|새로)/i, ['screen-context']],
  // v0.7.48 소유자 "AI 느낌 나는 UI는 싫어": 새 화면은 hallmark, 움직임은 emil-design-eng, 규칙 점검은 web-design-guidelines
  [/새\s?(화면|페이지)|랜딩|처음부터.*(화면|디자인)|홈\s?화면.*(만들|새로)/i, ['hallmark']],
  [/애니메이션|움직임|전환|모션|눌림|손맛/i, ['emil-design-eng']],
  [/접근성|키보드|라벨|화면\s?(검토|점검)|ui\s?(검토|리뷰)/i, ['web-design-guidelines']],
  // v0.7.49 "○○ 느낌으로·디자인 기준"이면 유명 서비스 디자인 참고(구조만, 흉내 금지)
  [/(느낌|스타일|처럼).*(디자인|화면|만들)|디자인\s?기준|design\.md/i, ['design-reference']],
  [/화면|버튼|디자인|레이아웃|색|글꼴|모바일|휴대폰|페이지|ui|css|스타일|팝업|탭/i, ['ui-check', 'frontend-ui-engineering']],
  [/디자인|예쁘|다듬|개성|ai\s?티|뻔한/i, ['impeccable', 'unslop']],
  // v0.7.49 한국어 글 다듬기: README·포트폴리오·안내문·문구 윤문
  [/윤문|ai\s?티.*(글|문장|문구)|번역투|readme|포트폴리오|안내\s?문|자연스럽게.*(글|문장|문구)/i, ['humanize-korean']],
  // 깊은 보안 감사는 소유자가 요청할 때만(토큰을 많이 씀)
  [/보안\s?감사|취약점\s?(전체|전부|점검)|침투\s?(시험|테스트)/i, ['security-audit']],
  [/db|테이블|마이그레이션|supabase|rls|로그인|권한|토큰|결제|비밀/i, ['db-security-check', 'security-and-hardening']],
  // v0.8.43(2026-12-10 소유자 승인): 새로 넣은 스킬(도표·최근 반응·계획·리뷰 받기·시험 먼저)
  [/도표|다이어그램|구조도|순서도|시퀀스|간트|플로차트|diagram/i, ['diagram-design']],
  [/요즘\s?반응|최근\s?(30일|한\s?달|이슈|반응)|사람들\s?반응|트렌드/i, ['last30days']],
  [/리뷰\s?(의견|댓글|지적)|검토\s?의견/i, ['receiving-code-review']],
  [/새\s?기능|기능\s?(추가|만들)|구현/i, ['test-driven-development']],
  [/여러\s?파일|구조|리팩|전체|정리|옮기/i, ['code-graph']],
  [/지도|floorplan|설계도/i, ['floorplan']],
  // v0.8.60 소유자 'ㄱㄱ(버전 스킬 넣기)': 버전·변경 기록·새 소식 업무면 version-bump
  [/버전\s?(올려|올리|정보|번호|표시)|변경\s?기록|changelog|릴리스\s?노트|새\s?소식/i, ['version-bump']],
  [/브라우저|스크린샷|자동\s?조작|크롤/i, ['agent-browser']],
  [/스킬.*(찾|있어)/, ['find-skills']],
  [/스킬.*(만들|고쳐|시험)/, ['skill-creator']],
];

/** 업무 글로 추천 스킬(저장소에 들어 있는 것만, 4개까지) */
export function suggestSkills(text: string, installed: string[]): string[] {
  const out: string[] = [];
  for (const [re, names] of SKILL_HINTS) if (re.test(text)) for (const n of names) if (!out.includes(n) && (!installed.length || installed.includes(n))) out.push(n);
  return out.slice(0, 4);
}

/** 소유자가 고른 스킬 → 지시서 규칙 한 줄(없으면 빈 목록) */
export function skillPickRule(skills: string[] | null | undefined): string[] {
  const list = [...new Set((skills ?? []).filter((n) => /^[a-z0-9][a-z0-9-]{0,63}$/.test(n)))].slice(0, 12);
  return list.length ? [`소유자가 이 업무에 고른 스킬: ${list.join(', ')} — 시작할 때 이 스킬의 SKILL.md 절차를 먼저 따르고, 결과의 "쓴 스킬:" 줄에 적는다.`] : [];
}
