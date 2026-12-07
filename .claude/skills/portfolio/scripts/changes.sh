#!/usr/bin/env bash
# 포트폴리오 재료: <날짜> 뒤 main에 병합된 커밋(PR)과 그 '왜:' 줄. AI 호출 없음.
# '왜:' 줄은 PR 설명에 있어서, gh가 로그인돼 있으면 PR 설명에서 읽는다(없으면 커밋 본문만 본다).
# 사용: bash changes.sh <저장소 폴더> <YYYY-MM-DD> [앱 폴더(예: minially)]
set -euo pipefail
repo=${1:?저장소 폴더}; since=${2:?날짜 YYYY-MM-DD}; sub=${3:-}
[[ "$since" =~ ^[0-9]{4}-[0-9]{2}-[0-9]{2}$ ]] || { echo "날짜는 YYYY-MM-DD"; exit 1; }
cd "$repo"
ref=main; git rev-parse -q --verify origin/main >/dev/null && ref=origin/main
paths=(); [ -n "$sub" ] && paths=(-- "$sub")
echo "# $(basename "$(git rev-parse --show-toplevel)") · $since 뒤 · ${sub:-전체} · 기준 $(git rev-parse --short "$ref")"
slug=""
if command -v gh >/dev/null 2>&1; then
  slug=$(git remote get-url origin 2>/dev/null | sed -E 's#.*github\.com[:/]##; s#\.git$##' | grep -E '^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$' || true)
fi
n=0
while IFS=$'\t' read -r h d s; do
  n=$((n+1)); echo "- $d $s ($h)"
  why=$(git log -1 --format=%b "$h" | grep -m1 -E '^(왜|이유):' || true)
  pr=$(echo "$s" | grep -oE '\(#[0-9]+\)$' | tr -dc '0-9' || true)
  if [ -z "$why" ] && [ -n "$pr" ] && [ -n "$slug" ]; then
    why=$(gh api "repos/$slug/pulls/$pr" --jq '.body // ""' 2>/dev/null | grep -m1 -E '^(왜|이유):' | cut -c1-200 || true)
  fi
  [ -n "$why" ] && echo "  $why"
done < <(git log "$ref" --first-parent --since="$since 00:00 +0900" --format=$'%h\t%as\t%s' "${paths[@]}")
echo "병합된 커밋: ${n}개"
[ -n "$(git rev-parse --is-shallow-repository 2>/dev/null | grep true || true)" ] && echo "주의: 얕은 복제라 오래된 기록이 빠졌을 수 있음(git fetch --unshallow)"
