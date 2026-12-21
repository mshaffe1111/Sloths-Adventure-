#!/bin/bash
# bar (d): the same 160 files (head's deploy.yml shard 1/6, the one holding levelCheckRoof.test.ts; all 160 on base too), base and head, alone
S=/tmp/claude-0/s/318955028029/scratchpad
for v in "base 6de38171b wt-base" "head d9cf32de4 wt-h3"; do
  set -- $v
  echo "== $1 $2 $(uptime)"
  t0=$(date +%s)
  out=$(cd $S/$3 && npx tsx --test $(cat $S/shard-like.txt) 2>&1); rc=$?
  echo "$out" | grep -E "^# (tests|pass|fail) " | tr '\n' ' '; echo "seconds=$(( $(date +%s) - t0 )) rc=$rc"
  echo "$out" | grep -E "^not ok" | head -10
done
echo EXIT 0
