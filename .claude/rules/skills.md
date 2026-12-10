---
paths:
  - ".claude/skills/**"
  - ".agents/skills/**"
  - "src/domain/skill*"
  - "src/components/Skill*"
  - "supabase/functions/**/skill*"
  - ".github/workflows/*skill*"
---
# 스킬 규칙(CLAUDE.md에서 옮김, 2026-12-10)

- 스킬 원본은 minho-nim/minoffia-skills의 .claude/skills(앱 스킬 탭이 읽는다). 앱 없이 개발할 때는 그 저장소의 플러그인(minoffia-core)·길잡이·노트 찾기·훅을 쓴다([미노피아 키트](docs/KIT.md)). 여러 저장소를 받은 세션에서 다른 저장소의 스킬은 그 저장소 파일을 고칠 때만 쓰이므로, 쓰려는 프로젝트에 '프로젝트에 넣기'로 복사해 둔다. 이 저장소(.claude/skills)의 skill-creator로 새 스킬을 만들고 find-skills로 찾는다. 외부 스킬 설치는 소유자 승인 뒤에만, 전역(-g)·확인 건너뛰기(-y) 없이, 내용을 읽고 라이선스와 함께 커밋한다. 스킬의 제목·설명은 쉬운 한국어로(이름 name은 짧은 영어). 프로젝트 저장소에는 스킬 탭 '프로젝트에 넣기'(Actions 스킬 넣기)로 .agents/skills·.claude/skills에 넣는다.
