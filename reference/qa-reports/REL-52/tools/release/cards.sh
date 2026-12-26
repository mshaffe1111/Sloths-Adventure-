#!/bin/bash
# cards.sh <worktree> <dev server port> <outdir> <level>... : the clip check's own judge on the end card of any level, upright and sideways, on a finished save.
# "real" puts him at the door (a door that is shut till his job is done never opens: 8-2, 8-4); "shown" opens the card by the development hook __win, with the widest words. About 80 s a run; look at the stills in <outdir>/*/shots.
W=$1; P=$2; O=$3; shift 3; cd "$W" || exit 1
run() { CLIPCHECK_URL=http://127.0.0.1:$P CLIPCHECK_DEV_URL=http://127.0.0.1:$P CLIPCHECK_ONLY="$1" CLIPCHECK_STEPS="$2" CLIPCHECK_WALKS=done:up,done:side CLIPCHECK_SHOTS=1 CLIPCHECK_OUT="$3" timeout 280 node tools/perf/clip-x.mjs 2>&1 | grep -E 'PASS|FAIL|breach|never' | cut -c1-300; }
for L in "$@"; do echo "== $L real"; sed "s/__play('4-2')/__play('$L')/g" tools/perf/clipcheck.mjs > tools/perf/clip-x.mjs; run 'stage cleared after a real clear' 'a real clear' "$O/$L-real"
  echo "== $L shown"; sed "s/__win('1-2', 3, m)/__win('$L', 3, m)/" tools/perf/clipcheck.mjs > tools/perf/clip-x.mjs; run 'cards: stage cleared, with medals' 'stories and run cards' "$O/$L-shown"; done; rm -f tools/perf/clip-x.mjs
