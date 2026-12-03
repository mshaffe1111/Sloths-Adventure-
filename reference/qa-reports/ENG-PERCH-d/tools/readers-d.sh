#!/bin/bash
# ENG-PERCH-d: each reader alone, in a clean worktree at $1, one line a file (the base's form: ENG-PERCH-b/logs/readers-base-1451a3bfa.txt),
# then the full unit suite once, alone (CLAUDE.md's list). Usage: readers-d.sh <commit> <worktree> <logdir> <list>
C=$1; W=$2; L=$3; LIST=$4
cd "$W" && git checkout -q --detach "$C" || exit 2
out=$L/readers-$C.txt; : > $out
while read -r f; do
  npx tsx --test "$f" > "$L/reader-tmp.txt" 2>&1; e=$?
  t=$(grep -E '^# tests' "$L/reader-tmp.txt" | awk '{print $3}'); p=$(grep -E '^# pass' "$L/reader-tmp.txt" | awk '{print $3}'); x=$(grep -E '^# fail' "$L/reader-tmp.txt" | awk '{print $3}')
  echo "$f: tests $t pass $p fail $x (exit $e)" >> $out
done < "$LIST"
rm -f "$L/reader-tmp.txt"; echo "EXIT 0" >> $out
npx tsx --test src/audio/*.test.ts src/game/*.test.ts src/components/*.test.ts src/components/**/*.test.ts src/game/gen2/*.test.ts src/game/gen2/worlds/*.test.ts src/game/art/*.test.ts > $L/unit-full-$C.txt 2>&1; echo "EXIT $?" >> $L/unit-full-$C.txt
