#!/bin/bash
# replayall.sh <stage> <bots> <seeds>
for r in head heartfall kick tipband danger behind; do /home/user/runs/replay.sh $r $1 $2 $3 >> /home/user/runs/out/replay/$1-replay-run.txt 2>&1; done
echo "REPLAYS DONE $1 $(TZ=America/New_York date '+%-I:%M %p')" >> /home/user/runs/out/replay/$1-replay-run.txt
