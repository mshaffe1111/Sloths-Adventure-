#!/bin/bash
# REL-0106 lane S (the unit suite in deploy.yml's 6 shards, one at a time) on a FROZEN worktree $1, out $2
W=$1; O=$2; mkdir -p $O; SUM=$O/fullset.txt; cd "$W" || exit 9
echo "== lane S on $(git rev-parse --short=9 HEAD) start $(TZ=America/New_York date +'%-I:%M %p')" >> $SUM
for i in 1 2 3 4 5 6; do t0=$SECONDS
  npx tsx --test --test-shard=$i/6 src/audio/*.test.ts src/game/*.test.ts src/components/*.test.ts src/components/**/*.test.ts src/game/gen2/*.test.ts src/game/gen2/worlds/*.test.ts src/game/art/*.test.ts > $O/g-suite$i.txt 2>&1; rc=$?; echo "EXIT $rc" >> $O/g-suite$i.txt
  c=$(grep -E "^# (tests|pass|fail|todo) " $O/g-suite$i.txt | awk '{printf "%s %s ", $2, $3}')
  echo "S suite$i/6 $([ $rc = 0 ] && echo PASS || echo FAIL) (exit $rc, $((SECONDS-t0)) s; $c) at $(TZ=America/New_York date +'%-I:%M %p')" >> $SUM
done
echo "== lane S done $(TZ=America/New_York date +'%-I:%M %p')" >> $SUM
