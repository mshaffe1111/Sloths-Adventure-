#!/bin/bash
# REL-1210 step 8: the test page (built, smoke; NOT published) and the lead's pagebot on vite dev, 3-6 and 3-5, four shapes, fresh saves,
# each with its lines trace. usage: batch-page.sh <worktree at the frozen head> <port>
W=$1; P=${2:-5299}; R=/home/user/Sloths-Adventure-/reference/qa-reports/REL-1210; F=$R/final; T=$R/tools; O=/tmp/claude-0/s/876907204565/scratchpad/pagebot
cd $W || exit 2
H=$(git rev-parse HEAD); h=${H:0:9}
{ echo "# testlink build on $H"; TZ=America/New_York date; python3 tools/testlink/build.py "0.10.10 candidate: 3-6"; echo "EXIT $?"; TZ=America/New_York date; } > $F/testlink-build-$h.txt 2>&1
{ echo "# testlink smoke on $H"; TZ=America/New_York date; node tools/testlink/smoke.mjs; echo "EXIT $?"; TZ=America/New_York date; } > $F/testlink-smoke-$h.txt 2>&1
npx tsx $T/says36.mts $W > $F/spots-3-6-$h.json.txt 2>/dev/null
npx tsx $T/says35.mts $W > $F/spots-3-5-$h.json.txt 2>/dev/null
npx vite --port=$P --strictPort --host=127.0.0.1 > $F/pagebot-vite-$h.txt 2>&1 &
for i in $(seq 1 120); do grep -q "Local:\|ready in" $F/pagebot-vite-$h.txt && break; sleep 1; done
for stg in 3-6 3-5; do
  for shape in "adult normal upright" "adult normal sideways" "kid easy upright" "middle easy sideways"; do
    set -- $shape; n=$stg-$1-$2-$3; mkdir -p $O/$n-$h
    { echo "# pagebot $n on $H (vite dev, the lead's pagebot.mjs, fresh save)"; TZ=America/New_York date; timeout 900 node $T/pagebot.mjs $stg $1 $2 $3 $O/$n-$h $P; echo "EXIT $?"; TZ=America/New_York date; } > $F/pagebot-$n-$h.txt 2>&1
    { echo "# lines trace $n on $H"; python3 $T/trace.py $O/$n-$h/log.json $F/spots-$stg-$h.json.txt $2; } > $F/trace-$n-$h.txt 2>&1
    python3 $T/sheet.py $O/$n-$h $R/stills/$n-sheet-$h.jpg > /dev/null 2>&1
    python3 -c "from PIL import Image; Image.open('$O/$n-$h/end.png').convert('RGB').save('$R/stills/$n-end-$h.jpg', quality=85)" 2>/dev/null
  done
done
for p in $(ps -eo pid,args | grep -v grep | grep "vite --port=$P " | awk '{print $1}'); do kill $p; done
echo "PAGE DONE on $H" > $F/page-done-$h.txt
