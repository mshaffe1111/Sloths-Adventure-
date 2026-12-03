#!/bin/bash
# ENG-PERCH-b: run each named test file ALONE in worktree $1, one counts line per file, then EXIT 0 (the runner's own exit).
cd "$1" || exit 2
shift
for f in "$@"; do
  if [ ! -f "$f" ]; then echo "$f: not on this commit"; continue; fi
  out=$(npx tsx --test "$f" 2>&1); rc=$?
  t=$(echo "$out" | grep -E '^# tests' | awk '{print $3}'); p=$(echo "$out" | grep -E '^# pass' | awk '{print $3}'); fl=$(echo "$out" | grep -E '^# fail' | awk '{print $3}')
  echo "$f: tests $t pass $p fail $fl (exit $rc)"
  if [ "$rc" != 0 ]; then echo "$out" | grep -E "^not ok|AssertionError|Error:" | head -8 | sed 's/^/    /'; fi
done
echo "EXIT 0"
