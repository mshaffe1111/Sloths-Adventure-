#!/bin/bash
# an.sh <stage>: base vs head by rows (cmp.mjs: every bot, setting, seed) and by the run-order-free text; one line verdict
S=/tmp/claude-0/s/245656564734/scratchpad; O=$S/out; s=$1
b=$O/castBots-$s-s1-40-base-2b2428a60.txt; h=$O/castBots-$s-s1-40-head-16d9d4f9d.txt
{ echo "$s: base $(tail -1 $b | cut -c1-7) head $(tail -1 $h | cut -c1-7)"
  node $S/cmp.mjs $O/rows/$s-base.jsonl $O/rows/$s-head.jsonl
  if diff <(python3 $S/norm.py $b) <(python3 $S/norm.py $h) > /dev/null; then echo "text (run-order free): IDENTICAL"; else echo "text (run-order free): differs"; fi; } > $O/cmp-$s.txt
cat $O/cmp-$s.txt
