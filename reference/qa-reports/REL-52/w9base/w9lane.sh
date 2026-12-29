#!/bin/bash
# w9lane.sh <branch>: in this worktree: the lane's tip, main merged in with word by word settling; says what is left; commits nothing
SP=/tmp/claude-0/s/814435744300/scratchpad; git merge --abort 2>/dev/null; git checkout -q --force --detach origin/$1 || exit 1
git -c merge.conflictStyle=diff3 merge --no-commit --no-ff origin/main 2>&1 | grep -E "CONFLICT|error|fatal"
U=$(git diff --name-only --diff-filter=U); echo "$U" | grep -q stripInkData && git checkout --theirs src/game/stripInkData.ts
F=$(for f in $U; do [ "$f" != src/game/stripInkData.ts ] && [ -f "$f" ] && grep -lI "<<<<<<<" "$f"; done); [ -n "$F" ] && python3 $SP/tools/wordmerge.py $F
echo "$U" | grep -q stripInkData && node tools/perf/stripink.mjs | tail -1
