#!/bin/bash
# head36.sh: REL-52's list on a head (g32 as it stands), each by its EXIT CODE, never by its last line. Red: the name and where its log lies
SP=${SP:-/tmp/claude-0/s/814435744300/scratchpad}; L=$SP/w36/head; rm -rf $L; mkdir -p $L; cd $SP/g32 || exit 9; bad=0; echo "on $(git rev-parse HEAD)"; [ -z "$(git status --porcelain)" ] || { echo "not clean"; exit 9; }
ask() { local n="$1"; shift; local t=$SECONDS; "$@" > "$L/$n.log" 2>&1; local r=$?; echo "$([ $r = 0 ] && echo PASS || echo "RED($r)")  $n  $((SECONDS-t)) s"; [ $r = 0 ] || { bad=1; grep -vE '^\s*$' "$L/$n.log" | tail -4 | cut -c1-260; }; }
ask store-build npm run build:store
ask store-check node tools/store/checkStoreBuild.mjs dist
ask store-test env STORE_DIST=dist npx tsx --test tools/store/checkStoreBuild.test.ts
rm -rf $SP/store36; cp -r dist $SP/store36
ask web-build env RECORD=1 BASE_PATH=/Sloths-Adventure-/ npx vite build
rm -rf $SP/webd36; mkdir $SP/webd36; cp -r dist $SP/webd36/Sloths-Adventure-
ask chunks node tools/perf/chunkcheck.mjs
ask art node tools/perf/artcheck.mjs
ask green node tools/perf/greencheck.mjs
ask known node tools/perf/knowncheck.mjs
ask tsc npx tsc --noEmit -p .
ask lists-stamp node tools/joinlists.mjs --check
ask homepage node tools/perf/frontcheck.mjs
ask picture-lists-walked node tools/perf/filelist.mjs dist --walk
cd $SP
ask save-over node tools/save36.mjs $SP/store35 $SP/store36 $SP/ids31.json $SP/w36/saveh
ask save-back node tools/save36.mjs $SP/store36 $SP/store35 $SP/ids31.json $SP/w36/savehb
for s in over back; do grep -q "120 keys; gone \[\] ; changed \[\]" $L/save-$s.log && grep -q "page errors \[\]" $L/save-$s.log && echo "PASS  save-$s: 120 keys, none lost or changed" || { echo "RED  save-$s: read $L/save-$s.log"; bad=1; }; done
ask offline-store node tools/swmove.mjs webd35 webd36 Sloths-Adventure-/
grep -c "0.10.36 new page; asked for and not there: 0 ; errors 0" $L/offline-store.log | sed 's/$/ of 4 openings whole/'; grep "save kept" $L/offline-store.log | cut -c1-90
ask home-stills node tools/home36.mjs store36 w36/homeh
[ $bad = 0 ] && echo "ALL GREEN" || echo "NOT GREEN"; TZ=America/New_York date '+%-I:%M %p'
