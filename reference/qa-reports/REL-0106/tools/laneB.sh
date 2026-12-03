#!/bin/bash
# REL-0106 lane B (browser gates, one at a time; INT-R6's laneB) on a FROZEN worktree $1, out $2
W=$1; O=$2; mkdir -p $O; SUM=$O/fullset.txt; cd "$W" || exit 9
echo "== lane B on $(git rev-parse --short=9 HEAD) start $(TZ=America/New_York date +'%-I:%M %p')" >> $SUM
g() { local name=$1; shift; local t0=$SECONDS; ( eval "$@" ) > "$O/g-$name.txt" 2>&1; local rc=$?; echo "EXIT $rc" >> "$O/g-$name.txt"
  if [ $rc -eq 0 ]; then v=PASS; else v=FAIL; fi; echo "B $name $v (exit $rc, $((SECONDS-t0)) s) at $(TZ=America/New_York date +'%-I:%M %p')" >> $SUM; }
g buildcheck "node tools/perf/buildcheck.mjs"
g kbdcheck "CI=1 FORCE_COLOR=1 node tools/perf/kbdcheck.mjs"
g clipcheck "node tools/perf/clipcheck.mjs"
g drawcheck "node tools/perf/drawcheck.mjs"
echo "== lane B done $(TZ=America/New_York date +'%-I:%M %p')" >> $SUM
