#!/bin/bash
# REL-44, castBots ONE AT A TIME in the worktree /home/user/wt43: at the FROZEN head c609c46d2: 4-3 s1-40, 4-4 s1-40, 4-1 s1-12, 4-2 s1-12,
# every tier, both settings; then the worktree at main 8939dee94: 4-1 and 4-2 s1-12 (main's own run beside). REL-42's cast42.sh, its paths.
# Resumable: a run whose log is in the repo with an EXIT line is skipped; a cut run's scratch log is kept as -KILLED and re-run. Each finished
# log is copied to REL-44/final, committed [skip ci] (only its own paths) and pushed at once.
set -o pipefail
R=/home/user/Sloths-Adventure-; F=$R/reference/qa-reports/REL-44/final; T=/tmp/claude-0/s/474728116739/scratchpad/final; W=/home/user/wt43
TL=$R/reference/qa-reports/REL-44/tools; mkdir -p $F $T
keep() { local msg=$1; shift; cd $R; for i in 1 2 3 4 5; do git add -- "$@" && git commit -q -m "$msg [skip ci]

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01FhBbYLm9adbjQaVGD2qffj" -- "$@" && break; sleep 3; done
  for i in 1 2 3 4; do git push -q origin release-0.10.14 2>/dev/null && break; sleep $((2**i)); done; cd $W; }
at() { cd $W && git checkout -q --detach $1 && [ "$(git rev-parse HEAD)" = "$1" ] && git diff --quiet || { echo "worktree not clean at $1"; exit 2; }; }
cast() { local st=$1 sd=$2 tag=$3; local H=$(git rev-parse HEAD); local h=${H:0:9}; local n=castBots-$st-s$sd$tag-$h
  grep -q '^EXIT' $F/$n.txt 2>/dev/null && return 0
  [ -f $T/$n.txt ] && mv $T/$n.txt $T/$n-KILLED-$(date +%s).txt
  { echo "# castBots $st seeds $sd both settings, every tier, on $H${tag:+ ($tag)} (wt43); rows $n-rows.jsonl"; TZ=America/New_York date
    npx tsx tools/inspect/castBots.ts --stage $st --seeds $sd --setting both --par 4 --rows $T/$n-rows.jsonl 2>&1 | tail -60; echo "EXIT $?"; TZ=America/New_York date; } > $T/$n.txt 2>&1
  local fl=$(grep -oE 'the floor [0-9]+ s' $T/$n.txt | head -1 | grep -oE '[0-9]+'); fl=${fl:-120}
  { echo "# rows of $n (floor $fl s from castBots' own line)"; python3 $TL/rows44.py $T/$n-rows.jsonl $fl; echo "EXIT $?"; } > $T/$n-rowsread.txt 2>&1
  cp $T/$n.txt $T/$n-rows.jsonl $T/$n-rowsread.txt $F/
  keep "REL-44: $n" $F/$n.txt $F/$n-rows.jsonl $F/$n-rowsread.txt; }
FROZEN=c609c46d2c6cec2139565ec52465e0ee985fd634; MAIN=8939dee947f7bea567c810fb64bf5953ed649c1e
# (freeze 4, the lead 8:16-8:17 PM: `cast44.sh <full head> "<stages>" <seeds>` runs only those stages at that head, e.g. 4-6 and 4-9 s1-12)
if [ -n "$1" ]; then at $1; for s in $2; do cast $s ${3:-1-12}; done; echo "CAST DONE $(TZ=America/New_York date)"; exit 0; fi
at $FROZEN; cast 4-3 1-40; cast 4-4 1-40; cast 4-1 1-12; cast 4-2 1-12
at $MAIN; cast 4-1 1-12 -main; cast 4-2 1-12 -main
echo "CAST DONE $(TZ=America/New_York date)"
