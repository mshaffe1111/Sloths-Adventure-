#!/bin/bash
# REL-41 step 6c-6f (+8's test page build/smoke) on the frozen head, ONE AT A TIME, in the worktree at the freeze. Resumable: a step whose
# log is already in the repo with an EXIT line is skipped (containers restart about hourly); a step cut by a restart leaves its scratch
# log, which is kept as -KILLED and the step re-run. Each finished log is copied into reference/qa-reports/REL-41/final, committed
# [skip ci] and pushed at once. usage: batch-final41.sh <worktree at the frozen head>
set -o pipefail
W=$1; S=/tmp/claude-0/s/545029026025/scratchpad/rel; R=/home/user/Sloths-Adventure-/reference/qa-reports/REL-41; F=$R/final; T=$S/final
mkdir -p $F $T; cd $W || exit 2
H=$(git rev-parse HEAD); h=${H:0:9}
[ "$H" = "$(git -C /home/user/Sloths-Adventure- rev-parse eb918b9fa)" ] || { echo "worktree not at the freeze"; exit 2; }
DL=$(TZ=America/New_York date -d '2026-12-15 13:10' +%s)   # the lead 12-15: hard stop 1:30 PM ET; no run starts that cannot end by 1:10 PM
fits() { [ $(( $(date +%s) + $1 )) -le $DL ]; }
ns() { echo "$1 NOT STARTED $(TZ=America/New_York date '+%-I:%M:%S %p'): would not end by 12:45 AM (estimate $2 s)" >> $T/not-started-$h.txt; }
step() { local est=$1 name=$2; shift 2; if fits $est; then "$@"; else ns $name $est; fi; }
done_() { grep -q '^EXIT' "$F/$1-$h.txt" 2>/dev/null; }
keep() { # copy finished logs (args: names without -h.txt; extra files as full paths after --) into the repo, commit, push
  for n in "$@"; do [ -f "$T/$n-$h.txt" ] && cp "$T/$n-$h.txt" "$F/"; [ -f "$T/$n-$h.jsonl" ] && cp "$T/$n-$h.jsonl" "$F/"; done
  $S/rcommit.sh "REL-41: $1 on the freeze $h [skip ci]" >/dev/null && $S/pushsafe.sh >/dev/null 2>&1 || echo "commit/push FAILED for $1" >> $T/batch-errors.txt
}
run() { local name=$1; shift; done_ $name && return 0
  [ -f $T/$name-$h.txt ] && mv $T/$name-$h.txt $T/$name-$h-KILLED-$(date +%s).txt
  { echo "# $name on $H"; TZ=America/New_York date; "$@"; echo "EXIT $?"; TZ=America/New_York date; } > $T/$name-$h.txt 2>&1; keep $name; }
cast() { local st=$1 sd=$2 med=$3; local n=castBots-$st-s$sd; done_ $n-rowsread && return 0
  run $n npx tsx tools/inspect/castBots.ts --stage $st --seeds $sd --setting both --par 4 --rows $T/$n-rows-$h.jsonl
  local fl=$(grep -oE 'the floor [0-9]+ s' $T/$n-$h.txt | head -1 | grep -oE '[0-9]+'); fl=${fl:-120}
  { echo "# rows of castBots $st s$sd on $H (floor $fl s from castBots' own line${med:+; tier medians >= $med s})"; python3 $S/rows41.py $T/$n-rows-$h.jsonl $fl ${med:+--median-min $med}; echo "EXIT $?"; } > $T/$n-rowsread-$h.txt 2>&1
  cp $T/$n-rows-$h.jsonl $F/ 2>/dev/null; keep $n-rowsread $n-rows; }
# the lead's day brief 12-15: seedlist 4-1, 4-6 logged CANNOT RUN (no list); then registrycheck and the lock vs e0b7ba89a's record
step 30 seedlist-4-1 run seedlist-4-1 npx tsx tools/engine/seedlist.ts 4-1 --check
step 30 seedlist-4-6 run seedlist-4-6 npx tsx tools/engine/seedlist.ts 4-6 --check
# 6c castBots: 4-1 seeds 1-40 (a climb: floor 100, every tier's median >= 110 s, the lead's ruling); 1-1, 3-1, 4-6 seeds 1-12 (ENG-FALL
# moved them); 3-9 seeds 1-12 (freeze 3's job 16 + carried)
step 150 castBots-4-1-s1-40 cast 4-1 1-40 110
step 120 castBots-1-1-s1-12 cast 1-1 1-12
step 120 castBots-3-1-s1-12 cast 3-1 1-12
step 360 castBots-4-6-s1-12 cast 4-6 1-12
step 90 castBots-3-9-s1-12 cast 3-9 1-12
# 6c the files CI does not run (ciTests.known.json: validate, world1; known reds owner ENG-ROUTE)
step 60 validate-world1 run validate-world1 npx tsx --test tools/validate/validate.test.ts tools/validate/world1.test.ts
# 6d sayspage 4-1 and 'all'
step 240 sayspage-4-1 run sayspage-4-1 node tools/engine/sayspage.mjs 4-1 5371
step 330 sayspage-4-1-all run sayspage-4-1-all node tools/engine/sayspage.mjs 4-1 5372 normal,easy default,tips,quiet all
# 6e drawcheck ALONE: the gate's 24 scenarios (4-1 among them)
step 1260 drawcheck run drawcheck node tools/perf/drawcheck.mjs
# 6f the deploy's build + chunkcheck, the store build, clipcheck
fits 90 || ns build-chunk 90; fits 90 && { done_ build-chunk || { { echo "# build-chunk on $H"; TZ=America/New_York date; BASE_PATH=/Sloths-Adventure-/ npx vite build 2>&1 | tail -15; echo "vite EXIT ${PIPESTATUS[0]}"; node tools/perf/chunkcheck.mjs; e=$?; echo "chunkcheck EXIT $e"; echo "EXIT $e"; TZ=America/New_York date; } > $T/build-chunk-$h.txt 2>&1; keep build-chunk; }; }
fits 60 || ns buildstore 60; fits 60 && { done_ buildstore || { { echo "# buildstore on $H"; TZ=America/New_York date; npm run build:store 2>&1 | tail -15; echo "EXIT ${PIPESTATUS[0]}"; TZ=America/New_York date; } > $T/buildstore-$h.txt 2>&1; keep buildstore; }; }
step 600 clipcheck run clipcheck node tools/perf/clipcheck.mjs
step 300 registrycheck run registrycheck npx tsx tools/engine/registrycheck.ts
step 720 lock-vs-e0b7ba89a run lock-vs-e0b7ba89a npx tsx tools/engine/lockall.ts --layouts 16 --out $S/lock-$h.json --check $S/lock-e0b7ba89a.json --intended 4-1,1-1,3-1,4-6
echo "BATCH DONE on $H $(TZ=America/New_York date)" > $T/batch-done-$h.txt; cp $T/batch-done-$h.txt $F/; keep batch-done
