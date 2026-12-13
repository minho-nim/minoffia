<p align="center">
  <img src="docs/screenshots/mina-face.png" width="88" alt="미노피아 아이콘(미니엉)">
</p>

<h1 align="center">미노피아</h1>

<p align="center"><b>사람은 승인 세 번, 나머지는 AI 팀.</b><br>휴대폰으로 AI 개발팀을 지휘하는 1인 사무실</p>

<p align="center"><code>미노피아 = 규칙(토큰 0) + 역할을 나눈 AI 팀 + 사람의 승인 3번</code></p>

<p align="center">
  <img src="https://img.shields.io/badge/운영-쓰던_구독_%2B_무료_키-e07a3a?style=flat-square" alt="쓰던 구독과 무료 키로 운영">
  <img src="https://img.shields.io/badge/사람_승인-3번-3b2a1e?style=flat-square" alt="사람 승인 3번">
  <img src="https://img.shields.io/badge/AI_팀원-8명-4a7bd0?style=flat-square" alt="AI 팀원 8명">
  <img src="https://img.shields.io/badge/코딩_경험-없음-6e5a48?style=flat-square" alt="코딩 경험 없음">
</p>

<p align="center">
  <a href="https://minlab-ai-office.pages.dev/demo"><b>▶ 30초 체험(로그인 없음)</b></a> ·
  <a href="https://minlab-ai-office.pages.dev/portfolio">포트폴리오</a> ·
  <a href="#자주-묻는-것">자주 묻는 것</a>
</p>

<p align="center">
  <img src="docs/screenshots/task.png" width="760" alt="미노피아 업무 화면 — 왼쪽 업무 목록, 가운데 업무 대화, 오른쪽 승인·하위 작업·바뀐 파일 상태 칸">
  <br><sub>데모판의 실제 화면(예시 데이터, v0.8.54). 왼쪽은 업무 목록, 가운데는 업무 하나의 대화, 오른쪽은 승인과 진행 상태입니다.</sub>
</p>

## 한눈에

- **업무 하나 = 대화 한 줄기** — 요청부터 기획서, AI가 나눈 작업, 결과, 채점, 승인, 배포까지 업무 하나가 대화 한 줄기로 이어집니다. 누가 했는지는 줄마다 캐릭터 얼굴로 보입니다.
- **사람은 결정만** — 기획 승인 → 올리기 승인 → 배포 승인. 내 차례가 오면 대화 안에 승인 카드가 뜨고 세 번 누르면 끝까지 갑니다.
- **상태는 옆 칸에** — 승인 ①②③, 하위 작업, 쓴 스킬, 결과물, 바뀐 파일과 PR을 오른쪽 칸에서 한 번에 봅니다. 휴대폰에서는 '상태'를 누르면 아래에서 시트로 열립니다.
- **AI가 AI를 검증** — 결과 하나를 AI 셋이 같은 항목, 다른 관점으로 채점하고, 기준 미달이면 사람에게 오기 전에 다시 개발합니다.
- **확인한 것만 표시** — "배정됨"과 "실행됨"을 나누고, 승인·기획서·결과는 고칠 수 없는 기록으로 남깁니다.
- **기억하는 사무실** — 업무·결정·세션 기록이 옵시디언 보관함에 쌓이고, AI는 목차부터 읽어 필요한 노트만 엽니다.
- **쓰던 구독과 무료 키로 운영** — 이미 쓰는 구독(Claude, ChatGPT)과 무료 API(Gemini, Tavily, Firecrawl)만 씁니다.

## 왜 만들었나

> "AI를 효율적으로 쓰고, 토큰을 아끼고, 더 고도화하고 싶었습니다."

AI가 여럿인데 사람이 그 사이를 오가며 글을 옮기고, 같은 설명을 몇 번씩 다시 하고, 결과가 맞는지 혼자 확인했습니다. 코딩을 몰라도 AI에게 일을 맡길 수는 있지만, **맡기는 방식**이 비효율이었습니다.

그래서 사람은 결정만 하고, 나머지는 AI끼리 나눠 하는 사무실을 만들었습니다. 코딩 지식 없이 19일 만에 처음 돌렸고, 44일째 매일 쓰며 고칩니다. 돈은 원래 쓰던 구독과 무료 키 안에서만 씁니다.

### AI 하나에 다 맡길 때와 무엇이 다른가

| | AI 하나에 다 맡기기 | 미노피아 |
| --- | --- | --- |
| 사람이 하는 일 | AI 사이를 오가며 글 옮기기, 결과 직접 확인 | 요청과 승인 세 번 |
| 접수·배정·알림 | 매번 AI에게 물어봄(토큰) | 규칙으로 처리(토큰 0) |
| 결과 확인 | 만든 AI가 스스로 "됐어요" | 다른 AI 셋이 같은 기준으로 채점 |
| 진행 상황 | 어디까지 됐는지 매번 물어봄 | 업무마다 대화 한 줄기 + 옆 칸에 상태 |
| 기록 | 대화창에 흩어짐 | 승인·기획서·결과를 고칠 수 없는 기록으로 |
| 비용 | 쓸수록 늘어남 | 쓰던 구독과 무료 키 안에서 |

## 화면 둘러보기

12월 11일에 화면을 다시 짰습니다. 예전에는 위쪽 탭 줄(대화·사무실·업무 등)을 오가며 봤습니다. 지금은 업무 하나를 **대화 한 줄기**로 보는 화면이 중심입니다.

| 넓은 화면 | 하는 일 |
| --- | --- |
| 왼쪽 목록 | 맨 위에 **내 차례**(승인할 업무), 그 아래 프로젝트별 업무. 업무 찾기 칸과 메뉴(대화·에이전트·업무·프로젝트·스킬·설정) |
| 가운데 업무 대화 | 요청 → 기획서 → 계획 → AI 작업 → 결과 → 채점 → 승인이 한 줄기로. 내 차례면 승인 카드가 뜨고 아래 칸에 바로 더 할 말을 씁니다 |
| 오른쪽 상태 칸 | 승인 ①②③, 브랜치·담당 AI, 하위 작업, 쓴 스킬·커넥터, 결과물, 바뀐 파일과 PR |

휴대폰에서는 **업무 목록 → 업무 대화 → 상태 시트** 순서로 넘어갑니다.

<p align="center">
  <img src="docs/screenshots/mobile.png" width="720" alt="휴대폰 화면 세 장 — 업무 목록, 업무 대화, 아래에서 열린 상태 시트">
</p>

AI가 업무를 작업 여러 개로 나누면 **하위 작업 지도**에서 작업끼리 무엇을 기다리는지 봅니다. 작업끼리는 대화 내용을 나누지 않고 지시서와 결과만 주고받습니다. 끝난 작업은 결과 인박스로 보고합니다. 모두 끝나면 올리기 승인이 내 차례로 옵니다.

<p align="center">
  <img src="docs/screenshots/subtask-map.png" width="720" alt="하위 작업 지도 — 부모 업무 아래 작업 A·B·C와 각 상태, 오른쪽 결과 인박스">
</p>

예전 사무실 그림은 없어지지 않았습니다. 업무 화면의 '사무실 보기'나 미노 얼굴 버튼을 누르면 시트로 열립니다. 누가 일하는 중이면 버튼에 파란 점이 붙습니다.

## AI 팀원 소개

<table>
<tr>
<td align="center" width="12%"><img src="src/assets/office/characters/mina-stand.png" height="72" alt="미니엉"><br><b>미니엉</b><br><sub>접수</sub></td>
<td align="center" width="12%"><img src="src/assets/office/characters/claude-stand.png" height="72" alt="Claude"><br><b>Claude</b><br><sub>PM·계획 + 보조 개발</sub></td>
<td align="center" width="12%"><img src="src/assets/office/characters/codex-stand.png" height="72" alt="Codex"><br><b>Codex</b><br><sub>주 개발</sub></td>
<td align="center" width="12%"><img src="src/assets/office/characters/studioA-stand.png" height="72" alt="Studio A"><br><b>Studio A</b><br><sub>Gemini · 대화·평가①</sub></td>
<td align="center" width="12%"><img src="src/assets/office/characters/studioB-stand.png" height="72" alt="Studio B"><br><b>Studio B</b><br><sub>Gemini · 기획·평가②</sub></td>
<td align="center" width="12%"><img src="src/assets/office/characters/search-stand.png" height="72" alt="Tavily"><br><b>Tavily</b><br><sub>웹 찾기</sub></td>
<td align="center" width="12%"><img src="src/assets/office/characters/firecrawl-stand.png" height="72" alt="Firecrawl"><br><b>Firecrawl</b><br><sub>본문 읽기</sub></td>
<td align="center" width="12%"><img src="src/assets/office/characters/ci-stand.png" height="72" alt="미노"><br><b>미노</b><br><sub>검수·배포</sub></td>
</tr>
<tr>
<td valign="top"><sub>말을 받아 넘기고 승인을 알림. <b>규칙으로만</b> 움직여 토큰 0</sub></td>
<td valign="top"><sub>기획서를 작업으로 나눔. Codex가 못 하면 대신 개발하고 PR을 엶</sub></td>
<td valign="top"><sub>Linear로 업무를 받아 클라우드에서 개발·시험</sub></td>
<td valign="top"><sub>질문 답·웹 조사 정리, <b>요청·사용자</b> 관점으로 채점. 무료 키 A</sub></td>
<td valign="top"><sub>기획서 초안·화면 시안, <b>코드 품질·안전</b> 관점으로 채점. 무료 키 B</sub></td>
<td valign="top"><sub>웹에서 알맞은 글을 찾음(무료 한도)</sub></td>
<td valign="top"><sub>찾은 글의 본문을 읽어 옴(무료 한도). 정리는 Gemini</sub></td>
<td valign="top"><sub>GitHub Actions에서 검사·배포, 구조도·앱 지도</sub></td>
</tr>
</table>

## 업무 하나 따라가기

데모판의 체험 업무("로그인 버튼 색 바꾸기") 하나가 지나가는 길입니다. 사람이 누르는 것은 굵은 화살표 세 번뿐입니다.

```mermaid
sequenceDiagram
    actor O as 소유자(휴대폰)
    participant M as 미니엉(규칙)
    participant G as Gemini A·B
    participant C as Claude(PM)
    participant X as Codex
    participant N as 미노(Actions)
    O->>M: "로그인 버튼 색을 주황색으로 바꿔 줘"
    M->>G: 접수·배정(모델 호출 없음)
    G-->>O: 기획서 초안
    O->>C: ① 기획 승인 (실행 승인은 자동 기록)
    C->>X: 작업으로 나눠 맡김
    X-->>G: 결과(바뀐 코드·시험 기록)
    G-->>O: 3중 평가 — A 96 · B 91 · Claude 94 → 평균 94
    O->>N: ② 올리기 승인
    N-->>O: PR 열고 시험·빌드 통과
    O->>N: ③ 배포 승인
    N-->>O: 운영 반영
```

평균이나 과반이 80점 미만이면 사람에게 오기 전에 자동으로 다시 개발합니다. 승인·기획서·결과는 **고칠 수 없는 기록**으로 쌓이고, DB가 순서를 지킵니다.

<p align="center">
  <img src="docs/screenshots/approve-flow.gif" width="760" alt="데모판 체험 업무에서 기획 승인, 올리기 승인, 배포 승인을 차례로 누르는 모습">
  <br><sub>데모판 '체험 업무 시작'으로 찍은 실제 흐름(예시 데이터). 승인 세 번 사이의 기획·개발·채점·PR은 데모가 채웁니다.</sub>
</p>

## 설계: 어기라고 해도 못 어기게

AI에게 일을 맡기는 방식을 다섯 가지로 나눠 설계했습니다.

| 설계 | 어떻게 |
| --- | --- |
| 프롬프트 | AI마다 한 가지 일만. 만드는 AI와 채점하는 AI는 늘 다르게 |
| 컨텍스트 | 개발 지시서에 승인된 기획서·고른 시안·맞는 스킬·프로젝트 위키가 저절로 붙음 |
| **하네스** | 규칙을 글로만 쓰지 않고, 어기면 DB·서버·훅이 막음 |
| 루프 | 규칙 검사 → AI 셋이 100점 채점 → 화면 평가. 80점 미만이면 자동으로 다시 개발(최대 두 번) |
| 그래프 | 단계와 넘어가는 조건을 코드·DB에 정해 두고, 앱을 닫아도 서버가 다음 단계를 이어 감 |

### 훅: 위험한 행동은 실행 전에

| 언제 | 무엇이 | 하는 일 |
| --- | --- | --- |
| 실행 전 | Claude Code 훅(PreToolUse) | 명령·파일 쓰기를 먼저 보고, 위험하면 막고 이유를 AI에게 알려 줌 |
| 커밋 전 | git 훅(pre-commit) | Claude 훅을 못 쓰는 Codex도 같은 검사. `.env`·비밀값·데이터 삭제 SQL이 든 커밋은 거절 |
| 결과 받을 때 | 서버 검사 | AI가 지시를 무시해도 비밀값과 프로젝트 금지 규칙은 서버에서 한 번 더 걸림 |
| 끝날 때 | 기록 알림 훅(Stop) | 커밋하고 세션 기록 없이 끝내려 하면 한 번 돌려보냄 |
| 세션 시작·요청 | 미노피아 키트 훅 | 앱 없이 Claude Code로 개발할 때 설치하는 꾸러미의 훅. 지난 기록의 목차와 소유자 결정을 짧게 넣고, 요청에 맞는 작업 설명서(스킬)·코드 레시피를 한 줄 추천 |

막는 것은 넓은 `rm -rf`, 강제 push, main·release에 바로 push, `--no-verify`, 운영 DB를 바꾸는 `supabase db reset/push`, `DROP`·`TRUNCATE`, `.env` 읽기·쓰기, 토큰처럼 보이는 글입니다. 훅은 규칙만으로 판단해 AI를 부르지 않고, 꼭 필요한 일이면 훅을 끄지 않고 소유자가 직접 하거나 지시서에 승인을 적습니다. 원본은 [.github/templates/hooks](.github/templates/hooks)에 있고, Actions '기본 훅 넣기'로 프로젝트 저장소에 한 번에 넣습니다.

## 결정 기록

코딩을 몰라도 판단은 제가 했습니다. 막히면 직접 시험해 보고 방향을 바꿨습니다.

| 문제 | 시도 | 결과 | 결정 |
| --- | --- | --- | --- |
| 무료 Gemini로 웹 검색 | 무료 키로 모델 24개를 직접 시험 | 모두 실패 | 찾기는 Tavily, 본문 읽기는 Firecrawl, 정리는 Gemini로 나눔. 카드 등록이 필요한 Exa는 뺌 |
| 지시서가 길어 토큰 낭비 | 늘 지킬 규칙을 각 저장소로 옮김 | 4,144자 → 909자 | 지시서에는 할 일만 |
| 결과가 맞는지 혼자 확인 | AI 하나로 채점 | 한 관점만 봄 | 같은 항목, 다른 관점 3중 평가 + 기준 미달은 자동 다시 개발 |
| "배정됨"과 "실행됨"이 섞임 | 상태를 화면에만 표시 | 확인 안 된 상태가 보임 | 확인한 상태와 출처만 표시, 승인 순서는 DB가 지킴 |
| 안 쓰이는 AI·기능 | 써 보며 기록 | Grok·"Gemini 쉬운 개발"은 한 번도 안 쓰임 | 뺌 |
| 탭을 오가며 업무를 봄 | 코덱스처럼 업무를 대화로 보는 시안 A·B를 그려 비교 | 화면은 시안 A, 하위 작업 지도는 시안 B에서 | 업무 하나 = 대화 한 줄기, 상태는 옆 칸, 사무실은 시트로 |

그 밖에 AI가 꺼내 쓰는 작업 설명서(스킬) 43개를 한 저장소에서 관리해 관리하는 프로젝트마다 넣었고, 배포할 때마다 버전 노트가 옵시디언 보관함에 자동으로 쌓입니다.

<p align="center">
  <img src="docs/screenshots/obsidian-graph.jpg" width="420" alt="옵시디언 보관함의 그래프 보기. 업무 기록 노트들이 점과 선으로 이어져 있다">
  <br><sub>업무 기록이 서로 이어진 위키. 옵시디언 보관함의 그래프 보기로, 점 하나가 노트 하나입니다.</sub>
</p>

## 바꾼 효과

| | 전 | 후 |
| --- | --- | --- |
| 지시서 길이 | 4,144자 | **909자** |
| 사람이 누르는 승인 | 기획·실행·올리기·배포 4번 | **3번** (실행 승인은 기획 승인에 포함해 자동 기록) |
| 채점 | AI 하나 | **AI 셋**(관점이 다른 Gemini 둘 + 동료 개발 AI) |
| 쓰는 돈 | — | **쓰던 구독 + 무료 키** |

## 44일 동안 쌓은 것

| 44일 | 614 | 311 | 약 5.3만 줄 | 904 | 36 | 73 |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| 2026.10.29 → 12.11 | 합친 변경(PR) | 버전 기록 | 코드 | 자동 시험 | 서버 함수 | DB 변경 기록 |

숫자는 저장소에서 센 값입니다(2026-12-11, [포트폴리오](https://minlab-ai-office.pages.dev/portfolio)와 같은 기준). 앱 대부분은 Claude와 대화하며 만들었습니다. 앱 안에서 요청부터 배포까지 끝까지 돈 업무는 아직 7건이고(운영 기록, 12-11), 지금도 실제로 쓰면서 검증하고 있습니다.

## 누구에게 맞나

- **혼자 여러 앱을 만드는 사람** — 기획·개발·검토·배포를 다 직접 하기엔 손이 모자랄 때
- **AI를 둘 이상 쓰는 사람** — AI 사이를 오가며 글을 옮기는 대신, 무엇을 만들지 판단하는 데 시간을 쓰고 싶을 때

| 필요한 것 | 쓰는 곳 |
| --- | --- |
| GitHub | 코드 저장소, 검사·배포(Actions) |
| Supabase · Cloudflare Pages | 서버와 화면(무료 등급) |
| Claude 구독 | 작업 나누기·개발(Claude Code) |
| Gemini 무료 키 | 기획서 초안·채점·채팅 |
| 골라서 | ChatGPT(Codex 개발), Tavily·Firecrawl(웹 조사, 무료 한도) |

시작은 아래 데모로, 로그인 없이 둘러볼 수 있습니다.

## 데모 직접 써 보기

[데모판](https://minlab-ai-office.pages.dev/demo)은 실제 앱 주소의 체험 모드입니다. 로그인 없이, 예시 데이터로 보는 기기 안에서만 돌아갑니다.

'체험 업무 시작'을 누르면 왼쪽 목록의 내 차례에 업무 하나가 생깁니다. 업무를 열면 AI·서버 몫(기획서 초안 → 작업 나누기 → 개발 → 3중 평가 → PR 검사)이 업무 대화에 차례로 채워집니다. 소유자 몫인 승인 세 번만 직접 누르면 끝까지 갑니다. 실제 서버·AI는 부르지 않습니다.

## 새 소식

- **v0.8.62** — 사무실 말풍선·대기열 기호(!·?·□)와 작업 번호(B·C)를 말로 바꿨어요. 휴대폰 위 버튼에 '메뉴' 글자와 내 차례 개수가 보이고, 데모 안내 띠는 한 줄로 줄었어요. 업무 대화 안 카드는 새 화면 모양으로, 작은 글씨·버튼은 키웠고, 빈 대화에 예시 질문이 생겼어요.
- **v0.8.61** — 기획 승인 카드에서 기획서 요약(할 일·바꿀 곳·지킬 것·완료 기준)을 바로 봐요. 펼친 칸은 기획서가 맨 위, 넘김 표시는 지금 업무 것만, 예시 데이터 초기화는 계정 메뉴로 옮겼어요.
- **v0.8.60** — 사무실 윗줄 말풍선 잘림 고침, 데모 예시 업무도 AI 셋 점수로 채점, 버전 올리기 스킬 넣기
- **v0.8.59** — 업무 대화의 채점(평가) 기록을 말풍선 대신 가운데 알림 한 줄로
- **v0.8.58** — 데모에서 예시 업무를 기획 승인하면 멈추지 않고 결과·배포 승인까지 끝까지 진행
- **v0.8.57** — 업무 카드 '사무실에서 X 보기'가 사무실 창을 열고, 데모의 기획 승인 뒤 멈춤에 '체험 업무 시작' 안내
- **v0.8.56** — 데모를 열면 주고받는 장면(Codex → Claude 넘김) 예시가 보임
- **v0.8.55** — 업무 대화를 메신저처럼(나는 오른쪽), 지금 주고받는 장면은 얼굴 버튼·사무실 창으로, 이메일은 계정 줄을 누르면
- **v0.8.54** — 업무 대화 줄마다 누가 했는지 캐릭터 얼굴, 사무실은 미노 얼굴 버튼으로 여는 시트로, 목록 여백 줄이기
- **v0.8.53** — 화면 연기 시험(1400px·400px로 데모를 열어 눌러 봄)을 PR 검사에 넣음
- **v0.8.52** — 업무 화면 아래 입력칸에서 바로 말하기, 업무 찾기, 하위 작업 'n분째'
- **v0.8.51** — 바꿀 것이 없던 점검 업무도 '바꿀 것 없음'으로 끝내기
- **v0.8.50** — 하위 작업 지도와 결과 인박스
- **v0.8.48~49** — 새 화면: 왼쪽 목록 · 업무 대화 · 오른쪽 상태 칸, 휴대폰은 목록 → 대화 → 상태 시트

전체 기록은 [변경 기록](CHANGELOG.md)에 있습니다.

## 자주 묻는 것

**코딩을 몰라도 만들 수 있었나요?**
네. 앱 대부분은 Claude와 대화하며 만들었습니다. 저는 무엇을 만들지 정하고, 결과를 보고, 승인하고, 안 되면 방향을 바꿨습니다.

**돈은 얼마나 드나요?**
원래 쓰던 구독과 무료 키 안에서만 씁니다. 유료 API와 크레딧은 쓰지 않는 것이 규칙입니다. Claude·ChatGPT는 원래 쓰던 구독 안에서, Gemini·Tavily·Firecrawl은 무료 사용량 안에서만 씁니다.

**AI가 멋대로 배포하지는 않나요?**
아닙니다. 운영 배포는 사람의 배포 승인 뒤에만 됩니다. 승인 순서는 화면뿐 아니라 DB가 막고, 시험(CI)을 통과해야 배포 승인 버튼이 켜집니다.

**데모는 진짜로 AI가 도나요?**
아닙니다. 데모판은 보는 기기 안에서 정해진 내용으로 흐름만 보여 줍니다. 실제 서버와 AI는 부르지 않습니다.

## 앞으로

- 끝까지 도는 업무 늘리기: 실제 업무로 요청부터 배포까지 더 많이 돌려 검증하기
- 뜻으로 찾는 지난 업무: 글자가 달라도 비슷한 지난 업무를 찾아 참고하기
- 무료 키 원칙 지키기: 새 기능도 쓰던 구독과 무료 한도 안에서만

## 기술 스택

| 영역 | 기술 |
| --- | --- |
| 화면 | React 18, TypeScript, Vite, PWA(휴대폰 홈 화면) |
| 서버 | Supabase(PostgreSQL, RLS, Auth, Realtime, Storage), Edge Functions(Deno) |
| AI 연결 | Claude Code 루틴, Codex(Linear), Gemini API 무료 키, Tavily·Firecrawl |
| 검사·배포 | GitHub Actions(타입 검사·시험·빌드·DB 시험·함수 배포), Cloudflare Pages |
| 시험 | Vitest, 로컬 PostgreSQL DB 시험, Playwright 화면 확인(휴대폰 400px·데스크톱 1400px) |

## 문서

| 문서 | 내용 |
| --- | --- |
| [설치·운영 안내](docs/SETUP.md) | 로컬 실행, Supabase·Claude 루틴·Cloudflare 연결 |
| [업무 흐름](docs/FLOW.md) | 승인 단계, 평가, 배포 |
| [구조](docs/ARCHITECTURE.md) | 화면·서버 함수·DB 구조 |
| [현재 상태](docs/STATUS.md) | 아직 안 된 것·검증 안 된 것 |
| [변경 기록](CHANGELOG.md) | 버전별 변경 |

---

[포트폴리오](https://minlab-ai-office.pages.dev/portfolio) · [데모](https://minlab-ai-office.pages.dev/demo) · [설치](docs/SETUP.md) · [흐름](docs/FLOW.md) · [구조](docs/ARCHITECTURE.md)
