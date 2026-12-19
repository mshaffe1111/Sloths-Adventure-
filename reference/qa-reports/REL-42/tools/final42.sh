#!/bin/bash
# REL-42 step 6e-6f + 8 on the FROZEN head, ONE AT A TIME, in /home/user/wt-main checked out at the freeze. Resumable: a step whose log is
# in REL-42/final with an EXIT line is skipped; a cut step's scratch log is kept as -KILLED and the step re-run. Each finished log is
# copied to REL-42/final, committed [skip ci] (its own paths only) and pushed at once. usage: final42.sh <full sha of the freeze>
set -o pipefail
R=/home/user/Sloths-Adventure-; Q=$R/reference/qa-reports/REL-42; F=$Q/final; T=/tmp/claude-0/s/062640158831/scratchpad/final; W=/home/user/wt-main
H=$1; h=${H:0:9}; mkdir -p $F $T $Q/stills; cd $W && git checkout -q --detach $H && [ "$(git rev-parse HEAD)" = "$H" ] && git diff --quiet || { echo "worktree not clean at $H"; exit 2; }
keep() { local msg=$1; shift; cd $R; for i in 1 2 3 4 5; do git add -- "$@" && git commit -q -m "REL-42: $msg [skip ci]

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01FhBbYPDPhuzMVtqirXprpP" -- "$@" && break; sleep 3; done
  for i in 1 2 3 4; do git push -q origin release-0.10.13 2>/dev/null && break; sleep $((2**i)); done; cd $W; }
done_() { grep -q '^EXIT' "$F/$1-$h.txt" 2>/dev/null; }
run() { local name=$1; shift; done_ $name && return 0
  [ -f $T/$name-$h.txt ] && mv $T/$name-$h.txt $T/$name-$h-KILLED-$(date +%s).txt
  { echo "# $name on $H (the freeze; wt-main)"; TZ=America/New_York date; "$@"; echo "EXIT $?"; TZ=America/New_York date; } > $T/$name-$h.txt 2>&1
  cp $T/$name-$h.txt $F/; keep "$name on the freeze $h: $(grep -E '^EXIT' $F/$name-$h.txt | tail -1)" $F/$name-$h.txt; }
fast() { local bad=0 st; for c in "node tools/perf/artcheck.mjs" "node tools/perf/knowncheck.mjs" "npx tsx tools/engine/generalitycheck.ts" "npx tsx tools/difficulty/coveragecheck.ts"; do echo "== $c"; $c 2>&1 | tail -4; st=${PIPESTATUS[0]}; echo "== EXIT $st"; [ $st -ne 0 ] && bad=1; done; return $bad; }
build() { BASE_PATH=/Sloths-Adventure-/ npx vite build 2>&1 | tail -6 && node tools/perf/chunkcheck.mjs 2>&1 | tail -30; }
store() { npm run build:store 2>&1 | tail -15; }
units() { npx tsx --test $(cat $Q/tools/short-units.txt) 2>&1 | grep -E '^not ok|^# (tests|suites|pass|fail|cancelled|skipped|todo|duration)|^  error:'; }
run fast-gates fast
run build-chunkcheck build
run buildstore store
run clipcheck node tools/perf/clipcheck.mjs
run drawcheck node tools/perf/drawcheck.mjs
run rolled-short-units units
# 8: the test page (built + smoke; NOT published: the lead does)
run testlink-build python3 tools/testlink/build.py "0.10.13 candidate: 4-2"
run testlink-smoke node tools/testlink/smoke.mjs
# 8: the page player (REL-41's pagebot41.mjs: reads and taps World 4's story cards) on vite dev at the freeze, fresh saves
P=5399; PB=$R/reference/qa-reports/REL-41/tools/pagebot41.mjs; SH=$R/reference/qa-reports/REL-1210/tools/sheet.py
npx vite --port=$P --strictPort --host=127.0.0.1 > $T/pagebot-vite-$h.txt 2>&1 &
for i in $(seq 1 120); do sed 's/\x1b\[[0-9;]*m//g' $T/pagebot-vite-$h.txt | grep -q "Local:\|ready in" && break; sleep 1; done
for shape in "4-2 adult normal upright" "4-2 adult normal sideways" "4-2 kid easy upright" "4-2 middle easy sideways"; do
  set -- $shape; n=pagebot-$1-$2-$3-$4; done_ $n && continue; D=$T/$n-$h-$(date +%s); mkdir -p $D
  { echo "# $n on $H (vite dev at the freeze, REL-41/tools/pagebot41.mjs, a fresh save: only sloth_difficulty and sloth_story_w3 stored; ?autostart=1&level=$1&layout=1; out $D)"; TZ=America/New_York date; node $PB $1 $2 $3 $4 $D $P; echo "EXIT $?"; TZ=America/New_York date; } > $T/$n-$h.txt 2>&1
  python3 -c "
import json; d=json.load(open('$D/log.json'))
print('# said (the lines on the card, as read off the page):'); [print('  ', s) for s in d.get('said', [])]
print('# page errors', len(d.get('errs', [])), d.get('errs', [])[:3]); print('# console errors', len(d.get('cerrs', [])), d.get('cerrs', [])[:3])
print('# lives', d['det'].get('lives'), 'hits', len(d['det'].get('hits') or []), 'respawns', d['det'].get('respawns'), 'rescueWhy', d['det'].get('rescueWhy'))" >> $T/$n-$h.txt 2>&1
  cp $D/log.json $F/$n-log-$h.json 2>/dev/null
  python3 $SH $D $Q/stills/$n-sheet-$h.jpg > /dev/null 2>&1
  python3 -c "from PIL import Image; Image.open('$D/end.png').convert('RGB').save('$Q/stills/$n-end-$h.jpg', quality=85)" 2>/dev/null
  cp $T/$n-$h.txt $F/; keep "$n on the freeze $h" $F/$n-$h.txt $F/$n-log-$h.json $(ls $Q/stills/$n-*-$h.jpg 2>/dev/null)
done
for p in $(ps -eo pid,args | grep -v grep | grep "vite --port=$P " | awk '{print $1}'); do kill $p; done
echo "FINAL DONE on $H $(TZ=America/New_York date)"
