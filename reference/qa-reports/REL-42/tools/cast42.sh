#!/bin/bash
# REL-42 step 6c, castBots ONE AT A TIME in the worktree /home/user/wt-main: at M1's code (the candidate's code but whatsNew.ts and
# package.json, which no bot reads: proven by diff at the freeze) 4-2 s1-40, 4-1 s1-12, 4-3 s1-12, 4-6 s1-12, every tier, both settings;
# then the worktree at main a8cc5b746: 4-3 and 4-6 s1-12 (main's own run beside). Resumable: a run whose log is in the repo with an EXIT
# line is skipped; a cut run's scratch log is kept as -KILLED and re-run. Each finished log is copied to REL-42/final, committed
# [skip ci] (only its own paths) and pushed at once.
set -o pipefail
R=/home/user/Sloths-Adventure-; F=$R/reference/qa-reports/REL-42/final; T=/tmp/claude-0/s/062640158831/scratchpad/final; W=/home/user/wt-main
TL=$R/reference/qa-reports/REL-42/tools; mkdir -p $F $T
keep() { local msg=$1; shift; cd $R; for i in 1 2 3 4 5; do git add -- "$@" && git commit -q -m "$msg [skip ci]

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01FhBbYPDPhuzMVtqirXprpP" -- "$@" && break; sleep 3; done
  for i in 1 2 3 4; do git push -q origin release-0.10.13 2>/dev/null && break; sleep $((2**i)); done; cd $W; }
at() { cd $W && git checkout -q --detach $1 && [ "$(git rev-parse HEAD)" = "$1" ] && git diff --quiet || { echo "worktree not clean at $1"; exit 2; }; }
cast() { local st=$1 sd=$2 tag=$3; local H=$(git rev-parse HEAD); local h=${H:0:9}; local n=castBots-$st-s$sd$tag-$h
  grep -q '^EXIT' $F/$n.txt 2>/dev/null && return 0
  [ -f $T/$n.txt ] && mv $T/$n.txt $T/$n-KILLED-$(date +%s).txt
  { echo "# castBots $st seeds $sd both settings, every tier, on $H${tag:+ ($tag)} (wt-main); rows $n-rows.jsonl"; TZ=America/New_York date
    npx tsx tools/inspect/castBots.ts --stage $st --seeds $sd --setting both --par 4 --rows $T/$n-rows.jsonl 2>&1 | tail -60; echo "EXIT $?"; TZ=America/New_York date; } > $T/$n.txt 2>&1
  local fl=$(grep -oE 'the floor [0-9]+ s' $T/$n.txt | head -1 | grep -oE '[0-9]+'); fl=${fl:-120}
  { echo "# rows of $n (floor $fl s from castBots' own line)"; python3 $TL/rows42.py $T/$n-rows.jsonl $fl; echo "EXIT $?"; } > $T/$n-rowsread.txt 2>&1
  cp $T/$n.txt $T/$n-rows.jsonl $T/$n-rowsread.txt $F/
  keep "REL-42 6c: $n" $F/$n.txt $F/$n-rows.jsonl $F/$n-rowsread.txt; }
M1=3559110250916f58c39ff6e958cd9fac072f742e; MAIN=a8cc5b746f05b16ff3082754703c9257faf2558c
at $M1; cast 4-2 1-40; cast 4-1 1-12; cast 4-3 1-12; cast 4-6 1-12
at $MAIN; cast 4-3 1-12 -main; cast 4-6 1-12 -main
echo "CAST DONE $(TZ=America/New_York date)"
