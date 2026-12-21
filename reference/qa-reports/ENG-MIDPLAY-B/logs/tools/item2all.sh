#!/bin/bash
# item2all.sh: item 2's three columns for every stage, into logs/item2-all.txt
S=/tmp/claude-0/s/245656564734/scratchpad; cd /home/user/Sloths-Adventure-; L=reference/qa-reports/ENG-MIDPLAY-B/logs; M=reference/qa-reports/ENG-MIDPLAY/logs; out=$L/item2-all.txt; : > $out
for s in 5-9 6-5 8-6 8-9 10-1 10-7 10-9 8-2 1-5; do
  case $s in 10-*) B=$L/ref/castBots-$s-s1-40-base-2b2428a60.txt; MD=$L/ref/castBots-$s-s1-40-head-decb7bceb.txt; TR=""; for f in $L/ref/$s-*-base.jsonl; do [ -f $f ] && TR="$TR base:$f mid:${f%-base.jsonl}-head.jsonl"; done;;
    *) B=$M/cast/castBots-$s-s1-40-base-2b2428a60.txt; MD=$L/cast/castBots-$s-s1-40-mid-decb7bceb.txt; [ -f $MD ] || MD=$M/cast/castBots-$s-s1-40-head-71d05dbba.txt; TR="";;
  esac
  case $s in 5-9) TR="base:$M/trace59/rows-5-9-child-easy-base.jsonl mid:$M/trace59/rows-5-9-child-easy-head.jsonl base:$M/trace59/rows-5-9-kid-normal-base.jsonl mid:$M/trace59/rows-5-9-kid-normal-head.jsonl";; 6-5) TR="base:$M/trace65/rows-6-5-child-normal-base.jsonl mid:$M/trace65/rows-6-5-child-normal-head.jsonl";; 8-6) TR="base:$M/trace86/rows-8-6-normal-base.jsonl mid:$M/trace86/rows-8-6-normal-head.jsonl";; 8-9) TR="base:$M/trace89/rows-8-9-adult-easy-base.jsonl mid:$M/trace89/rows-8-9-adult-easy-head.jsonl";; 8-2) TR="base:$M/trace82/rows-8-2-child-normal-base.jsonl mid:$M/trace82/rows-8-2-child-normal-head.jsonl";; esac
  echo "## $s  base=$B  midplay=$MD  mine=$L/cast/castBots-$s-s1-40-head-16d9d4f9d.txt" >> $out
  python3 $S/item2.py $s $B $MD $L/cast/castBots-$s-s1-40-head-16d9d4f9d.txt $L/rows/$s-head.jsonl $TR >> $out
  python3 $S/tbl.py $s $B $MD $L/cast/castBots-$s-s1-40-head-16d9d4f9d.txt >> $out
  [ -f $L/rows/$s-mid.jsonl ] && { echo "rows decb7bceb vs mine (cmp.mjs; its 'base' is decb7bceb and its 'head' is mine, so its WORSE means mine is back toward base 2b2428a60):"; node $S/cmp.mjs $L/rows/$s-mid.jsonl $L/rows/$s-head.jsonl; } >> $out
done
for s in 5-9 6-5 8-6 8-9 1-5; do echo "decb7bceb run vs MIDPLAY's committed 71d05dbba log, $s: $(diff <(python3 $S/norm.py $M/cast/castBots-$s-s1-40-head-71d05dbba.txt) <(python3 $S/norm.py $L/cast/castBots-$s-s1-40-mid-decb7bceb.txt) >/dev/null && echo IDENTICAL || echo DIFFER)" >> $out; done
