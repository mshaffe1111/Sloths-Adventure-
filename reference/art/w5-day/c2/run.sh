#!/bin/sh
# ART-W5C create 2. FIRST the test (the lead): one HALL strip through the painter, the join and the full-size pass; if any part fails this stops and
# says TEST_FAILED. Then gens, the backdrops' takes, the edits of the picks, the backdrops joined and brought to size, and last Pokey's swim strokes.
# In /sbx/home/w after fetch.sh: nohup sh run.sh <minutes the sandbox has already run> > run.log 2>&1 &   (GO=1 in front skips the test)
# From outside while it paints: picks.txt "pad 23" (before STRIPS_READY), picks2.txt "w5hall-far 23" or "w5hall-near skip" (before EDITS_DONE).
# Running long it drops, in order: the swim strokes, CANDLES near, CANDLES mid. Never HALL; the back-float is painted first among the edits.
LIMIT=110
T0=$(($(date +%s) - ${1:-4} * 60)); left() { echo $((LIMIT - ($(date +%s) - T0) / 60)); }
if [ -z "$GO" ]; then
  python strips.py compose spec-striptest.json strips; python strips.py finish spec-striptest.json strips none
  OUT=. SUB=strips SPEC=strips/spec-hd.json TAG=test python striphdgpu.py
  if ! python -c "from PIL import Image; import strips; i = Image.open('strips/w5hall-far.webp'); assert i.height == 1302 and i.width > 2500, i.size; print('TEST strip', i.size, strips.proof(i, 'striptest.jpg'))"; then
    echo TEST_FAILED left $(left); exit 1
  fi
  mv strips/w5hall-far.webp striptest.webp; echo TEST_DONE left $(left)
fi
python gen789.py spec-web.json out gen || echo GEN_FAILED
echo GEN_DONE left $(left)
python strips.py compose spec-strips.json strips || echo COMPOSE_FAILED
echo STRIPS_READY left $(left)
for p in pad post longcloth moon petalstep walkstep door bloom; do
  s=$(sed -n "s/^$p //p" picks.txt 2>/dev/null | tail -1); s=${s:-23}
  cp out/$p-s$s.png out/pick-$p.png && echo PICK $p $s
done
python gen2.py spec-web.json out || echo EDIT_FAILED
echo EDITS_DONE left $(left)
[ $(left) -lt 20 ] && echo "w5candles-near skip" >> picks2.txt && echo DROPPED w5candles-near
[ $(left) -lt 17 ] && echo "w5candles-mid skip" >> picks2.txt && echo DROPPED w5candles-mid
python strips.py finish spec-strips.json strips picks2.txt || echo FINISH_FAILED
OUT=. SUB=strips SPEC=strips/spec-hd.json TAG=w5 python striphdgpu.py || echo HD_FAILED
echo STRIPS_DONE left $(left)
if [ $(left) -ge 10 ]; then timeout $(($(left) - 7))m python gen2.py spec-swim.json out || echo SWIM_CUT_SHORT; else echo DROPPED swim strokes; fi
echo RUN_DONE left $(left)
