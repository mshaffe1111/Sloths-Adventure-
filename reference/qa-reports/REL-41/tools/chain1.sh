#!/bin/bash
# REL-41 steps 2-3, ONE AT A TIME on the freeze candidate in the main checkout: waits for e0b7ba89a's lock record, then the head's lock
# --check vs it (--intended 4-1,1-1,3-1,4-6: the brief's expected movers), then seedlist --check 1-1, 3-1, 4-1, 4-6, then the text tests.
S=/tmp/claude-0/s/545029026025/scratchpad/rel; L=$S/logs; cd /home/user/Sloths-Adventure- || exit 2
H=$(git rev-parse HEAD); h=${H:0:9}
until grep -q '^EXIT' $L/lock-e0b7ba89a.txt 2>/dev/null; do sleep 5; done
until grep -q '^EXIT' $L/quick-m2-2372c48dd.txt 2>/dev/null; do sleep 5; done
{ echo "# lockall --layouts 16 on $H --out $S/lock-$h.json --check $S/lock-e0b7ba89a.json --intended 4-1,1-1,3-1,4-6; start $(TZ=America/New_York date)"; npx tsx tools/engine/lockall.ts --layouts 16 --out $S/lock-$h.json --check $S/lock-e0b7ba89a.json --intended 4-1,1-1,3-1,4-6; echo "EXIT $?"; echo "end $(TZ=America/New_York date)"; } > $L/lock-$h-vs-e0b7ba89a.txt 2>&1
for st in 1-1 3-1 4-1 4-6; do
  { echo "# seedlist $st --check on $H; start $(TZ=America/New_York date)"; npx tsx tools/engine/seedlist.ts $st --check; echo "EXIT $?"; echo "end $(TZ=America/New_York date)"; } > $L/seedlist-$st-$h.txt 2>&1
done
{ echo "# whatsNew + playerText tests on $H; start $(TZ=America/New_York date)"; npx tsx --test src/game/whatsNew.test.ts src/game/playerText.test.ts 2>&1 | grep -E '^(not ok|# (tests|pass|fail|todo))|^ok'; echo "EXIT ${PIPESTATUS[0]}"; echo "end $(TZ=America/New_York date)"; } > $L/text-$h.txt 2>&1
echo "CHAIN1 DONE on $H $(TZ=America/New_York date)" > $L/chain1-done-$h.txt
