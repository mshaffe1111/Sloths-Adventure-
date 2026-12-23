#!/bin/sh
# World 6's painting run 1, 2 or 3 (ART-W6). In /sbx/home/w after fetch.sh:  nohup sh run.sh <1|2|3> > run.log 2>&1 &
# gens first, in the order of worth; then the edits. picks.txt, written from outside while the gens paint, names the takes the edits start from:
# lines "manatee 23", "calf 11", "fish 37". No line: seed 23. sheets.py makes a contact sheet as soon as a group of takes is whole.
R=$1; T0=$(date +%s); mkdir -p out
python sheets.py spec-$R.json & W=$!
python gen789.py spec-$R.json out gen || echo GEN_FAILED
echo GEN_DONE $((($(date +%s) - T0) / 60)) min
for p in $(python - $R <<'P'
import json, sys
print(*sorted({i['src'][14:-4] for i in json.load(open(f'spec-{sys.argv[1]}.json'))['items'] if i.get('src', '').startswith('file:out/pick-')}))
P
); do
  s=$(sed -n "s/^$p //p" picks.txt 2>/dev/null | tail -1); s=${s:-23}
  cp out/$p-s$s.png out/pick-$p.png && echo PICK $p $s
done
python gen789.py spec-$R.json out edit || echo EDIT_FAILED
touch out/ALL; wait $W
echo RUN_DONE $((($(date +%s) - T0) / 60)) min
