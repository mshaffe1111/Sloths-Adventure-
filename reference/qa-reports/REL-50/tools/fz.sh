#!/bin/bash
# fz.sh: the local checks on the frozen head, one after another (never two timed things at once); each log ends EXIT n
S=/tmp/claude-0/s/948420356233/scratchpad; O=$S/logs/fz; W=$S/wt/rel; cd /home/user/Sloths-Adventure-
{ git rev-parse HEAD; npm run build:store; e=$?; node tools/store/checkStoreBuild.mjs dist && STORE_DIST=dist npx tsx --test tools/store/checkStoreBuild.test.ts; echo "EXIT $((e+$?))"; } > $O/build-store.txt 2>&1
{ python3 tools/testlink/build.py "0.10.18 frozen: 4-9"; echo "EXIT $?"; } > $O/testpage.txt 2>&1
{ node tools/testlink/smoke.mjs tools/testlink/dist $O/smoke; echo "EXIT $?"; } > $O/smoke.txt 2>&1
{ node $S/tools/page49.mjs tools/testlink/dist $O/page49; echo "EXIT $?"; } > $O/page49.txt 2>&1; echo "BUILDS DONE" >> $O/progress.txt
$S/tools/plays49.sh $W $O/plays 5351 2 "adult normal upright" "kid easy sideways" "adult normal sideways" "kid easy upright" > $O/plays.txt 2>&1; echo "PLAYS DONE" >> $O/progress.txt
for t in rel main; do ( cd $S/wt/$t; node_modules/.bin/vite --port 5352 --strictPort --host 127.0.0.1 > $O/vite-soil.txt 2>&1 & V=$!; sleep 6; { git rev-parse HEAD; node tools/inspect/soilseam.cjs 5352; echo "EXIT $?"; } > $O/soilseam-$t.txt 2>&1; kill $V ); sleep 1; done; echo "SOIL DONE" >> $O/progress.txt
sleep 30; $S/tools/frames.sh $W $O/frames 5353 3; echo "FRAMES DONE" >> $O/progress.txt
