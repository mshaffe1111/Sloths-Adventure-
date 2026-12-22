#!/bin/sh
# ART-W5C create 2: gens, the backdrops' takes, the edits of the picks, the backdrops joined and brought to size, then Pokey's swim frames.
# From outside while it paints: picks.txt "pad 23" (before GEN_DONE), picks2.txt "w5hall-far 23" or "w5hall-near skip" (before EDITS_DONE).
# In /sbx/home/w after fetch.sh: nohup sh run.sh > run.log 2>&1 &
python gen789.py spec-web.json out gen || echo GEN_FAILED
echo GEN_DONE
python strips.py compose spec-strips.json strips || echo COMPOSE_FAILED
echo STRIPS_READY
for p in pad post longcloth moon petalstep walkstep door bloom; do
  s=$(sed -n "s/^$p //p" picks.txt 2>/dev/null | tail -1); s=${s:-23}
  cp out/$p-s$s.png out/pick-$p.png && echo PICK $p $s
done
python gen2.py spec-web.json out || echo EDIT_FAILED
echo EDITS_DONE
python strips.py finish spec-strips.json strips picks2.txt || echo FINISH_FAILED
OUT=. SUB=strips SPEC=strips/spec-hd.json TAG=w5 python striphdgpu.py || echo HD_FAILED
echo STRIPS_DONE
if [ -f spec-swim.json ]; then python gen2.py spec-swim.json out || echo SWIM_FAILED; fi
echo RUN_DONE
