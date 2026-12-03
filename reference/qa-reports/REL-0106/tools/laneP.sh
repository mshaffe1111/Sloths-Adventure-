#!/bin/bash
# REL-0106 lane P (paintcheck, the three CI parts, one at a time) on a FROZEN worktree $1, out $2
W=$1; O=$2; mkdir -p $O; SUM=$O/fullset.txt; cd "$W" || exit 9
echo "== lane P on $(git rev-parse --short=9 HEAD) start $(TZ=America/New_York date +'%-I:%M %p')" >> $SUM
g() { local name=$1; shift; local t0=$SECONDS; ( eval "$@" ) > "$O/g-$name.txt" 2>&1; local rc=$?; echo "EXIT $rc" >> "$O/g-$name.txt"
  if [ $rc -eq 0 ]; then v=PASS; else v=FAIL; fi; echo "P $name $v (exit $rc, $((SECONDS-t0)) s) at $(TZ=America/New_York date +'%-I:%M %p')" >> $SUM; }
g paint0 "npx tsx tools/engine/paintcheck.ts --part 0/3"
g paint1 "npx tsx tools/engine/paintcheck.ts --part 1/3"
g paint2 "npx tsx tools/engine/paintcheck.ts --part 2/3"
echo "== lane P done $(TZ=America/New_York date +'%-I:%M %p')" >> $SUM
