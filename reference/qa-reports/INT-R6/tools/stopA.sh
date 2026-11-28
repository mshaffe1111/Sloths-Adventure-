#!/bin/bash
# stop lane A right after its build:store line (the lead's 'tail' ruling: the CI-only gates go to TAIL-R6-e/f)
F=/home/user/wt/out6/fullset.txt
grep -m1 "^A buildstore" < <(tail -n +1 -F "$F" 2>/dev/null)
L=$(pgrep -f "int6tools/lane[A].sh"); echo "lane A pid: $L"
[ -n "$L" ] && kill $L
sleep 1; for p in $(pgrep -f "tierBots[.]test|storyTipScan[.]ts|tipwalk[.]ts|teachFirstScan[.]ts"); do kill $p; done
pkill -f "tail -n [+]1 -F /home/user/wt/out6/fullset" ; echo "A stopped after build:store by the lead's ruling ('tail') at $(TZ=America/New_York date +'%-I:%M %p')" >> $F
pgrep -af "lane[A]|tierBots[.]|storyTip[S]can" || echo "nothing of lane A left"
