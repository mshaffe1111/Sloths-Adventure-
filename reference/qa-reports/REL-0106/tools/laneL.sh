#!/bin/bash
# REL-0106 lane L (every proven seed list --check, as gates.yml's seedlists loop, one at a time, timed per list) on a FROZEN worktree $1, out $2
W=$1; O=$2; mkdir -p $O; SUM=$O/fullset.txt; cd "$W" || exit 9
echo "== lane L on $(git rev-parse --short=9 HEAD) start $(TZ=America/New_York date +'%-I:%M %p')" >> $SUM
L=$(npx tsx tools/engine/registrycheck.ts --lists) || { echo "L lists FAIL (registrycheck --lists)" >> $SUM; exit 1; }
for s in $L; do t0=$SECONDS
  npx tsx tools/engine/seedlist.ts "$s" --check > $O/g-list-$s.txt 2>&1; rc=$?; echo "EXIT $rc" >> $O/g-list-$s.txt
  echo "L seedlist $s $([ $rc = 0 ] && echo PASS || echo FAIL) (exit $rc, $((SECONDS-t0)) s) at $(TZ=America/New_York date +'%-I:%M %p')" >> $SUM
done
echo "== lane L done $(TZ=America/New_York date +'%-I:%M %p')" >> $SUM
