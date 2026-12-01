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
위치 안내 그림: `office-guide.png` (방 경계·앉는 자리·모니터·문·상태등 랙·메모판·휴게 자리)

- **파일·크기:** `src/assets/office/background.webp`(png·jpg도 됨). 가로 1200 × 세로 896, 비율 300:224. 앱 좌표는 이 그림을 1/4로 줄인 300×224 기준입니다.
- **방 위치:** 리서치실 (8,6) 94×84 · 개발실 (108,6) 92×84 · 터미널실 (205,6) 87×84 · 기획실 (8,129) 109×86 · 휴게실 (190,129) 102×86. 그림에서는 4배(예: 리서치실 32,24부터 376×336).
- **앉는 자리:** 노란 점이 캐릭터 발 위치입니다. 책상은 발보다 위쪽(뒤)에 있어야 캐릭터가 책상 앞에 앉은 것처럼 보입니다. 리서치 2 · 개발 4 · 터미널 2 · 기획 4자리.
- **모니터 불빛:** 개발실 4대, 터미널실 2대의 화면 자리(하늘색 상자)에 앱이 불빛을 얹습니다. 그 위치에 모니터 화면이 있어야 합니다.
- **상태등 랙:** 터미널실 위쪽 x 235·250.5·265.7(폭 14, 위 14.6, 높이 29.6)에 앱이 GitHub·Cloudflare·Supabase 상태등을 겹쳐 그립니다. 그 자리에 서버 랙이 있어야 합니다.
- **문·길:** 방 문 앞(초록 점)과 가로 복도 높이 y=113을 따라 걷습니다. 문은 같은 자리에, 복도는 비워 둡니다. 출입문은 아래 가운데 (150,222).
- **접수·메모판:** 미니엉은 복도 (150,140)에 서고, 그 아래 (122,143) 52×34에 앱이 메모판을 얹습니다. 그 자리는 바닥만 두고 가구를 놓지 않습니다.
- **휴게 자리:** 휴게실 분홍 점 8곳(소파 앞 3, 안락의자 2, 바닥 3)에 쉬는 캐릭터가 섭니다. 소파·의자는 그 바로 위쪽에.
- **글자 없음:** 방 이름표는 앱이 방 왼쪽 위에 따로 붙입니다. 그림에는 글자·로고를 넣지 않습니다.
- **확인 방법:** 새 그림이 오면 원래 그림과 겹쳐 위 위치가 맞는지 봅니다. 조금 어긋나면 그림을 옮기고, 많이 어긋나면 layout.ts 좌표를 고칩니다(코드라 PR).

### 사무실 프롬프트(한 장)
원래 사무실 그림을 올리면 그대로 베껴서(저작권 문제 남음) 위치만 있는 평면도 `office-blockout.png`를 첫 사진으로 쓴다.
```
The first image is a simple flat layout plan of my office (top-down oblique view, 1200 x 896). Draw a brand-new, original, detailed cozy pixel art office from it. Follow the plan only for positions and sizes: rooms, walls, doors, corridor, and where each desk, chair, monitor, server rack, table, sofa, board and plant goes. Design every piece of furniture, the floor patterns, wall decorations and colors yourself, with new details, so it looks like a finished game map, not like the plan.
Match the art style of the chibi characters in the second image: fine smooth pixels, thick dark brown outlines, soft shading, warm cute colors.
Rooms: top left research room (wood floor, bookshelves, map and chart boards, a reading table on a rug, two desks), top middle dev room (blue carpet, four desks with two monitors each, a big code screen on the wall), top right server room (metal floor, five server racks with small status lights, two desks with monitors), bottom left planning room (yellow floor, a round table with four chairs, whiteboards, a pin board), bottom right lounge (green floor, a sofa, two armchairs, a coffee table, windows, plants). A beige corridor runs across the middle and down to the exit door at the bottom center.
Same image size and aspect ratio as the plan. No people, no text, no labels, no logos. Keep the middle of the corridor empty floor, because the app draws characters and a memo board there.
```
방별 프롬프트·캐릭터 프롬프트: https://claude.ai/artifact/8LXNEPwE38F4BJWMQpxWrY
