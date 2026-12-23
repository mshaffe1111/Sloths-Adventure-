#!/bin/sh
# A painting run (ART-W6): 1 = everything Worlds 6 and 7 need, 2 = World 6 nicer, 8 = World 8. In /sbx/home/w after fetch.sh:  nohup sh run.sh <1|2|8> > run.log 2>&1 &
# Run 1: the manatee before all; then the Golem's sleeping face; then the rest (four parts, mkspec.py). Run 8: Pokey walking asleep before all, then the flower and the lights, then his walk.
# What Matt says while it paints is obeyed before the next try (turns.py): the first picture's line in picks.txt is his yes, `touch stop` ends the painting,
# extra.json paints it again with other words. sheets.py makes a contact sheet as soon as a group of takes is whole.
R=$1; T0=$(date +%s); mkdir -p out
python sheets.py spec-$R.json & W=$!
if [ "$R" = 8 ]; then
  python gen789.py spec-8a.json out edit || echo EDIT_FAILED
  [ -e stop ] || python gen789.py spec-8b.json out gen || echo GEN_FAILED
  [ -e stop ] || python gen789.py spec-8b.json out edit || echo EDIT_FAILED
  # (11-21: a bare -U diffusers broke the image; only ftfy, and the hub held under 2)
  [ -e stop ] || { pip install -q --break-system-packages ftfy 'huggingface-hub>=1.5.0,<2.0'; python walk8.py || echo WALK_FAILED; }
elif [ "$R" = 1 ]; then
  for p in 'a gen' 'b edit' 'c gen' 'd edit'; do set -- $p; [ -e stop ] || python gen789.py spec-1$1.json out $2 || echo FAILED_$1; echo PART_$1 $((($(date +%s) - T0) / 60)) min; done
else
  python gen789.py spec-$R.json out gen || echo GEN_FAILED
  echo GEN_DONE $((($(date +%s) - T0) / 60)) min
  [ -e stop ] || python gen789.py spec-$R.json out edit || echo EDIT_FAILED
fi
touch out/ALL; wait $W
echo RUN_DONE $((($(date +%s) - T0) / 60)) min
