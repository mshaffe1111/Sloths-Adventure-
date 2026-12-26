#!/bin/bash
# bar (d): the same 160 files (head's deploy.yml shard 1/6, the one holding levelCheckRoof.test.ts; all 160 on base too), base and head, alone
S=/tmp/claude-0/s/948420356233/scratchpad
for v in "base 6de38171b t-base" "new $(git -C /tmp/claude-0/s/948420356233/scratchpad/t-new rev-parse --short=9 HEAD) t-new"; do
  set -- $v
  echo "== $1 $2 $(uptime)"
  t0=$(date +%s)
  out=$(cd $S/$3 && npx tsx --test $(cat $S/shard-like.txt) 2>&1); rc=$?
  echo "$out" | grep -E "^# (tests|pass|fail) " | tr '\n' ' '; echo "seconds=$(( $(date +%s) - t0 )) rc=$rc"
  echo "$out" | grep -E "^not ok" | head -10
done
echo EXIT 0
