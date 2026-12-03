#!/bin/sh
# usage: readers.sh <worktree> <label>: each tower.ts reader alone, its counts line, EXIT per file
S=/tmp/claude-0/-home-user-Sloths-Adventure-/5a2ecb55-8d16-5d37-9d59-c6f5092a432b/scratchpad
cd "$1" || exit 2
out=$S/logs/readers-$2.txt; : > $out
for f in $(grep -v towerWallOn $S/readers.txt); do
  [ -f "$f" ] || { echo "$f: MISSING" >> $out; continue; }
  npx tsx --test "$f" > $S/logs/r-$2-$(basename $f).txt 2>&1; rc=$?
  echo "$f: $(grep -E '^# (tests|pass|fail)' $S/logs/r-$2-$(basename $f).txt | tr '\n' ' ') EXIT $rc" >> $out
done
echo "EXIT 0" >> $out
