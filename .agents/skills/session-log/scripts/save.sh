#!/usr/bin/env bash
# 세션 노트를 옵시디언 보관함(minoffia-notes)의 '50 기록/세션/'에 올린다. main에는 직접 쓰지 않고 브랜치로 push한다
# (보관함 Actions '세션 기록 받기'가 그 폴더의 노트만 main으로 옮긴다). 강제 push 없음.
# 사용: save.sh <노트 파일> <파일 이름.md> [브랜치] [폴더]
# 폴더: 기본 "50 기록/세션", 그 밖에 "40 지식/코드 레시피"·"40 지식/오류 해결"·"40 지식/소유자 결정",
#       그리고 "10 프로젝트/<프로젝트>[/<앱>]"(파일 이름이 '… 지금 상태.md'일 때만)
set -euo pipefail
note="${1:?노트 파일을 주세요}"
name="${2:?파일 이름을 주세요}"
branch="${3:-session-log/$(date -u +%Y%m%d-%H%M)-$RANDOM}"
folder="${4:-50 기록/세션}"
case "$folder" in
  "50 기록/세션"|"40 지식/코드 레시피"|"40 지식/오류 해결"|"40 지식/소유자 결정") ;;
  "10 프로젝트/"*)
    case "$folder" in *..*|*//*|*/) echo "폴더가 올바르지 않아요: $folder" >&2; exit 2;; esac
    case "$name" in *" 지금 상태.md"|*" 지금 상태") ;; *) echo "프로젝트 폴더에는 '… 지금 상태.md'만 올려요" >&2; exit 2;; esac
    [ "$(printf '%s' "$folder" | tr -cd '/' | wc -c)" -le 2 ] || { echo "프로젝트 폴더는 두 단계까지만 돼요" >&2; exit 2; };;
  *) echo "폴더는 '50 기록/세션'·'40 지식/코드 레시피'·'40 지식/오류 해결'·'40 지식/소유자 결정'·'10 프로젝트/…'(지금 상태)만 돼요" >&2; exit 2;;
esac
repo_url="${NOTES_REPO_URL:-https://github.com/minho-nim/minoffia-notes.git}"
dir="${NOTES_DIR:-${TMPDIR:-/tmp}/minoffia-notes-session}"

[ -s "$note" ] || { echo "노트가 비었어요: $note" >&2; exit 2; }
case "$name" in */*|*..*|.*) echo "파일 이름이 올바르지 않아요: $name" >&2; exit 2;; esac
case "$name" in *.md) ;; *) name="$name.md";; esac
case "$branch" in main|master|release) echo "main·release에는 올리지 않아요" >&2; exit 2;; esac
# 비밀값처럼 생긴 글자가 있으면 올리지 않는다
if grep -Eq '(gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|sk-[A-Za-z0-9]{20,}|AIza[0-9A-Za-z_-]{30,}|eyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}|-----BEGIN [A-Z ]*PRIVATE KEY)' "$note"; then
  echo "비밀값처럼 보이는 글자가 있어 올리지 않았어요. 지우고 다시 하세요." >&2; exit 3
fi

if [ ! -d "$dir/.git" ]; then
  git clone -q --depth 20 "$repo_url" "$dir" || { echo "보관함을 받을 수 없어요(권한·네트워크). 보고 끝에 노트를 붙이세요." >&2; exit 4; }
fi
git -C "$dir" fetch -q origin +refs/heads/main:refs/remotes/origin/main || { echo "보관함을 받을 수 없어요. 보고 끝에 노트를 붙이세요." >&2; exit 4; }
if git -C "$dir" ls-remote --exit-code --heads origin "$branch" >/dev/null 2>&1; then
  git -C "$dir" fetch -q origin "$branch"
  git -C "$dir" checkout -q -B "$branch" FETCH_HEAD
  # main의 최신을 받아 둔다(보관함 Actions가 '지금 상태'를 덮지 않으려고 갈라진 지점을 본다). 충돌하면 그대로 둔다
  git -C "$dir" -c user.name=minoffia -c user.email=minoffia@users.noreply.github.com merge -q --no-edit origin/main >/dev/null 2>&1 || git -C "$dir" merge --abort >/dev/null 2>&1 || true
else
  git -C "$dir" checkout -q -B "$branch" origin/main
fi
mkdir -p "$dir/$folder"
cp "$note" "$dir/$folder/$name"
git -C "$dir" add "$folder/$name"
if git -C "$dir" diff --cached --quiet; then echo "바뀐 것이 없어요(이미 올림)."; exit 0; fi
git -C "$dir" -c user.name="${GIT_AUTHOR_NAME:-minoffia session}" -c user.email="${GIT_AUTHOR_EMAIL:-minoffia@users.noreply.github.com}" commit -q -m "${folder##*/}: ${name%.md}"
for i in 1 2 3 4; do
  if git -C "$dir" push -q -u origin "$branch"; then echo "올림: $folder/$name (브랜치 $branch)"; exit 0; fi
  sleep $((2 ** i))
done
echo "push하지 못했어요. 보고 끝에 노트를 붙이세요." >&2
exit 5
