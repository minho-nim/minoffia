# 미노피아 코덱스 느낌 화면(시안 A·B) 구현 계획

**목표:** PC 화면을 '왼쪽 목록 · 가운데 업무 대화 · 오른쪽 상태 칸' 3단으로 바꾸고, 휴대폰은 '목록 → 업무 대화 → 상태 시트'로 바꾼다.

**방법:** 새 데이터나 DB 변경 없이 지금 있는 데이터(업무·계획·승인·결과·timeline)를 다른 자리에 보여 준다. 4조각으로 나눠 조각마다 PR 하나를 만든다. 조각마다 시험·빌드·화면 확인(1400·400px)을 통과하고, 다음 조각으로 간다.

**기술:** React + TypeScript(Vite), 지금 컴포넌트 재사용. 새 라이브러리 없음.

**시안:** https://claude.ai/artifact/Sa1HvqEJLjqF1WBNcCNMPn (미노피아 페이지: A, B, 휴대폰 A-1·A-2·A-3·B)

## 지킬 것(모든 조각)
- 승인 3개(기획·올리기·배포) 흐름, DB 게이트, `src/domain/workflow.ts` 규칙은 그대로 둔다. 화면 자리만 옮긴다.
- 확인한 상태와 출처만 표시한다. 미노피아가 모르는 숫자(Claude 컨텍스트 %, 공급자 남은 토큰)는 띄우지 않는다. '오늘 실행 n/10회'처럼 앱이 직접 센 값만 띄운다.
- 데모(/demo)에서도 똑같이 보여야 한다(`src/demo/demoServer.ts` 예시 데이터).
- 화면 문구는 쉬운 한국어로 쓴다. 키보드로 쓸 수 있어야 하고 버튼에는 이름이 있어야 한다.
- 조각마다 `npm run typecheck`·`npm test`·`npm run build`가 통과하고, 1400·400px에서 콘솔 오류 0·가로 넘침 0이어야 한다.
- 병합까지만 한다. 배포(release)는 소유자가 말할 때 모아서 한다.

## 리뷰 초점(시험이 잘 안 잡는 것)
1. 업무 30개 이상, 제목이 아주 긴 업무가 있을 때: 왼쪽 목록이 스크롤되고 글자는 말줄임, 가로 넘침 없음.
2. 계획·결과가 아직 없는 업무(접수만 됨): 가운데는 '기획 중', 오른쪽 칸은 빈 상태 문구로 보여야 함(오류 없음).
3. 승인 버튼을 빠르게 두 번 누름: 두 번째는 막힘(지금처럼 DB 게이트), 화면에 승인 카드가 두 개 생기지 않음.
4. 계획이 v2로 바뀐 업무: 하위 작업 지도와 오른쪽 칸이 최신 계획(v2)만 보여 줌.
5. 휴대폰에서 상태 시트를 연 채로 다른 업무로 이동: 시트가 닫히거나 새 업무 내용으로 바뀜(옛 업무 내용이 남지 않음).

---

### 조각 1: 왼쪽 목록(PC) · 목록 화면(휴대폰)  — v0.8.48

**바꿀 파일**
- 만들기: `src/components/LeftNav.tsx`(메뉴 + 업무 목록), `src/domain/taskGroups.ts`(목록 묶기)
- 고치기: `src/App.tsx`(PC 1100px 이상: 위 탭 줄 → LeftNav. 휴대폰: '업무' 탭을 목록 화면으로), `src/styles.css`
- 시험: `src/domain/taskGroups.test.ts`

**함수**
- `groupTasks(tasks: Task[], turns: MyTurn[], projects: Project[]): { turn: Task[]; byProject: { project: Project; tasks: Task[] }[] }`
  - 내 차례(turns에 있는 업무)는 맨 위에 모으고 프로젝트 묶음에서는 뺀다. 프로젝트 순서는 지금 설정(프로젝트 순서)을 따른다. 끝난 업무는 프로젝트마다 최근 3개만 보여 주고 '더 보기'로 연다.

**시험**
- `groupTasks`: 내 차례 업무가 byProject에 중복으로 나오지 않음 / 프로젝트 순서 유지 / 끝난 업무는 3개만, 나머지 개수는 따로 돌려줌.

**화면**
- 메뉴: 새 업무 · 검색(지금 CommandMenu) · 대화 · 에이전트 · 스킬 · 설정. 아래쪽에 계정.
- 지금 PC 오른쪽 탭 '사무실·대시보드·결과물'은 메뉴 아래 작은 줄 3개로 옮긴다(누르면 지금 화면 그대로 열림).
- 업무를 누르면 지금처럼 그 업무의 WorkflowPanel이 열린다. 3단 가운데 칸은 조각 2에서 만든다.

**확인:** 시험 통과 → 데모 /demo 1400·400px 스크린샷 → 커밋·PR(`feat: 왼쪽 업무 목록`).

### 조각 2: 업무 = 대화 하나(가운데 칸)  — v0.8.49

**바꿀 파일**
- 만들기: `src/components/TaskThread.tsx`, `src/domain/threadSteps.ts`
- 고치기: `src/App.tsx`(업무를 고르면 가운데에 TaskThread), `src/components/WorkflowPanel.tsx`(승인 버튼 묶음을 `ApprovalActions`로 꺼내 두 곳에서 같이 씀)
- 시험: `src/domain/threadSteps.test.ts`

**함수**
- `threadSteps(events: TimelineEvent[]): ThreadStep[]` — 지금 `taskTimeline(taskId, wf)`의 결과를 묶는다. 같은 AI가 연달아 남긴 줄은 한 줄('Codex가 작업 중 · 6분 · 파일 4개 ›')로 접고, 펼치면 원래 줄이 다 보인다. 승인이 필요한 지점에는 `{ kind: 'approval', gate: 'plan'|'result'|'deploy' }` 단계를 넣는다.
- `ThreadStep = { kind: 'user'|'ai'|'approval'|'done'; title: string; at: string; who?: string; children?: TimelineEvent[]; gate?: 'plan'|'result'|'deploy' }`

**시험**
- 같은 AI 줄 3개 → 접힌 1단계(children 3개) / 사람 요청은 접지 않음 / 기획 승인 대기 상태면 마지막 단계가 approval(plan) / 이미 승인한 게이트는 '✓ 시각'으로 바뀜.

**화면**
- 맨 아래 입력칸: 지금 업무 대화(작업 대화)의 보내기를 그대로 쓴다(@로 AI 고르기 포함).
- 승인 카드 안의 버튼은 `ApprovalActions`라 지금과 같은 함수·게이트를 탄다.

**확인:** 시험 → 데모 화면 확인 → PR(`feat: 업무를 대화 한 줄기로`).

### 조각 3: 오른쪽 상태 칸(PC) · 상태 시트(휴대폰)  — v0.8.50

**바꿀 파일**
- 만들기: `src/components/TaskStatusPane.tsx`, `src/domain/mcpUsage.ts`
- 고치기: `src/domain/skills.ts`(프로젝트별 세기 추가), `src/App.tsx`(PC는 오른쪽 칸, 휴대폰은 '상태' 버튼 → 아래 시트)
- 시험: `src/domain/mcpUsage.test.ts`, `src/domain/skills.test.ts`(있으면 추가, 없으면 만들기)

**함수**
- `usedMcp(summary: string): string[]` — 결과 요약의 `쓴 MCP: a, b` 줄을 읽는다. `usedSkills`와 같은 모양으로, 이름은 글자·숫자·`-`·`_`·공백만, 최대 10개.
- `skillCountsByProject(results: ResultPackage[], tasks: Task[], projectId: string): { name: string; count: number }[]` — 그 프로젝트 업무의 결과에서 `usedSkills`를 업무마다 1번씩 센다(같은 업무의 결과 v1·v2는 1번). 많은 순, 같으면 이름순.

**시험**
- `usedMcp('…\n쓴 MCP: Supabase, Playwright')` → `['Supabase','Playwright']` / 줄이 없으면 `[]` / 이상한 문자가 섞인 이름은 버림.
- `skillCountsByProject`: 같은 업무 v1·v2에 ui-check → 1 / 다른 프로젝트 업무는 세지 않음.

**칸 순서(시안 A 그대로)**
- 승인 ①②③(지금 approvals) · 환경(저장소·작업 브랜치·AI 세션 링크·오늘 실행 n/10회, `runsToday`·`remainingToday` 재사용)
- 하위 작업(계획 work_items와 assignments 상태, '지도로 보기'는 조각 4) · 스킬·커넥터(이 업무 칩 + 프로젝트 많이 쓴 3개, '전체 순위' → 스킬 탭)
- 결과물(지금 결과 미리보기·스크린샷) · 변경 사항(`diffStats`, PR 주소)
- 비어 있는 칸은 '아직 없어요' 한 줄로 보여 준다.

**확인:** 시험 → 데모 1400·400px(시트 열고 닫기) → PR(`feat: 업무 오른쪽 상태 칸`).

### 조각 4: 하위 작업 지도 + 결과 인박스(시안 B)  — v0.8.51

DB 변경은 필요 없어요. 계획의 `work_items[].dependencies`와 앞 작업이 끝나면 자동으로 시작하는 기능(`autoRun.ts`)이 이미 있어서, 그림만 새로 그려요.

**바꿀 파일**
- 만들기: `src/components/SubtaskMap.tsx`
- 고치기: `src/components/WorkflowPanel.tsx:567`(지금 WaitMap 자리에서 '지도로 보기'로 열기), `TaskStatusPane.tsx`(링크)
- 시험: `src/domain/concurrency.test.ts`(있는 시험에 추가)

**함수**
- 재사용: `waitingOn(target, all, plan)`. 새로 만들기: `subtaskRows(plan: PmPlan, assignments: AgentAssignment[]): { id: string; title: string; agent: string; state: 'done'|'running'|'waiting'|'blocked'; waitsFor: string[] }[]`
- 결과 인박스: work item마다 가장 최근 결과(요약 첫 줄·시각·바뀐 파일 수)만 보여 준다.

**시험**
- B가 A에 의존하고 A가 진행 중이면 B는 waiting, waitsFor=['A'] / A가 끝나면 B는 waiting이 아님 / 계획에 없는 의존은 blocked.

**화면**
- PC: 카드가 왼쪽→오른쪽 흐름이고 오른쪽에 결과 인박스. 휴대폰: 세로 줄 + 아래 끌어 올리는 인박스(휴대폰 B 시안).
- 카드에 '대화 내용 안 나눔' 한 줄을 넣는다(사실 그대로: 하위 작업은 지시서만 받음).

**확인:** 시험 → 데모 확인 → PR(`feat: 하위 작업 지도와 결과 인박스`).

---

## 소유자가 정할 것(시작 전에)
1. **사무실 지도(캐릭터 화면)**: 시안 A에서는 위쪽 '사무실 보기' 버튼으로 크게 여는 창으로 옮겼어요(지금도 있는 창). 첫 화면에서 빠져도 될까요?
2. **대시보드·결과물(PC 오른쪽 탭)**: 왼쪽 메뉴 아래 작은 줄로 옮겨요. 결과물은 업무별로 오른쪽 상태 칸에도 나와요.
3. **휴대폰 아래 탭**: 지금 위 탭 줄을 휴대폰에서는 목록 화면(휴대폰 A-1)으로 바꿔요. 대화·에이전트·스킬·설정은 오른쪽 위 내 메뉴로 가요.

## 남은 위험
- `src/App.tsx`가 3,100줄이라 조각 1·2에서 충돌이 나기 쉬워요. 조각마다 바로 병합하고 다음 조각을 시작해요.
- 화면을 크게 바꾸는 일이라 지금 시험(화면 시험)이 깨질 수 있어요. 시험은 그대로 두고 화면 코드를 맞춰요. 시험이 옛 위치를 찾는 거면 이유를 PR에 적고 위치만 바꿔요.
