#!/bin/bash
# item3tbl.sh: one markdown row per stage this lane ran (logs/item3/cmp-<s>.txt), in run order
L=/home/user/Sloths-Adventure-/reference/qa-reports/ENG-MIDPLAY-B/logs
for s in 6-9 7-1 7-3 7-5 7-7 7-9 8-3 8-5 8-8 1-4 1-10 2-1 2-2 2-4 2-6 2-7 2-8 2-10 3-2 3-5 3-7 3-9 3-10 4-1 4-2 4-6 4-10 5-1 5-2 5-3 5-4 5-5 5-6 5-7 5-8 5-10 6-1 6-2 6-3 6-7 6-8 6-10 7-2 7-6 7-8; do
  f=$L/item3/cmp-$s.txt; [ -f $f ] || continue
  ex=$(head -1 $f | sed 's/^[^:]*: //'); rows=$(sed -n '2,$p' $f | grep -v '^text' | sed 's/ | / -> /g; s/  */ /g' | tr '\n' ';' | sed 's/;$//; s/;/; /g'); txt=$(grep '^text' $f | sed 's/text (run-order free): //')
  r=""; [ -f $L/item3/ruling-$s.txt ] && r=" **$(cat $L/item3/ruling-$s.txt)**"; echo "| $s | $ex | rows: $rows; text: $txt.$r | logs/item3/castBots-$s-s1-40-{base-2b2428a60,head-16d9d4f9d}.txt, cmp-$s.txt |"
done
