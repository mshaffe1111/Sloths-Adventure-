#!/bin/sh
# ART-W5C create 2: gens, then the edits of the picks (picks.txt from outside: "pad 23"; no line = seed 23).
# In /sbx/home/w after fetch.sh: nohup sh run.sh > run.log 2>&1 &
python gen789.py spec-web.json out gen || echo GEN_FAILED
echo GEN_DONE
for p in pad post longcloth moon petalstep walkstep door bloom; do
  s=$(sed -n "s/^$p //p" picks.txt 2>/dev/null | tail -1); s=${s:-23}
  cp out/$p-s$s.png out/pick-$p.png && echo PICK $p $s
done
python gen2.py spec-web.json out || echo EDIT_FAILED
echo RUN_DONE
