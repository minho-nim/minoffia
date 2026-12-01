# 사무실 캐릭터 새 그림

인스타그램에서 받은 원래 그림을 소유자가 그림 AI(ChatGPT)로 직접 만든 그림으로 바꾸는 작업(2026-12-01 시작).
8명이 다 모여서, 소유자가 말하면 `src/assets/office/characters/`에 한 번에 바꿔 넣는다(같은 파일 이름).

## 규칙
- 그림 AI: **ChatGPT**, 한 명마다 새 대화. 첫 사진은 화풍 기준(여자는 미니엉, 남자는 Codex 원본), 둘째는 참고 캐릭터.
  제미니는 도트가 굵고 색이 옅어 팀과 화풍이 달라서 쓰지 않는다.
- 한 장에 서기(왼쪽)·걷기(오른쪽) 두 자세, 흰 배경.
- 처리(`proc` 방식): 배경 지우기 → 서기 키 150px, 걷기도 같은 배율 → 두 그림을 같은 크기 판에 발 맞춤
  (앱이 그림을 같은 높이로 그려서, 크기가 다르면 걸을 때 커졌다 작아진다).
- 맞출 기준: 머리가 키의 43~49%(2등신), 테두리 짙게. 다르면 몸 비율 줄이기·테두리 진하게로 맞춘다.
- 색만 바꾸는 건 직접 한다. 머리·옷 모양이나 두 캐릭터 섞기는 하지 않는다(화풍이 깨짐, 소유자가 취소함).

## 확정 8명 (`sprites/`)
| 파일 이름 | 역할 | 모습 | 메모 |
|---|---|---|---|
| mina | 미니엉 · 접수 | 빨간 단발, 카디건, 서류판 | 기준 그림 |
| claude | Claude · 기획 | 남색 긴 머리, 금테 안경, 태블릿 | |
| codex | Codex · 개발 | 검은 머리, 헤드폰, 남색 점퍼, `</>` 노트북 | 기준 그림. 점퍼를 검정→남색으로(미노와 구분) |
| studioA | Studio A · 검수① | 보라 머리, 회색 조끼, 돋보기·◆ 노트북 | |
| studioB | Studio B · 검수② | 민트 머리, 초록 조끼, 돋보기·◆ 노트북 | A와 짝 |
| search | 검색 · 조사 | 흰 웨이브, 상어 모자, 검색 태블릿 | 소유자 게임 캐릭터. 테두리 진하게 고침 |
| firecrawl | Firecrawl · 본문 읽기 | 연한 일자 머리+보라, 베레모, 불꽃 책 | 소유자 게임 캐릭터. 테두리 진하게 고침 |
| ci | 미노 · 검사·배포 | 검은 캡, 빨간 눈, 회색 후드, `>_` 노트북 | 소유자 게임 캐릭터 |

## 스킨 (`skins/`, 같은 캐릭터의 다른 옷)

나중에 캐릭터마다 그림을 갈아끼우는 스킨 기능을 만든다(2026-12-01 소유자). 지금 기본은 `sprites/`.

| 파일 | 캐릭터 | 모습 |
|---|---|---|
| ci-black | 미노 | 검은 캡, 검은 점퍼·카고 바지(처음 받은 그림) |

## 미배정 (`spare/`, 사무실에 안 나옴)

역할은 늘리지 않는다(2026-12-01 소유자 결정): 사무실에는 실제 AI 8명만. 나머지는 앱 팀 관리 탭의 '미배정 캐릭터'(`src/assets/office/unassigned/`)로 넣는다.
| 파일 이름 | 모습 | 메모 |
|---|---|---|
| oldsearch | 갈색 머리 안경 회사원, 조끼, 차트 태블릿 | 예전 검색 |
| navyglasses | 남색 머리 안경 회사원 | Claude와 머리색 비슷 |
| bunglasses | 똥머리 안경 여성, 초록 조끼, 태블릿 | |
| oldmino | 은발, 검은 점퍼, `>_` 노트북 | 예전 미노. 몸 비율 줄임 |
| silvercoffee | 검은 머리, 와인색 재킷, 커피 | 원래 은발 → 검은 머리로. 몸 비율 줄임 |
| game5 | 검은 머리, 검은 제복 재킷(빨간 리본·십자 배지), 긴 바지, 태블릿·커피 | 게임 5번. 윗옷은 두 번째 그림, 바지는 첫 그림에서 허리로 이어 붙임 |
| game2 | 은발 포니테일, 장미 장식 | 제미니 그림이라 화풍 다름. GPT로 다시 만들 예정 |

## 남은 일
- 미배정으로 더 그릴 것: 게임 캐릭터 10명(순서 5·9·8·6·10·1·3·4·7·2, 2번은 GPT로 다시). 배치표·프롬프트: https://claude.ai/artifact/8LXNEPwE38F4BJWMQpxWrY
- 앱에 넣기 → 휴대폰·PC 데모 확인 → PR (배포는 소유자가 말할 때)
- source/: 그림 AI 원본(흰 배경, 서기·걷기 한 장)

## 캐릭터 규칙
- **파일 이름:** 사무실 캐릭터는 `src/assets/office/characters/<id>-stand.png`, `-walk.png`. id는 mina·claude·codex·studioA·studioB·search·firecrawl·ci 8개뿐이고 바꾸지 않습니다. 걷기가 없으면 서기 그림이 쓰입니다.
- **크기:** 서기 키 150px 안팎(원래 그림 152px), 폭 80px 안팎. 서기·걷기는 같은 크기 판에 발 바닥을 맞춥니다. 크기가 다르면 걸을 때 커졌다 작아집니다.
- **배경:** 투명 PNG. 흰 배경 찌꺼기나 반투명 테두리 없이.
- **비율:** 머리가 키의 43~49%(2등신). 벗어나면 몸만 줄이거나 늘려 맞춥니다.
- **화풍:** ChatGPT, 한 명마다 새 대화. 첫 사진은 기준 그림(여자 미니엉, 남자 Codex). 짙은 갈색 테두리, 매끈한 도트 느낌 일러스트. 색을 줄인 진짜 도트로는 바꾸지 않습니다(사무실 크기에서 티가 안 나고 눈 색만 흐려짐).
- **방향·자세:** 얼굴은 왼쪽을 살짝 보는 3/4. 서기는 두 발 모으고, 걷기는 한 발 앞으로. 표정은 두 그림이 같게.
- **소품:** 태블릿·노트북은 화면이 캐릭터 쪽, 우리에게는 뒷면. 무기·동물·인형·빛 효과는 넣지 않습니다.
- **구분:** 휴대폰에서 캐릭터 키는 약 25~38px. 머리색·모자·옷 색으로 서로 구분되게 하고, 같은 방 사람끼리 비슷하지 않게 합니다(예: Codex·미노 옷 색).
- **미배정:** `src/assets/office/unassigned/<이름>-stand|walk.png`. 사무실에는 안 나오고 팀 관리 탭에만 보입니다. 역할은 늘리지 않습니다(사무실은 실제 AI 8명만).
- **스킨:** 같은 캐릭터의 다른 옷은 `docs/office-art/skins/`에 모읍니다. 갈아끼우는 기능은 아직 없습니다(나중에 팀 관리 탭에).
- **작업 순서:** 그림 받기 → 배경 지우기·크기 맞추기 → 팀 옆에 세워 비교 → 작업 브랜치 chore/office-art에 저장 → 다 모이면 앱에 한 번에 넣고 휴대폰·PC 데모 확인 → PR. 배포는 소유자가 말할 때.

## 사무실 배경 규칙 (다시 그릴 때)
2026-12-01 소유자: 방 다섯 개는 그대로, 배치와 가구만 새로. 그림을 먼저 받고 layout.ts 좌표를 그림에 맞춘다. 원래 그림·평면도는 올리지 않는다(그대로 따라 그림).

- **바뀌어도 됨:** 방 위치·모양·크기, 가구 종류와 배치, 장식, 색. 방 개수는 그대로 다섯 개이고, 공간을 더 만들지 않습니다(2026-12-01 소유자).
- **꼭 있어야 함:** 앱이 쓰는 다섯 공간: 리서치실(2자리), 개발실(책상 4개), 터미널실(서버 랙 3개 + 책상 2개), 기획실(테이블 + 의자 4개), 휴게실(8명 쉴 곳). 그리고 미니엉 접수 자리 + 메모판 빈 공간, 방을 잇는 복도와 문, 아래쪽 출입문.
- **말풍선:** 캐릭터 머리 위에 상태 말풍선이 뜹니다. 자리 바로 뒤에 책장·랙처럼 높은 가구를 붙이지 않고 위쪽에 여유를 둡니다.
- **크기:** 가로:세로 4:3 정도(1200×896 권장). 휴대폰에서 작게 보이니 방마다 바닥색이 확실히 달라야 합니다.
- **비워 둘 곳:** 책상 앞 바닥(캐릭터가 서는 곳)과 복도 가운데는 가구 없이. 그림에 글자·로고·사람은 넣지 않습니다(방 이름은 앱이 붙임).
- **그 다음:** 그림이 오면 제가 방·자리·문·모니터·랙·휴게 자리 좌표를 새로 재서 layout.ts를 고칩니다(코드라 PR, 휴대폰·PC 데모 확인). 원래 그림은 쓰지 않습니다.

### 사무실 프롬프트
```
Design a brand-new, original cozy pixel art office map for my team of chibi characters (shown in the attached image). Match their art style: fine smooth pixels, thick dark brown outlines, soft shading, warm cute colors. Top-down oblique view like a cozy life-sim game map, wide image with a 4:3 aspect ratio (about 1200 x 896).
You are free to choose where each room goes, the room shapes, and the furniture and decorations, but there must be exactly these five rooms plus a reception area and corridors, nothing more. The areas, each easy to tell apart by its floor color and furniture, even when the image is shown small on a phone:
1. Research room: bookshelves and a reading table, room for 2 workers at desks.
2. Dev room: 4 desks with monitors, each with a chair in front.
3. Server room: 3 tall server racks standing side by side with status lights, plus 2 desks with monitors.
4. Planning room: one table with 4 chairs around it, whiteboards.
5. Lounge: a sofa and armchairs, plants, space for about 8 people to relax.
6. A reception spot near the middle with open floor space and an empty wall or floor area for a notice board.
7. Corridors connecting every room through clear doorways, and one exit door at the bottom.
Keep floors in front of desks and in corridors open so characters can stand there, and leave some empty space above each seat (no tall furniture right behind it) because speech bubbles appear above the characters' heads. No people, no text, no labels, no logos.
```
캐릭터 프롬프트: https://claude.ai/artifact/8LXNEPwE38F4BJWMQpxWrY
