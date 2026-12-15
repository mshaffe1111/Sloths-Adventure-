#!/bin/bash
# REL-41 step 8: the test page (built, smoke; NOT published: the lead does), then the page player on vite dev at the frozen head: 4-1 in
# four shapes and 1-1 once, fresh saves (the page opens ?autostart=1&level=<stage>&layout=1; localStorage holds only sloth_difficulty
# and sloth_story_w3 = '1', set by the player's init script; nothing else stored). The player: reference/qa-reports/DIRECT-36/trace/
# pagebot.mjs (the brief's; taps on Dot's "I'll wait" cards after 2 s, a find card's Close after 2 s; 600 s wall limit). Resumable;
# each attempt writes a NEW out folder (no removal). usage: batch-page41.sh <worktree at the frozen head> <port>
W=$1; P=${2:-5399}; S=/tmp/claude-0/s/545029026025/scratchpad/rel; R=/home/user/Sloths-Adventure-/reference/qa-reports/REL-41; F=$R/final
T=$S/final; O=$S/pagebot; mkdir -p $F $R/stills $T $O; cd $W || exit 2
H=$(git rev-parse HEAD); h=${H:0:9}
[ "$H" = "$(git -C /home/user/Sloths-Adventure- rev-parse eb918b9fa)" ] || { echo "worktree not at the freeze"; exit 2; }
PB=/home/user/Sloths-Adventure-/reference/qa-reports/REL-41/tools/pagebot41.mjs   # REL-41 copy of DIRECT-36s: reads story cards (World 4 opens with one); SH=$W/reference/qa-reports/REL-1210/tools/sheet.py
DL=$(TZ=America/New_York date -d '2026-12-15 13:10' +%s)   # the lead 12-15: hard stop 1:30 PM ET; no run starts that cannot end by 1:10 PM
fits() { [ $(( $(date +%s) + $1 )) -le $DL ]; }
ns() { echo "$1 NOT STARTED $(TZ=America/New_York date '+%-I:%M:%S %p'): would not end by 12:45 AM (estimate $2 s)" >> $T/not-started-$h.txt; }
step() { local est=$1 name=$2; shift 2; if fits $est; then "$@"; else ns $name $est; fi; }
done_() { grep -q '^EXIT' "$F/$1-$h.txt" 2>/dev/null; }
keep() { $S/rcommit.sh "REL-41: $1 on the freeze $h [skip ci]" >/dev/null && $S/pushsafe.sh >/dev/null 2>&1 || echo "commit/push FAILED for $1" >> $T/batch-errors.txt; }
if fits 90; then done_ testlink-build || { { echo "# testlink build on $H"; TZ=America/New_York date; python3 tools/testlink/build.py "0.10.12 candidate: 4-1"; echo "EXIT $?"; TZ=America/New_York date; } > $T/testlink-build-$h.txt 2>&1; cp $T/testlink-build-$h.txt $F/; keep testlink-build; }; else ns testlink-build 90; fi
if fits 120; then done_ testlink-smoke || { { echo "# testlink smoke on $H"; TZ=America/New_York date; node tools/testlink/smoke.mjs; echo "EXIT $?"; TZ=America/New_York date; } > $T/testlink-smoke-$h.txt 2>&1; cp $T/testlink-smoke-$h.txt $F/; keep testlink-smoke; }; else ns testlink-smoke 120; fi
npx vite --port=$P --strictPort --host=127.0.0.1 > $T/pagebot-vite-$h.txt 2>&1 &
for i in $(seq 1 120); do sed 's/\x1b\[[0-9;]*m//g' $T/pagebot-vite-$h.txt | grep -q "Local:\|ready in" && break; sleep 1; done
for shape in "4-1 adult normal upright" "4-1 adult normal sideways" "4-1 kid easy upright" "4-1 middle easy sideways" "1-1 adult normal upright"; do
  set -- $shape; n=pagebot-$1-$2-$3-$4; done_ $n && continue; fits 330 || { ns $n 330; continue; }; D=$O/$n-$h-$(date +%s); mkdir -p $D
  { echo "# $n on $H (vite dev, REL-41/tools/pagebot41.mjs = DIRECT-36s + story cards read 2 s then Next, fresh save, ?autostart=1&level=$1&layout=1; out $D)"; TZ=America/New_York date; node $PB $1 $2 $3 $4 $D $P; echo "EXIT $?"; TZ=America/New_York date; } > $T/$n-$h.txt 2>&1
  python3 -c "
import json; d=json.load(open('$D/log.json'))
print('# said (the lines on the card, as read off the page):'); [print('  ', s) for s in d.get('said', [])]
print('# page errors', len(d.get('errs', [])), d.get('errs', [])[:3]); print('# console errors', len(d.get('cerrs', [])), d.get('cerrs', [])[:3])
print('# lives', d['det'].get('lives'), 'hits', len(d['det'].get('hits') or []), 'respawns', d['det'].get('respawns'))" >> $T/$n-$h.txt 2>&1
  cp $D/log.json $F/$n-log-$h.json 2>/dev/null
  python3 $SH $D $R/stills/$n-sheet-$h.jpg > /dev/null 2>&1
  python3 -c "from PIL import Image; Image.open('$D/end.png').convert('RGB').save('$R/stills/$n-end-$h.jpg', quality=85)" 2>/dev/null
  cp $T/$n-$h.txt $F/; keep $n
done
for p in $(ps -eo pid,args | grep -v grep | grep "vite --port=$P " | awk '{print $1}'); do kill $p; done
cp $T/pagebot-vite-$h.txt $F/ 2>/dev/null
echo "PAGE DONE on $H $(TZ=America/New_York date)" > $T/page-done-$h.txt; cp $T/page-done-$h.txt $F/; keep page-done
