---
name: code-graph
description: "코드 연결 그래프. 바꿀 곳이 여러 파일에 걸칠 때, 파일을 하나씩 열기 전에 관련 함수·파일과 영향받는 곳을 먼저 찾는다. 한 파일만 고치는 일에는 쓰지 않는다."
metadata:
  minoffia-category: 시작·구조
  minoffia-related: repo-map
---

# 코드 연결 그래프

> **minoffia 메모:** 미노피아가 만든 스킬. 순서: Gortex(이미 깔려 있을 때만) → graphify(graphifyy, 버전 고정) → repo-map. 앞의 것이 안 되면 다음으로 넘어간다.

## 지시서용 요약

- 준비(한 번): `echo graphify-out/ >> .git/info/exclude; pip install -q graphifyy==0.9.95 && graphify update . > /dev/null`
- 찾기: `graphify query "<영어 핵심어 2~4개>" --budget 800` (코드 이름은 영어로 검색)
- 영향: `graphify affected "<바꿀 함수 이름>"`
- 끝나면 graphify-out 폴더를 지운다(커밋하지 않는다).

## Gortex가 이미 있을 때(`command -v gortex`)

Gortex(Apache-2.0)는 코드 전체를 그래프로 만들어 "누가 부르나·바꾸면 어디가 영향받나"를 짧게 답한다. 2026-11-30 미노피아 저장소(1,124개 파일)로 시험한 결과:
- 그래프 만들기 17초. `query callers`·`query dependents` 답은 0.4KB 안팎으로, 함수를 고친 뒤 화면·시험까지 이어지는 줄을 정확히 짚었다.
- 문장으로 묻는 `context -t "..."`는 엉뚱한 파일을 짚었다. **함수 이름으로만** 묻는다.

- 준비: `DO_NOT_TRACK=1 gortex daemon start --detach && gortex track . --loading-wait 300s`
- 이름 찾기: `gortex query symbol <이름>`
- 부르는 곳: `gortex query callers <이름>`
- 영향: `gortex query dependents "<파일>::<이름>"` (symbol 결과의 ID 그대로)
- 끝나면: `gortex daemon stop`

설치는 이 스킬이 하지 않는다. 내 컴퓨터에는 GitHub 릴리스 파일을 한 번 받아 두면 된다. 클라우드 세션은 릴리스 다운로드가 막혀 있어 Go 1.27로 직접 빌드해야 하는데, 3분 반이 걸리고 파일이 364MB라서 기본으로는 쓰지 않는다.
