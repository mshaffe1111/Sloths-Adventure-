#!/bin/sh
# ART-W5C create 1. One edit first (gen2.py never ran on a GPU before today), then (a) sleepy step 1B, then (b) 5-2 and 5-3's gens, then the edits of the picks.
# In /sbx/home/w after fetch.sh: nohup sh run.sh > run.log 2>&1 &
# picks.txt (written from outside while the gens paint): lines "chair 23", "cookie 11". No line = seed 23.
python gen2.py spec-feast.json out sniffa:1 || echo SMOKE_FAILED
echo SMOKE_DONE
(cd sleepy && sh run-s1b.sh) || echo SLEEPY_FAILED
python gen789.py spec-feast.json out gen || echo GEN_FAILED
echo GEN_DONE
for p in chair cookie; do
  s=$(sed -n "s/^$p //p" picks.txt 2>/dev/null | tail -1); s=${s:-23}
  cp out/$p-s$s.png out/pick-$p.png && echo PICK $p $s
done
python gen2.py spec-feast.json out || echo EDIT_FAILED
echo RUN_DONE
