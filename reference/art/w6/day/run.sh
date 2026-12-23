#!/bin/sh
# World 6's painting run 1, 2 or 3 (ART-W6). In /sbx/home/w after fetch.sh:  nohup sh run.sh <1|2|3> > run.log 2>&1 &
# gens first, the manatee before all; then the edits. What Matt says while it paints is obeyed before the next try (turns.py): her line in picks.txt is his
# yes, `touch stop` ends the painting, extra.json paints her again with other words. sheets.py makes a contact sheet as soon as a group of takes is whole.
R=$1; T0=$(date +%s); mkdir -p out
python sheets.py spec-$R.json & W=$!
python gen789.py spec-$R.json out gen || echo GEN_FAILED
echo GEN_DONE $((($(date +%s) - T0) / 60)) min
[ -e stop ] || python gen789.py spec-$R.json out edit || echo EDIT_FAILED
touch out/ALL; wait $W
echo RUN_DONE $((($(date +%s) - T0) / 60)) min
