---
name: version-bump
description: "버전 올리기·기록. 화면이나 기능을 바꾼 PR을 올리기 전, '버전 올려', '변경 기록 써', '새 소식 넣어', '릴리스 노트', 'CHANGELOG', '앱에 버전 보이게'라고 할 때 쓴다. 바뀐 내용으로 MAJOR·MINOR·PATCH를 고르고, package.json(·lock) 버전, CHANGELOG 맨 위 항목, README '새 소식' 한 줄을 스크립트로 한 번에 맞춘다. 앱 화면 버전 표시와 version.json 버전 번호가 없으면 처음 한 번 넣는다."
metadata:
  minoffia-category: 배포
  minoffia-related: session-log, verification-before-completion
---

# 버전 올리기

> **minoffia 메모:** 미노피아가 만듦(2026-12-12 소유자 "미노피아 혹은 미니어리 같이 버전정보를 자동으로 기록하고 업데이트 하는 스킬"). 미노피아가 PR마다 하던 버전·CHANGELOG·README 새 소식 맞추기를 스크립트 하나로 묶었다. AI·인터넷 없음.

## 왜 하나

버전 번호는 '지금 운영에 무엇이 나가 있는지'를 사람과 AI가 같은 말로 부르는 이름이다. 번호만 올리고 기록을 안 남기면 나중에 "0.8.57에 뭐가 바뀌었지?"를 코드에서 다시 찾아야 하고, 화면·version.json에 번호가 없으면 배포가 정말 반영됐는지 커밋 해시로만 확인해야 한다. 그래서 세 곳(번호·기록·보이는 곳)을 같이 맞춘다.

## 1. 단계 고르기(MAJOR.MINOR.PATCH)

| 바뀐 것 | 단계 | 예 |
| --- | --- | --- |
| 오류 고침·다듬기·문구·스타일(`fix`·`style`·`refactor`·`perf`) | PATCH | 0.8.57 → 0.8.58 |
| 새 기능·새 화면(`feat`) | MINOR | 0.8.58 → 0.9.0 |
| 예전 데이터·주소·API가 안 맞게 바뀜(`feat!:`·BREAKING) | MAJOR | 1.4.2 → 2.0.0 |
| 문서·시험·정리만(`docs`·`test`·`chore`) | 안 올림 | |

- 앞자리가 0(0.x)인 앱은 아직 '만드는 중'이라 크게 바뀌어도 소유자가 1.0이라고 하기 전에는 MINOR로 올린다.
- 한 PR에 여러 가지가 섞이면 가장 큰 것 하나만 올린다. 같은 배포에 묶인 PR이 여러 개면 PR마다 올린다(미노피아 방식). 저장소가 '배포 때만 올린다'고 정해 두었으면(예: 미니어리 데스크톱) 그 규칙을 따른다.
- 한 번 쓴 번호는 다시 쓰지 않는다(배포·태그가 겹친다).
- 저장소 CLAUDE.md·인계 문서에 번호 규칙(다른 기록과 번호 맞추기, 버전 파일 위치)이 있으면 그것이 먼저다. 예: 미니어리는 `minially/desktop/package.json` 한 곳이 버전이고 `desktop/RELEASE-NOTES.md`를 같이 고친다.

## 2. 스크립트로 한 번에 맞추기

저장소 맨 위에서(스킬 폴더는 `.claude/skills/version-bump` 또는 `.agents/skills/version-bump`):

```bash
node <스킬 폴더>/scripts/bump-version.mjs patch \
  --title "채점 기록은 가운데 알림으로" \
  --why "소유자 \"평가는 왜 채팅으로 뜸?\": 채점 기록이 말풍선으로 떠서 누가 말한 것처럼 보였다 → 가운데 알림 한 줄로. 점수·판정은 그대로." \
  --news "업무 대화의 채점(평가) 기록을 말풍선 대신 가운데 알림 한 줄로"
```

- 단계 자리에 `auto`를 쓰면 `origin/main` 뒤 커밋 머리말로 고른다(`--base`로 바꿈). 문서·시험만 있으면 올리지 않고 끝난다.
- `--dry`로 먼저 미리 보기(파일 안 바꿈). 버전 파일이 다른 곳이면 `--pkg minially/desktop/package.json`, 기록 파일은 `--changelog`·`--readme`.
- 바꾸는 것: package.json 버전, 옆 package-lock.json의 같은 번호, CHANGELOG 맨 위 항목(`## 제목(v번호) — 한국 날짜` + 한 줄), README `## 새 소식` 바로 아래 한 줄. 새 소식 제목이 없으면 건너뛰고 알려 준다.
- CHANGELOG 한 줄(`--why`)은 **누가 무엇을 요청했고, 무엇이 어떻게 바뀌었고, 무엇은 그대로인지**를 쉬운 한국어로. 파일·함수 이름보다 화면에서 보이는 말로 쓴다(나중에 소유자가 읽는다).
- 새 소식(`--news`)은 한 줄, 쓰는 사람 눈으로("~가 ~로").

## 3. 보이는 곳(없으면 처음 한 번)

번호가 화면과 version.json에 없으면 배포 뒤 '정말 새 버전인지'를 확인할 수 없다. 처음 한 번만 넣으면 그 뒤로는 package.json만 올리면 따라온다. 방법은 [보이는 곳 넣기](references/app-version.md)(Vite 기준: 빌드 때 package.json 번호를 상수로 넣고, version.json에 `version` 칸을 더함).

- 이미 있으면(미노피아 머리 줄 `v0.8.59`, 미니어리 설정·업데이트 알림) 건드리지 않는다.
- 화면에 넣었으면 1400px·400px에서 확인한다(ui-check).

## 4. 확인

- 스크립트가 찍은 `이전 → 새 번호`와 바뀐 파일 목록을 결과 보고에 적는다.
- 타입 검사·시험·빌드를 다시 돌린다(버전 문자열을 확인하는 시험이 있을 수 있다).
- 배포했으면 운영 주소의 version.json(또는 화면 번호)이 새 번호인지 다시 읽고 나서 '반영됨'이라고 쓴다(verification-before-completion).
