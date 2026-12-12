---
name: minoffia-guide
description: "미노피아 길잡이. 작업을 시작할 때, 어떤 스킬·노트를 쓸지 모를 때, 'minoffia skill 참고해서', '스킬 써'라고 할 때 먼저 읽는다. 상황별로 쓸 스킬과 참고할 노트를 한 장 표로 고른다."
metadata:
  minoffia-category: 시작·구조
  minoffia-default: "true"
  minoffia-related: repo-map, notes-find, code-graph
---

# 미노피아 길잡이

> **minoffia 메모:** 미노피아가 만든 스킬(2026-11-30 소유자 "미노피아 앱 없이 개발해도 스킬·노트를 자동으로 찾아 쓰게, 토큰을 줄이고 '스킬 써'를 반복하지 않게"). 이 표 한 장만 읽고, 고른 스킬의 본문만 그때 연다. 모든 스킬을 미리 읽지 않는다.

## 순서

1. 요청을 보고 아래 표에서 상황을 하나(많아야 둘) 고른다. 요청 훅이 붙인 "추천 스킬·참고 노트" 줄이 있으면 그것부터 본다.
2. 고른 스킬의 SKILL.md만 연다.
3. 다른 프로젝트에서 이미 한 방법일 것 같으면 **notes-find**로 노트를 찾는다(경로·제목만 받고, 필요한 1~2장만 연다). 기능을 새로 만들 때는 보관함 `40 지식/코드 레시피/프로젝트 공통 기능 지도`(레시피 표 한 장)를, 새 앱이면 `새 앱 시작 체크리스트`를 먼저 본다. 오류면 요청 훅이 붙인 `40 지식/오류 해결` 노트부터 연다. 세션 시작 때 넣어진 '소유자 결정'은 따로 말하지 않아도 지킨다. 요청 훅이 '참고할 코드 레시피'를 붙였으면 그 노트를 연다. 레시피 노트는 GitHub 원본 링크(main)로 최신 코드를 보고, 노트의 '같이 쓸 스킬'을 함께 쓴다. 코드는 그 앱에 맞게 가져다 쓴다(앱끼리 공통 코드로 묶지 않는다).
4. 여러 파일에 걸친 수정이면 파일을 하나씩 열기 전에 **code-graph**(없으면 **repo-map**)로 고칠 곳을 좁힌다.
5. 끝나면 **session-log**로 기록한다. 프로젝트 상태가 바뀌었으면 '지금 상태' 노트를, 다른 프로젝트에서 다시 쓸 만한 방법이 있었으면 코드 레시피 노트도 함께 올린다. 결과 보고 끝에 "쓴 스킬: …"을 적는다.

## 상황별 고르기

| 상황 | 스킬 | 참고 노트(notes-find) |
|---|---|---|
| 처음 보는 저장소, 구조 파악 | repo-map → code-graph | 프로젝트 이름(코드 지도·위키) |
| 여러 파일에 걸친 기능 추가·수정 | code-graph, incremental-implementation | `코드 레시피` + 기능 이름 |
| 여러 단계 일의 계획(기획서에 작업별 파일·확인 방법이 없을 때) | writing-plans → incremental-implementation | |
| 버그·오류 메시지·깨진 시험 | debugging-and-error-recovery, test-driven-development, code-graph | 같은 증상의 지난 세션 기록 |
| 새 앱·새 화면·화면 개선 시작(맥락 카드 PRODUCT.md 확인) | screen-context → 아래 화면 스킬 | |
| 화면 만들기·고치기 | frontend-ui-engineering → ui-check | `코드 레시피` + 화면 이름 |
| 화면 규칙 점검(코드만) | web-design-guidelines | |
| 새 화면 첫 디자인·뻔한 AI 화면 고치기 | (디자인 꾸러미) hallmark·impeccable·unslop | |
| 시각 방향만 빠르게(테마 고르기 없이) | (디자인 꾸러미) frontend-design | |
| 디자인 기준(DESIGN.md)·분위기 참고 | (디자인 꾸러미) design-reference, 근거 자료는 ui-ux-pro-max | |
| 움직임·눌림·전환 손맛 | (디자인 꾸러미) emil-design-eng | |
| 로그인·권한·DB·RLS·마이그레이션 | db-security-check, security-and-hardening | `코드 레시피` + Supabase |
| 사용자 입력·외부 연동·AI 호출 | security-and-hardening | |
| 화면·기능을 바꾼 PR 올리기 전 버전·CHANGELOG·새 소식 | version-bump | |
| 한국어 글(README·안내·PR) 다듬기 | humanize-korean | |
| 반복 작업을 스킬로 만들기 | skill-creator | |
| 이런 스킬 있나? | find-skills | |
| 게임 | (게임 꾸러미) game-director부터 | |
| 발표자료·포트폴리오·앱 소개 페이지·보안 감사·앱 지도·브라우저 자동화 | (부가 꾸러미) ppt·portfolio·app-intro·security-audit·floorplan·agent-browser | 포트폴리오(채용용)·소개 페이지(쓸 사람용)는 '업데이트'라고 할 때만 |
| 리뷰·검토 AI 의견을 받음 | receiving-code-review | |
| 도표(구조도·순서도·간트 등) | (부가 꾸러미) diagram-design | |
| 차트 뭘 쓸지(막대·선·캔들스틱·호라이즌·코드·카토그램 등, 이중축 금지): 차트 고르기 문서부터 | (부가 꾸러미) diagram-design | |
| 요즘 반응·최근 이슈 모으기 | (부가 꾸러미) last30days | |
| 완료·통과라고 말하기 전 | verification-before-completion | |
| 일을 마침 | session-log | |
| 노트 업데이트(낡은 '지금 상태') | session-log | 보관함 `90 대시보드/지금 상태 점검` |

## 하지 않는 것

- 표에 없는 스킬을 찾느라 스킬 폴더 전체를 읽지 않는다.
- 노트 본문을 여러 장 한꺼번에 읽지 않는다(제목으로 고른 1~2장만).
- 추천은 힌트다. 한 파일만 고치는 일이면 code-graph를 건너뛴다.
