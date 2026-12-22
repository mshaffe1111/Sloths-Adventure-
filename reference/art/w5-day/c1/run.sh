#!/bin/sh
# ART-W5C create 1. Three test edits first (gen2.py, the butler's LoRA, the spider), then (a) sleepy step 1B, then (b) 5-2 and 5-3's gens, then
# the edits of the picks. In /sbx/home/w after fetch.sh: nohup sh run.sh <minutes the sandbox has already run> > run.log 2>&1 &
# picks.txt (written from outside while the gens paint): lines "chair 23", "cookie 11". No line = seed 23.
LIMIT=85
T0=$(($(date +%s) - ${1:-4} * 60)); left() { echo $((LIMIT - ($(date +%s) - T0) / 60)); }
python gen2.py spec-test.json out || echo TEST_FAILED
python peek.py test.jpg 620 3 butlerpour spiderbow2 sniffa
echo TEST_DONE left $(left)
(cd sleepy && sh run-s1b.sh) || echo SLEEPY_FAILED
echo SLEEPY_DONE left $(left)
python gen789.py spec-feast.json out gen || echo GEN_FAILED
echo GEN_DONE left $(left)
for p in chair cookie; do
  s=$(sed -n "s/^$p //p" picks.txt 2>/dev/null | tail -1); s=${s:-23}
  cp out/$p-s$s.png out/pick-$p.png && echo PICK $p $s
done
python gen2.py spec-feast.json out || echo EDIT_FAILED
echo RUN_DONE left $(left)
