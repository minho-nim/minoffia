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
| mina-overall | 미니엉 | 초록 멜빵 원피스, 분홍 리본, 크림 블라우스 |
| mina-winter | 미니엉 | 머리띠·털 귀마개, 크림 니트·목도리, 남색 치마, 레그워머 |
| mina-berry | 미니엉 | 꽃·열매 화관, 와인색 볼레로, 크림 프릴 치마, 가방 |
| mina-ponytail | 미니엉 | 낮게 묶은 머리·크림 리본, 분홍 셔츠, 초록 긴 치마 |

## 미배정 (`spare/`, 사무실에 안 나옴)

역할은 늘리지 않는다(2026-12-01 소유자 결정): 사무실에는 실제 AI 8명만. 나머지는 앱 팀 관리 탭의 '미배정 캐릭터'(`src/assets/office/unassigned/`)로 넣는다.
| 파일 이름 | 모습 | 메모 |
|---|---|---|
| oldsearch | 갈색 머리 안경 회사원, 조끼, 차트 태블릿 | 예전 검색 |
| navyglasses | 남색 머리 안경 회사원 | Claude와 머리색 비슷 |
| bunglasses | 똥머리 안경 여성, 초록 조끼, 태블릿 | |
| oldmino | 은발, 검은 점퍼, `>_` 노트북 | 예전 미노. 몸 비율 줄임 |
| silvercoffee | 은발, 와인색 재킷, 커피 | 원래 은발 얼굴 그대로(검은 머리 색칠은 얼굴이 지저분해져 되돌림). 몸 비율 줄임 |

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

- **앱 크기:** 새 캐릭터는 원본보다 약 10% 날씬해서, 앱에 넣을 때 캐릭터 키를 사무실 폭의 21/300 → **23/300**으로 올린다(`src/styles.css` `.agent.is-art img` height, 원본과 머리 크기 같게, 2026-12-01 소유자 "원본처럼").

## 사무실 배경 (새 배치)
새 배경(후보) `office-new.png` — 평면도와 위치 일치 확인(2026-12-01). 평면도 `office-plan.png`, 위치 표시 `office-plan-marks.png`, 좌표 원본 `office_plan.py`. 그림이 오면 이 값으로 src/office/layout.ts·OfficeView.tsx(RACK_X 등)를 바꾼다. 콘셉트는 Claude가 정함(2026-12-01 소유자 "알아서").

- **새 배치:** 일의 흐름대로: 복도 가운데 접수(미니엉) → 위 가운데 기획실 → 위 오른쪽 개발실 → 아래 오른쪽 터미널실(검사·배포). 리서치실은 기획실 옆(위 왼쪽), 휴게실은 아래 왼쪽. 방 다섯 개 그대로(2026-12-01 소유자).
- **가구:** 기획실 긴 회의 테이블+의자 4·화이트보드·발표 화면 / 개발실 뒷벽 따라 책상 4개 한 줄(모니터 2대씩) / 리서치실 책장·지구본·책상 2 / 터미널실 랙 3개·책상 2 / 휴게실 ㄱ자 소파·커피 카운터 / 복도 접수 카운터·깔개·화분.
- **좌표:** 평면도의 자리·모니터·랙·문·휴게 자리 좌표는 여기서 정했습니다(아래 위치 안내). 그림이 오면 layout.ts를 이 값으로 바꾸고, 그림이 조금 어긋나면 그림 쪽을 맞춥니다.
- **콘셉트:** 따뜻한 나무 스튜디오(회사 사무실 아님). 리서치=도서관 구석(초록 러그·책장), 기획=회의실(주황 러그·포스트잇), 개발=밤 작업실(청록 카펫·전구 줄), 터미널=기계실(회청 타일·상태등), 휴게=소파·커피 카운터 구석, 복도=크림 나무 바닥(화분 2개까지). 창문·온실 없음, 자잘한 소품 적게(2026-12-01 소유자). 방 구분은 러그·조명·소품으로.
- **크기:** 1200×896(앱 좌표 300×224의 4배).
- **비워 둘 곳:** 의자 앞 바닥과 복도. 메모판 자리(접수 카운터 아래)는 바닥만. 글자·로고·사람 없음(방 이름은 앱이 붙임).
- **말풍선:** 캐릭터 머리 위에 상태 말풍선이 뜹니다. 자리 바로 뒤에 높은 가구를 두지 않습니다.
- **꽉 차게:** 원본처럼: 벽마다 가구, 모서리마다 화분·소품, 벽마다 걸린 것, 바닥 무늬. 방 가운데만 비워 캐릭터 자리로. 같은 대화에서 여러 번 고치면 그림이 망가지니 새 대화에서 한 번에 받기(2026-12-01).
- **캐릭터 크기:** 가구는 캐릭터 키(약 90px)에 맞춰 책상이 허리 높이. 모니터 화면은 원본처럼 우리 쪽으로 보여도 됨(장식). 캐릭터는 손에 든 노트북·태블릿으로 일함.
- **원래 그림:** 원래 사무실 그림은 그림 AI에 올리지 않습니다(그대로 베낌).
- **앱에서:** 캐릭터 발밑 옅은 그림자, 배경 색 살짝 낮추기(채도 0.85·대비 0.92).

### 사무실 프롬프트 (새 대화, 사진 ① office-plan.png ② 캐릭터 모음)
```
The first image is a simple flat layout plan of my office (top-down oblique view, 1200 x 896). Draw a brand-new, cozy, lived-in pixel art office map from it, like a finished life-sim game map. Follow the plan for where each room, wall, doorway and corridor is.
Make every room feel full and busy like a real working office, but tidy: furniture lines every wall, every corner has a plant or a prop, every wall has something hanging on it, and the floors have texture (wood planks, carpet tiles, patterned rugs). Keep the middle of each room open floor where the characters stand.
Each room has its own wall color, floor and one big signature object:
- Research room (top left): warm brown wood floor and walls. Bookshelves along the left and back walls, a big globe, a framed world map, a reading desk with a glowing lamp, stacks of books, a round green patterned rug, plants in the corners.
- Planning room (top center): pale yellow walls, light wood floor. A big kanban board full of sticky notes on the back wall, a second whiteboard, a long meeting table with chairs around it and a blueprint on it, a cream and orange patterned rug, shelves with binders, plants.
- Dev room (top right): deep navy walls, dark blue carpet tiles. A large glowing code screen on the back wall, four desks in a row with two monitors, keyboards and mugs each, office chairs, a tall plant in each corner, a small shelf with gadgets.
- Server room (bottom right): blue-gray metal walls and tile floor. Five tall server racks in a row along the back wall with small green status lights, a framed rocket picture, two work desks with monitors at the bottom, a small red alarm light, tidy cable trays on the wall.
- Lounge (bottom left): soft green walls, warm wood floor. A big coffee counter with a coffee machine and cups, a green sofa with cushions and a blanket, two armchairs, a coffee table on a patterned rug, a bookshelf, framed pictures, plants in every corner.
- Corridor: cream wood floor, one long patterned runner rug, a rounded wooden reception counter in the middle with a small plant, two plants at the ends, a doormat at the exit door.
Match the art style of the chibi characters in the second image: fine smooth pixels, thick dark brown outlines, soft shading, warm colors. Scale furniture for chibi characters about 90 pixels tall (desks reach their waist).
No people, no text, no labels, no logos. Same image size and aspect ratio as the plan.
```
