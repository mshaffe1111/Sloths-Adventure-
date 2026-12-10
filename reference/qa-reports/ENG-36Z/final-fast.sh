#!/bin/bash
# ENG-36Z: the bar's quick headless proofs on the final head, in a clean worktree. Usage: final-fast.sh <worktree> <logdir>
WT=$1; L=$2; S=/tmp/claude-0/s/729013339709/scratchpad
mkdir -p $L; cd $WT || exit 2
H=$(git rev-parse --short HEAD)
run() { local name=$1; shift; echo "# $name on $H: $*" > $L/$name.txt; "$@" >> $L/$name.txt 2>&1; echo "EXIT $?" >> $L/$name.txt; }
run tsc npx tsc --noEmit -p .
run dotOnTime npx tsx --test src/game/dotOnTime.test.ts src/game/dotOnTimeEngine.test.ts
run dotLamp npx tsx --test src/game/dotLamp.test.ts
run fernPiece npx tsx --test src/game/fernPiece.test.ts src/game/fernBots.test.ts
run fernLamp npx tsx --test src/game/fernLamp.test.ts
run veilcalls npx tsx tools/engine/veilcalls.ts
run generality npx tsx tools/engine/generalitycheck.ts
run artcheck node tools/perf/artcheck.mjs
run lock npx tsx tools/engine/lockall.ts --layouts 2 --check $S/lock-717888b01.json
run lampBots npx tsx tools/inspect/lampBots.ts --seeds 1-3
run fernBots npx tsx tools/inspect/fernBots.ts --seeds 1-3
echo "FAST DONE on $H" > $L/fast-done.txt
