#!/bin/bash
# REL-1213 step 8: the test page (built, smoke; NOT published: the lead does), then the page player on vite dev at the frozen head, 3-9 in
# four shapes, fresh saves, each with its lines trace (DIRECT-39's says39.mts + trace.py) and stills.
# The player: reference/qa-reports/DIRECT-39/trace/pagebot.mjs = REL-1211's copy of DIRECT-36's pagebot with taps ON (a punch, the pup's
# pick-up, reaches the page's InputEngine as the phone's touch layer sends it; DIRECT-36's drops every tap) and a 1800 s limit.
# usage: batch-page.sh <worktree at the frozen head> <port>
W=$1; P=${2:-5399}
R=/home/user/Sloths-Adventure-/reference/qa-reports/REL-1213; F=$R/final; O=/tmp/claude-0/s/045477364771/scratchpad/pagebot
mkdir -p $F $R/stills $O; cd $W || exit 2
H=$(git rev-parse HEAD); h=${H:0:9}
PB=$W/reference/qa-reports/DIRECT-39/trace/pagebot.mjs; TR=$W/reference/qa-reports/DIRECT-39/trace/trace.py; SAYS=$W/reference/qa-reports/DIRECT-39/trace/says39.mts
SH=$W/reference/qa-reports/REL-1210/tools/sheet.py
{ echo "# testlink build on $H"; TZ=America/New_York date; python3 tools/testlink/build.py "0.10.11 candidate: 3-9"; echo "EXIT $?"; TZ=America/New_York date; } > $F/testlink-build-$h.txt 2>&1
{ echo "# testlink smoke on $H"; TZ=America/New_York date; node tools/testlink/smoke.mjs; echo "EXIT $?"; TZ=America/New_York date; } > $F/testlink-smoke-$h.txt 2>&1
npx vite --port=$P --strictPort --host=127.0.0.1 > $F/pagebot-vite-$h.txt 2>&1 &
for i in $(seq 1 120); do grep -q "Local:\|ready in" $F/pagebot-vite-$h.txt && break; sleep 1; done
npx tsx $SAYS $W > $F/spots-3-9-$h.json.txt 2>$F/spots-3-9-$h.err.txt
for shape in "adult normal upright" "adult normal sideways" "kid easy upright" "middle easy sideways"; do
  set -- $shape; n=3-9-$1-$2-$3; mkdir -p $O/$n-$h
  { echo "# pagebot $n on $H (vite dev, DIRECT-39/trace/pagebot.mjs: DIRECT-36's with taps on, fresh save)"; TZ=America/New_York date; timeout 2000 node $PB 3-9 $1 $2 $3 $O/$n-$h $P; echo "EXIT $?"; TZ=America/New_York date; } > $F/pagebot-$n-$h.txt 2>&1
  if [ -s "$F/spots-3-9-$h.json.txt" ]; then { echo "# lines trace $n on $H"; python3 $TR $O/$n-$h/log.json $F/spots-3-9-$h.json.txt $2; echo "EXIT $?"; } > $F/trace-$n-$h.txt 2>&1; fi
  python3 $SH $O/$n-$h $R/stills/$n-sheet-$h.jpg > /dev/null 2>&1
  python3 -c "from PIL import Image; Image.open('$O/$n-$h/end.png').convert('RGB').save('$R/stills/$n-end-$h.jpg', quality=85)" 2>/dev/null
done
for p in $(ps -eo pid,args | grep -v grep | grep "vite --port=$P " | awk '{print $1}'); do kill $p; done
echo "PAGE DONE on $H $(TZ=America/New_York date)" > $F/page-done-$h.txt
