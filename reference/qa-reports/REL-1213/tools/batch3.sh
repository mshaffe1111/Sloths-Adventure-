#!/bin/bash
# REL-1213 freeze 3: the full set (freeze 2's, plus the page measures), ONE AT A TIME, drawcheck first and alone. Each log is written in
# scratch and copied into the branch's REL-1213/final only when its check ends; the first line of each names the head.
# usage: batch3.sh <worktree at freeze 3> <port>
set -o pipefail
W=$1; P=${2:-5399}; R=/home/user/Sloths-Adventure-/reference/qa-reports/REL-1213; T=/tmp/claude-0/s/045477364771/scratchpad/rel
SF=/tmp/claude-0/s/045477364771/scratchpad/f3; O=/tmp/claude-0/s/045477364771/scratchpad/pagebot3; mkdir -p $SF $O $R/final $R/stills
cd $W || exit 2
H=$(git rev-parse HEAD); h=${H:0:9}
put() { cp "$@" $R/final/; }
run() { local name=$1; shift; { echo "# $name on $H"; TZ=America/New_York date; "$@"; echo "EXIT $?"; TZ=America/New_York date; } > $SF/$name-$h.txt 2>&1; put $SF/$name-$h.txt; }
# drawcheck ALONE (the gate's 24 scenarios x 2), then 3-9
run drawcheck node tools/perf/drawcheck.mjs
run drawcheck-3-9 env DRAWCHECK_SCENARIOS=3-9 node tools/perf/drawcheck.mjs
# castBots: 3-9 s1-40 (the only game stage with a want's gives row), 2-1 and 2-7 s1-12, both settings, every tier; rows read
for spec in "3-9 1-40" "2-1 1-12" "2-7 1-12"; do
  set -- $spec; st=$1; sd=$2
  run castBots-$st-s$sd npx tsx tools/inspect/castBots.ts --stage $st --seeds $sd --setting both --par 4 --rows $SF/castBots-$st-s$sd-rows-$h.jsonl
  { echo "# rows of castBots $st s$sd on $H"; python3 $T/rows39.py $SF/castBots-$st-s$sd-rows-$h.jsonl; echo "EXIT $?"; } > $SF/castBots-$st-s$sd-rowsread-$h.txt 2>&1
  put $SF/castBots-$st-s$sd-rows-$h.jsonl $SF/castBots-$st-s$sd-rowsread-$h.txt
done
run validate-world1 npx tsx --test tools/validate/validate.test.ts tools/validate/world1.test.ts
grep "^not ok" $SF/validate-world1-$h.txt | sed -E 's/^not ok [0-9]+ - //' | sort > $SF/validate-world1-fails-$h.txt; put $SF/validate-world1-fails-$h.txt
{ echo "# BASE_PATH vite build + chunkcheck on $H"; TZ=America/New_York date; BASE_PATH=/Sloths-Adventure-/ npx vite build 2>&1 | tail -15; echo "vite EXIT ${PIPESTATUS[0]}"; node tools/perf/chunkcheck.mjs; echo "chunkcheck EXIT $?"; TZ=America/New_York date; } > $SF/build-chunk-$h.txt 2>&1; put $SF/build-chunk-$h.txt
{ echo "# npm run build:store on $H"; TZ=America/New_York date; npm run build:store 2>&1 | tail -15; echo "EXIT ${PIPESTATUS[0]}"; TZ=America/New_York date; } > $SF/buildstore-$h.txt 2>&1; put $SF/buildstore-$h.txt
run clipcheck node tools/perf/clipcheck.mjs
run sayspage-3-9 node tools/engine/sayspage.mjs 3-9 5371
run sayspage-3-9-all node tools/engine/sayspage.mjs 3-9 5372 normal,easy default,tips,quiet all
run registry npx tsx tools/engine/registrycheck.ts
run lock npx tsx tools/engine/lockall.ts --layouts 16 --out $SF/lock-$h.json --check $T/locks/lock-main-db2b3351a.json --intended 3-9
{ echo "# lockdiff main db2b3351a vs $H"; python3 $T/lockdiff.py $T/locks/lock-main-db2b3351a.json $SF/lock-$h.json "main db2b3351a" "$h"; echo "# vs freeze 2's code (scratch b2ffa2c67's lock)"; python3 $T/lockdiff.py $T/locks/lock-b2ffa2c67.json $SF/lock-$h.json "b2ffa2c67" "$h"; } > $SF/lockdiff-$h.txt 2>&1; put $SF/lockdiff-$h.txt
gzip -c $SF/lock-$h.json > $R/final/lock-$h.json.gz
# step 8: the test page (built + smoke; NOT published), then vite dev: the page measures (ENG-CAM39 job16 m16.mjs) and the 4 page plays
PB=$W/reference/qa-reports/DIRECT-39/trace/pagebot.mjs; TR=$W/reference/qa-reports/DIRECT-39/trace/trace.py; SAYS=$W/reference/qa-reports/DIRECT-39/trace/says39.mts; SH=$W/reference/qa-reports/REL-1210/tools/sheet.py
{ echo "# testlink build on $H"; TZ=America/New_York date; python3 tools/testlink/build.py "0.10.11 candidate: 3-9 (freeze 3, the pup fix)"; echo "EXIT $?"; TZ=America/New_York date; } > $SF/testlink-build-$h.txt 2>&1; put $SF/testlink-build-$h.txt
{ echo "# testlink smoke on $H"; TZ=America/New_York date; node tools/testlink/smoke.mjs; echo "EXIT $?"; TZ=America/New_York date; } > $SF/testlink-smoke-$h.txt 2>&1; put $SF/testlink-smoke-$h.txt
npx vite --port=$P --strictPort --host=127.0.0.1 > $SF/pagebot-vite-$h.txt 2>&1 &
for i in $(seq 1 120); do grep -q "Local:\|ready in" $SF/pagebot-vite-$h.txt && break; sleep 1; done
{ echo "# page measures (ENG-CAM39/job16/m16.mjs) on $H, vite dev"; TZ=America/New_York date; node $W/reference/qa-reports/ENG-CAM39/job16/m16.mjs $P $O/m16-$h; echo "EXIT $?"; TZ=America/New_York date; } > $SF/measures-$h.txt 2>&1; put $SF/measures-$h.txt
for f in $O/m16-$h/*.png; do [ -f "$f" ] && python3 -c "from PIL import Image; Image.open('$f').convert('RGB').save('$R/stills/measures-$(basename ${f%.png})-$h.jpg', quality=82)"; done
npx tsx $SAYS $W > $SF/spots-3-9-$h.json.txt 2>$SF/spots-3-9-$h.err.txt; put $SF/spots-3-9-$h.json.txt
for shape in "adult normal upright" "adult normal sideways" "kid easy upright" "middle easy sideways"; do
  set -- $shape; n=3-9-$1-$2-$3; mkdir -p $O/$n-$h
  { echo "# pagebot $n on $H (vite dev, DIRECT-39/trace/pagebot.mjs: taps on, fresh save)"; TZ=America/New_York date; timeout 2000 node $PB 3-9 $1 $2 $3 $O/$n-$h $P; echo "EXIT $?"; TZ=America/New_York date; } > $SF/pagebot-$n-$h.txt 2>&1
  { echo "# lines trace $n on $H"; python3 $TR $O/$n-$h/log.json $SF/spots-3-9-$h.json.txt $2; echo "EXIT $?"; } > $SF/trace-$n-$h.txt 2>&1
  put $SF/pagebot-$n-$h.txt $SF/trace-$n-$h.txt
  python3 $SH $O/$n-$h $R/stills/$n-sheet-$h.jpg > /dev/null 2>&1
  python3 -c "from PIL import Image; Image.open('$O/$n-$h/end.png').convert('RGB').save('$R/stills/$n-end-$h.jpg', quality=85)" 2>/dev/null
done
for p in $(ps -eo pid,args | grep -v grep | grep "vite --port=$P " | awk '{print $1}'); do kill $p; done
echo "BATCH3 DONE on $H $(TZ=America/New_York date)" > $SF/batch3-done-$h.txt; put $SF/batch3-done-$h.txt
