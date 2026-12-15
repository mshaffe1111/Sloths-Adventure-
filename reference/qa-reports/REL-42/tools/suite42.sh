#!/bin/bash
# REL-42 6b (the hedge while candidate.yml cannot start: main's publish run holds the runners): candidate.yml's own test command, its 6
# shards ONE AT A TIME, in /home/user/wt-main at the given head. Resumable: a shard whose log is in the repo with an EXIT line is skipped;
# a cut shard's scratch log is kept as -KILLED and re-run. Each finished shard log is copied to REL-42/final, committed [skip ci] (its own
# path only) and pushed at once. usage: suite42.sh <full sha>
set -o pipefail
R=/home/user/Sloths-Adventure-; F=$R/reference/qa-reports/REL-42/final; T=/tmp/claude-0/s/062640158831/scratchpad/final; W=/home/user/wt-main
H=$1; h=${H:0:9}; cd $W && git checkout -q --detach $H && [ "$(git rev-parse HEAD)" = "$H" ] && git diff --quiet || { echo "worktree not clean at $H"; exit 2; }
for k in 1 2 3 4 5 6; do n=suite-shard$k-of-6-$h
  grep -q '^EXIT' $F/$n.txt 2>/dev/null && continue
  [ -f $T/$n.txt ] && mv $T/$n.txt $T/$n-KILLED-$(date +%s).txt
  { echo "# unit suite shard $k/6 (candidate.yml's command) on $H (wt-main)"; TZ=America/New_York date
    npx tsx --test --test-shard=$k/6 src/audio/*.test.ts src/game/*.test.ts src/components/*.test.ts src/components/**/*.test.ts src/game/gen2/*.test.ts src/game/gen2/worlds/*.test.ts src/game/art/*.test.ts src/game/mixer/*.test.ts tools/engine/rulers.test.ts tools/inspect/analyze.test.ts tools/inspect/bands.test.ts tools/inspect/c1judge.test.ts tools/inspect/dotRooms.test.ts tools/inspect/lookalike.test.ts tools/inspect/pacing.test.ts tools/inspect/routeWalls.test.ts 2>&1 | grep -E '^(not )?ok [0-9]+ - |^# (tests|suites|pass|fail|cancelled|skipped|todo|duration)|^  error:|^  (location|failureType):'
    echo "EXIT ${PIPESTATUS[0]}"; TZ=America/New_York date; } > $T/$n.txt 2>&1
  cp $T/$n.txt $F/; cd $R
  for i in 1 2 3 4 5; do git add -- $F/$n.txt && git commit -q -m "REL-42 6b: $n: $(grep -E '^# (tests|fail)' $F/$n.txt | tr '\n' ' ')[skip ci]

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01FhBbYPDPhuzMVtqirXprpP" -- $F/$n.txt && break; sleep 3; done
  for i in 1 2 3 4; do git push -q origin release-0.10.13 2>/dev/null && break; sleep $((2**i)); done; cd $W
done
echo "SUITE DONE $(TZ=America/New_York date)"
