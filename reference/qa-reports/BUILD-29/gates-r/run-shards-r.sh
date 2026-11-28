#!/bin/bash
# BUILD-29-r: shards 1-3 of deploy.yml:38, word for word, on the frozen a2d3a384b, 3 at a time
cd /home/user/frozen-q
for i in 1 2 3; do
  ( s=$(TZ=America/New_York date +%T); npx tsx --test --test-shard=${i}/6 src/audio/*.test.ts src/game/*.test.ts src/components/*.test.ts src/components/**/*.test.ts src/game/gen2/*.test.ts src/game/gen2/worlds/*.test.ts src/game/art/*.test.ts > /home/user/logs-r/shard$i.txt 2>&1; echo "shard $i EXIT $? start $s end $(TZ=America/New_York date +%T)" >> /home/user/logs-r/shard$i.txt ) &
done
wait
for i in 1 2 3; do echo "== shard $i: $(grep -E '^# (tests|pass|fail|cancelled|skipped|todo)' /home/user/logs-r/shard$i.txt | tr '\n' ' ') $(tail -1 /home/user/logs-r/shard$i.txt)"; done > /home/user/logs-r/suite-a2d3a384b-shards1-3.txt
cat /home/user/logs-r/suite-a2d3a384b-shards1-3.txt
