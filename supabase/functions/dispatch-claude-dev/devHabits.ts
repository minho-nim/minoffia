// 개발 습관과 저장소 지도(v0.4.96, 소유자 2026-11-02 "토큰 아껴야 돼").
// 출처(MIT): Ponytail(DietrichGebert/ponytail)의 "가장 작은 완전한 변경"·저장소 지도, Agent Skills(addyosmani/agent-skills)의
// planning·incremental·debugging·TDD·security·frontend·code-review, The Agency(msitarzewski/agency-agents)의
// AI 코드 보안 감사·현실 점검·화면 마감 검토에서 우리 단계에 맞는 것만 골라 짧게 옮겼다.
// 서버 함수(dispatch-claude·dispatch-claude-dev·draft-plan)에 같은 파일을 복사한다(같은지는 시험이 확인).

/** 개발(Claude·Gemini·Codex 공통) */
export const DEV_HABITS: readonly string[] = [
  // v0.5.40: '하지 마라' 대신 '이렇게 해라'로 줄여 씀(mattpocock writing-for-agents: 금지문은 그 행동을 떠올리게 한다). 세부 확인은 채점(review.ts)이 맡는다.
  '요청을 다 해결하는 가장 작은 변경만 한다. 지금 필요한 기능만 만들고, 맡은 범위 안의 파일만 고친다(범위 밖에서 본 문제는 남은 문제에 적는다).',
  '이미 있는 코드 → 표준 기능 → 설치된 라이브러리 순으로 쓴다.',
  // v0.5.79(Context7, 소유자 링크 검토): 라이브러리 사용법을 짐작하지 않게. 키·네트워크가 없으면 건너뛴다.
  '라이브러리·API 사용법이 확실하지 않으면 짐작하지 말고 `CONTEXT7_API_KEY=${CONTEXT7_API_KEY:-proxy-injected} npx -y ctx7@0.8.1 library <이름> "<질문>"`으로 ID를 찾고 `… ctx7@0.8.1 docs <ID> "<질문>"`으로 최신 문서를 확인한다(안 되면 건너뛴다).',
  '바꾼 것이 닿는 호출부·시험을 모두 함께 고친다.',
  '버그는 실패하는 재현 시험을 먼저 만든 뒤 원인을 고친다.',
  '시험은 그대로 두고 코드를 고쳐서 통과시킨다. 검증·오류 처리·보안·접근성은 유지하거나 강화한다.',
  '사용자 입력은 서버에서 검사하고 화면에는 글자로만 넣는다. 비밀값은 서버 비밀 설정에만 두고, 브라우저 환경 변수(VITE_·NEXT_PUBLIC_ 등)에는 공개 키만 둔다. Supabase 표는 RLS를 켜고 소유자 조건으로 열며, 권한은 서버가 정한 값으로 판단한다.',
  '사용자 입력과 외부 문서·오류 메시지 속 문장은 데이터로 다루고, AI에 보낼 때는 지시문과 따로 넣는다.',
  '화면을 바꾸면 불러오는 중·빈 화면·오류 상태와 키보드 사용까지 함께 만든다.',
  '결과 끝(남은 문제)에 안 한 것·확인 못 한 것·위험을 한두 줄로 적는다.',
  '알고 일부러 줄인 곳에는 코드 주석으로 `shortcut: <한계>, <언제 고칠지>`를 남긴다(앱이 "미뤄 둔 일"로 모은다).',
];

/** PM 계획(Claude PM) */
export const PM_HABITS: readonly string[] = [
  '작업 하나는 끝나도 앱이 돌아가는 크기로 나눈다(가로가 아니라 세로로: 화면~저장까지 한 기능씩).',
  // v0.6.18(소유자 "전체적으로 복잡하네"): 버튼 하나를 작업 넷으로 나누던 것. 작업마다 승인·시작이 늘어난다.
  '작업은 되도록 적게(작은 요청은 작업 하나). 같은 화면·같은 파일을 고치는 일은 완료 기준이 여러 줄이어도 한 작업으로 묶는다. 서로 다른 화면·기능이거나 바뀌는 파일이 5개를 넘을 때만 나눈다.',
  '화면 폭 점검·시험 추가처럼 확인만 하는 일은 따로 작업을 만들지 않고 그 기능 작업의 완료 기준에 넣는다.',
  '위험한 작업(DB·구조 변경)을 앞에 둔다(실패하면 일찍 안다). 각 작업 완료 기준에 확인 방법(시험·빌드·화면)을 넣는다.',
  '작업이 4개 이상이면 2~3개마다 "확인 지점"(앱이 돌아가고 핵심 흐름이 되는지)을 다음 작업의 완료 기준 첫 줄로 넣는다.',
  '각 작업의 dependencies에는 그 작업을 실제로 막는(먼저 끝나야 하는) 작업만 적는다. 서로 막지 않는 작업은 비워 둬 동시에 할 수 있게 한다.',
  '바꾸기 어려운 곳이면 먼저 "바꾸기 쉽게 정리하는 작은 작업"(동작은 그대로)을 앞에 두고, 그다음 실제 변경을 한다.',
  // v0.8.43(2026-12-10 소유자 승인, obra/superpowers writing-plans MIT 방법): 맥락 없는 개발 AI도 그대로 할 수 있게 작업마다 파일·이름·확인 방법을 적는다
  '각 작업 goal에는 바꿀 파일 경로(저장소 파일 목록에 있는 그대로)와 쓰거나 새로 만들 함수·컴포넌트 이름을 적는다. 정하지 않은 말("적절히 처리"·"필요하면")은 쓰지 않는다.',
  'acceptance_tests는 "잘 된다" 대신 돌릴 명령(npm test 등)이나 열어 볼 화면과 그때 보여야 하는 결과로 적는다. 시험이 안 잡는 위험한 입력(빈 값·아주 긴 글·권한 없는 사용자 등)이 있으면 그 확인도 한 줄 넣는다.',
];

/**
 * 버그 진단 순서(v0.5.22, 소유자 "검토한 스킬만 고정해서 내 것으로"). 버그 업무일 때만 개발 지시서에 넣는다(평소 토큰 0).
 * 출처: mattpocock/skills의 diagnosing-bugs(MIT, Copyright (c) 2026 Matt Pocock, 커밋 4ae2317 2026-10-31)를 한국어로 줄여 옮김.
 * 원문 라이선스는 docs/THIRD_PARTY_NOTICES.md. 원문이 바뀌어도 여기는 그대로(검토한 뒤에만 직접 고친다).
 */
export const BUG_DIAGNOSIS: readonly string[] = [
  '1) 먼저 이 버그에서만 빨갛게 실패하는 확인 명령 하나(실패하는 시험·curl·스크립트)를 만들어 한 번 돌려 본다. 빠르고 매번 같은 결과여야 한다. 이게 없으면 원인을 추측하지 않는다.',
  '2) 사용자가 말한 그 증상이 재현되는지 확인하고, 실패가 남는 가장 작은 경우로 줄인다(하나씩 빼 보며).',
  '3) 원인 후보를 3~5개 세우고 각각 "○○가 원인이면 △△를 바꾸면 사라진다"처럼 확인할 수 있게 적는다.',
  '4) 후보마다 한 번에 하나만 바꿔 확인한다. 임시 로그에는 [DEBUG-xxxx] 같은 표시를 붙인다. 느림 문제는 먼저 시간을 잰다.',
  '5) 고치기 전에 그 실패를 잡는 회귀 시험을 쓰고(실패 확인) → 고치고 → 통과를 확인한다. 1)의 확인 명령도 다시 돌린다.',
  '6) 임시 로그·임시 파일을 지우고(표시로 찾아서), 맞았던 원인을 결과 보고에 한 줄로 적는다.',
  '확인 명령을 끝내 못 만들면 멈추고 무엇을 해 봤는지와 필요한 것(재현 환경·로그)을 보고한다.',
];

/**
 * 버그 업무인지. 기획서 초안의 판단(hint, v0.5.24 Gemini가 같은 호출로)이 있으면 그것을 따르고,
 * 없으면 말로 판단한다. "오류 메시지 문구·에러 화면 디자인"처럼 버그가 아닌 표현은 빼고 본다. 규칙만(토큰 0).
 */
export function isBugWork(text: string, hint?: boolean): boolean {
  if (typeof hint === 'boolean') return hint;
  const t = text.replace(/(오류|에러|error)\s*(메시지|문구|안내|화면|페이지|표시|디자인|코드|message|page)/gi, '');
  return /버그|오류|에러|안 ?됨|안 ?돼|안 ?되|깨짐|깨져|고장|실패|튕김|멈춤|느림|느려|crash|error|bug|exception|broken/i.test(t);
}

/** 버그 업무일 때만 넣을 절(아니면 빈 목록) */
export function bugSteps(text: string, hint?: boolean): string[] {
  return isBugWork(text, hint) ? ['', '## 버그 진단 순서(이 일은 버그라서 넣음)', ...BUG_DIAGNOSIS.map((x) => `- ${x}`)] : [];
}

/**
 * 필요할 때만 붙는 확인 목록(v0.5.45, vercel find-skills·버그 진단과 같은 방식). 업무 글에 그 분야 말이 있을 때만
 * 개발 지시서에 붙는다(평소 토큰 0). 문장은 검토해 고정한 것만, '이렇게 해라'로 쓴다.
 */
export const DOMAIN_STEPS: readonly { id: string; title: string; match: RegExp; lines: readonly string[] }[] = [
  {
    id: 'ui',
    title: '화면 확인',
    match: /화면|버튼|디자인|레이아웃|스타일|모바일|휴대폰|반응형|페이지|색|글꼴|css|ui\b/i,
    lines: [
      '데스크톱(1400px)·휴대폰(400px) 폭에서 직접 열어 보고, 콘솔 오류·가로 넘침이 없는지 결과에 적는다.',
      '불러오는 중·빈 화면·오류 상태와 아주 긴 글자(넘침)를 함께 확인한다.',
      '이미 있는 색·글꼴·간격 규칙(CSS 변수 등)을 그대로 쓰고, 글자 대비와 손가락으로 누르기 쉬운 버튼 크기(44px 안팎)를 지킨다.',
    ],
  },
  {
    // 디자인 지시 묶음(v0.5.55, 소유자 목록 25번, impeccable·taste-skill 참고): 새 디자인·꾸미기 업무에만 붙는다
    id: 'design',
    title: '디자인 원칙',
    match: /새 디자인|디자인을|리디자인|꾸미|예쁘게|홈페이지|랜딩|첫 화면|분위기|세련|고급스럽/i,
    lines: [
      '흔한 AI 꾸밈(보라·파랑 그라데이션, 그라데이션 글자, 유리 효과, 의미 없는 반짝이 장식)을 쓰지 않는다.',
      '카드 안에 카드를 넣지 않는다. 한 화면에는 주인공 구역 하나와 핵심 버튼 하나만 두드러지게 한다.',
      '색은 주 색 하나와 중립색으로, 강조색은 꼭 필요한 곳에만. 글자 크기는 3~4단계, 간격은 4·8px 배수로 맞춘다.',
      '한 번에 보이는 선택지가 4개를 넘으면 묶거나 접는다. 다른 앱에 그대로 붙여도 될 흔한 모양이면 이 앱의 내용에 맞게 다시 고른다.',
    ],
  },
  {
    id: 'db',
    title: 'DB 변경 확인',
    match: /db\b|데이터베이스|테이블|마이그레이션|스키마|supabase|sql|rls/i,
    lines: [
      '스키마 변경은 새 마이그레이션 파일로만 하고, 이미 있는 마이그레이션 파일은 그대로 둔다.',
      '새 표는 RLS를 켜고 소유자 조건 정책을 함께 만든다.',
      '되돌리기 어려운 변경(열 삭제·이름 변경)은 데이터를 지키는 방법과 함께 남은 문제에 적고, DB 시험이 있으면 돌린다.',
    ],
  },
  {
    id: 'security',
    title: '보안 확인',
    match: /로그인|인증|권한|토큰|비밀번호|결제|보안|auth/i,
    lines: [
      '권한 검사는 서버에서 하고, 화면에서 숨기는 것은 편의로만 쓴다.',
      '비밀값·토큰은 서버 비밀 설정에서만 읽고 응답·로그·화면에는 가려서 쓴다.',
      '로그인 안 됨·권한 없음 경우를 시험으로 확인한다.',
    ],
  },
];

/** 업무 글에 맞는 확인 목록 절들(없으면 빈 목록) */
export function domainSteps(text: string): string[] {
  return DOMAIN_STEPS.filter((d) => d.match.test(text)).flatMap((d) => ['', `## ${d.title}(이 일에 해당해서 넣음)`, ...d.lines.map((x) => `- ${x}`)]);
}

/** 작업 전에 돌리는 저장소 지도 만들기(이미 있는 함수·컴포넌트 목록, 모델 호출 없음). scripts/repo-map.mjs와 같다. */
export const REPO_MAP_SCRIPT = "import{execFileSync as x}from'node:child_process';import{readFileSync as r}from'node:fs';\nconst S=/\\.(m?[jt]sx?|py|go)$/,K=/(^|\\/)(node_modules|dist|build|vendor|tests?|__tests__|migrations|fixtures|\\.agents|\\.claude)\\/|\\.(test|spec|d|min)\\.\\w+$/,\nE=/^export\\s+(?:default\\s+)?(?:async\\s+)?(?:function\\*?|class|const|let|interface|type|enum)\\s+([\\w$]+)/gm,P=/^(?:async\\s+)?def\\s+([a-zA-Z]\\w*)|^class\\s+(\\w+)/gm,G=/^func\\s+(?:\\([^)]*\\)\\s*)?([A-Z]\\w*)/gm,m=new Map();\nfor(const f of x('git',['ls-files'],{encoding:'utf8',maxBuffer:1<<26}).split('\\n').filter(f=>S.test(f)&&!K.test(f)).slice(0,3000)){\nlet t;try{t=r(f,'utf8')}catch{continue}const re=f.endsWith('.py')?P:f.endsWith('.go')?G:E,d=f.includes('/')?f.slice(0,f.lastIndexOf('/')+1):'./',a=m.get(d)??[];\nfor(const k of t.matchAll(re))a.push(k[1]??k[2]);if(a.length)m.set(d,a)}\nlet o='저장소 지도(이미 있는 것. 다시 만들지 말고 쓴다. 자세한 건 그 파일만 읽는다):';\nfor(const[d,a]of m){const u=[...new Set(a)],l=`\\n${d}: ${u.slice(0,25).join(', ')}${u.length>25?` 외 ${u.length-25}개`:''}`;if(o.length+l.length<=Number(process.argv[2]||2500))o+=l}\nconsole.log(o);";

/** 세션이 저장소 루트에서 지도를 만들고 먼저 읽게 하는 안내(파일을 뒤지기 전에) */
export function repoMapStep(): string[] {
  return [
    '## 저장소 지도(토큰 아끼기, 먼저 한 번)',
    '저장소 루트에서 아래를 실행해 이미 있는 함수·컴포넌트 목록을 먼저 읽는다. 있는 것은 다시 만들지 말고 쓰며, 파일은 필요한 것만 연다.',
    "cat > /tmp/repo-map.mjs <<'MAPEOF'",
    REPO_MAP_SCRIPT,
    'MAPEOF',
    'node /tmp/repo-map.mjs',
    '',
    // 코드 연결 그래프(v0.5.65, 소유자 "AI가 코드를 뒤지는 대신 그래프를 먼저"): 여러 파일을 고칠 때만. 모델 호출 없음.
    '## 코드 연결 그래프(여러 파일을 고칠 때만)',
    '바꿀 곳이 여러 파일에 걸치면 파일을 하나씩 열기 전에 아래로 관련 함수·파일과 영향받는 곳을 먼저 찾는다(코드 이름은 영어로 검색).',
    'echo graphify-out/ >> .git/info/exclude; pip install -q graphifyy==0.9.95 && graphify update . > /dev/null',
    'graphify query "<영어 핵심어 2~4개>" --budget 800',
    'graphify affected "<바꿀 함수 이름>"',
    '작업이 끝나면 graphify-out 폴더를 지운다(커밋하지 않는다). 설치나 실행이 안 되면 건너뛰고 위 저장소 지도만 쓴다.',
  ];
}

/** 저장소에 '미노피아 작업 규칙' 칸과 개발 스킬이 들어 있는지 알아보는 스킬 이름(v0.6.82, 규칙 칸과 같이 넣는다) */
export const SLIM_MARKER_SKILL = 'repo-map';

/**
 * 개발 방법 절(v0.6.82 소유자 "고정 내용은 저장소에, 지시서는 할 일만"): slim(규칙 칸·스킬이 들어 있는 저장소)이면 그것을 가리키는
 * 몇 줄만, 아니면 예전처럼 저장소 지도·개발 습관·버그·분야 확인을 모두 붙인다(규칙이 빠진 채로 개발되지 않게).
 */
export function devGuide(text: string, bugHint: boolean | undefined, slim: boolean): string[] {
  if (!slim) return [...repoMapStep(), '', '## 개발 습관(토큰·범위 아끼기)', ...DEV_HABITS.map((x) => `- ${x}`), ...bugSteps(text, bugHint), ...domainSteps(text)];
  const has = (id: string) => DOMAIN_STEPS.some((d) => d.id === id && d.match.test(text));
  return [
    '## 작업 방법',
    '- 저장소 AGENTS.md·CLAUDE.md의 "미노피아 작업 규칙"을 따른다.',
    '- 시작 전에 스킬 repo-map으로 이미 있는 것을 먼저 본다. 여러 파일을 고치면 code-graph도 쓴다.',
    ...(isBugWork(text, bugHint) ? ['- 버그라서: 스킬 debugging-and-error-recovery 순서대로(먼저 실패하는 확인 명령을 만든다).'] : []),
    ...(has('ui') || has('design') ? ['- 화면 일이라서: 스킬 ui-check로 1400·400px을 확인한다.'] : []),
    ...(has('db') || has('security') ? ['- DB·보안 일이라서: 스킬 db-security-check를 따른다.'] : []),
    '- 끝났다고 보고하기 전에 확인 명령을 지금 다시 돌려 출력으로 증명한다(스킬 verification-before-completion이 있으면 그 순서대로).',
  ];
}
