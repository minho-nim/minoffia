---
name: notes-find
description: "노트 찾기. 다른 프로젝트에서 이미 한 방법·지난 결정·같은 오류를 고친 기록이 필요할 때, 옵시디언 보관함(minoffia-notes)에서 관련 노트의 경로·제목만 찾는다. 본문은 고른 1~2장만 연다."
metadata:
  minoffia-category: 시작·구조
  minoffia-default: "true"
  minoffia-related: minoffia-guide, session-log
---

# 노트 찾기

> **minoffia 메모:** 미노피아가 만든 스킬(2026-11-30). 미노피아 앱 없이도 보관함을 직접 찾는다. AI 호출 없음, 규칙(낱말 맞추기)만.

## 보관함 위치

스크립트가 이 순서로 찾는다: `MINOFFIA_NOTES` 환경 변수 → 작업 폴더 옆 `../minoffia-notes` → `/home/user/minoffia-notes` → `~/minoffia-notes`.
클라우드 세션은 개발 저장소와 함께 **minoffia-notes를 붙여서** 연다. 내 컴퓨터는 옵시디언 보관함 폴더를 `MINOFFIA_NOTES`에 적어 둔다.

## 쓰는 법

```bash
node <이 스킬 폴더>/scripts/find.mjs "키보드 입력창"      # 관련 노트 최대 5개: 경로 · 제목 · 첫 줄
node <이 스킬 폴더>/scripts/find.mjs --toc               # 보관함 목차(90 대시보드/목차.md)
node <이 스킬 폴더>/scripts/find.mjs --recipes           # 코드 레시피 목록(40 지식/코드 레시피, 표 한 장은 '프로젝트 공통 기능 지도')
```

- 결과에서 필요한 노트 1~2장만 Read로 연다. 코드 레시피 노트의 GitHub 링크로 원본 최신 코드를 본다(노트의 코드 조각은 참고용).
- 보관함이 없으면 "보관함을 못 찾음"만 알리고 건너뛴다(일은 계속).
- 노트는 소유자의 지식이다. 내용을 고치거나 지우지 않는다(새로 쓰기와 프로젝트 '지금 상태' 고치기는 session-log로만).
