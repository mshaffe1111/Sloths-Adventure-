#!/bin/bash
# REL-1211 step 8: the test page (built, smoke; NOT published: the lead does) and the lead's pagebot (REL-1211/trace/pagebot.mjs: DIRECT-36's with taps on, the lead's side job; on the
# candidate) on vite dev, each stage, four shapes, fresh saves, each with its lines trace where the level has a says file.
# usage: batch-page.sh <worktree at the frozen head> <port> "<stages>" "<note>"
W=$1; P=${2:-5299}; STAGES=${3:-"3-6 3-7 3-8"}; NOTE=${4:-"0.10.10 candidate: 3-6, 3-7, 3-8"}
R=/home/user/Sloths-Adventure-/reference/qa-reports/REL-1211; F=$R/final; O=/tmp/claude-0/s/210147895177/scratchpad/pagebot
mkdir -p $F $R/stills $O; cd $W || exit 2
H=$(git rev-parse HEAD); h=${H:0:9}
PB=$W/reference/qa-reports/REL-1211/trace/pagebot.mjs; TR=$W/reference/qa-reports/REL-1210/tools/trace.py; SH=$W/reference/qa-reports/REL-1210/tools/sheet.py
{ echo "# testlink build on $H"; TZ=America/New_York date; python3 tools/testlink/build.py "$NOTE"; echo "EXIT $?"; TZ=America/New_York date; } > $F/testlink-build-$h.txt 2>&1
{ echo "# testlink smoke on $H"; TZ=America/New_York date; node tools/testlink/smoke.mjs; echo "EXIT $?"; TZ=America/New_York date; } > $F/testlink-smoke-$h.txt 2>&1
npx vite --port=$P --strictPort --host=127.0.0.1 > $F/pagebot-vite-$h.txt 2>&1 &
for i in $(seq 1 120); do grep -q "Local:\|ready in" $F/pagebot-vite-$h.txt && break; sleep 1; done
for stg in $STAGES; do
  n2=${stg/-/}; SAYS=$(ls $W/reference/qa-reports/DIRECT-$n2/trace/says$n2.mts 2>/dev/null | head -1)
  [ -n "$SAYS" ] && npx tsx $SAYS $W > $F/spots-$stg-$h.json.txt 2>/dev/null
  for shape in "adult normal upright" "adult normal sideways" "kid easy upright" "middle easy sideways"; do
    set -- $shape; n=$stg-$1-$2-$3; mkdir -p $O/$n-$h
    { echo "# pagebot $n on $H (vite dev, REL-1211/trace/pagebot.mjs = DIRECT-36s with taps on, fresh save)"; TZ=America/New_York date; timeout 900 node $PB $stg $1 $2 $3 $O/$n-$h $P; echo "EXIT $?"; TZ=America/New_York date; } > $F/pagebot-$n-$h.txt 2>&1
    if [ -s "$F/spots-$stg-$h.json.txt" ]; then { echo "# lines trace $n on $H"; python3 $TR $O/$n-$h/log.json $F/spots-$stg-$h.json.txt $2; } > $F/trace-$n-$h.txt 2>&1; fi
    python3 $SH $O/$n-$h $R/stills/$n-sheet-$h.jpg > /dev/null 2>&1
    python3 -c "from PIL import Image; Image.open('$O/$n-$h/end.png').convert('RGB').save('$R/stills/$n-end-$h.jpg', quality=85)" 2>/dev/null
  done
done
for p in $(ps -eo pid,args | grep -v grep | grep "vite --port=$P " | awk '{print $1}'); do kill $p; done
echo "PAGE DONE on $H" > $F/page-done-$h.txt
