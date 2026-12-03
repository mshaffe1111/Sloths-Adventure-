#!/bin/bash
# ENG-LINE31-a freeze driver on $(git rev-parse HEAD): two lanes, each gate's log in /tmp/claude-0/-home-user-Sloths-Adventure-/c1fc1295-9ddd-5b43-9c94-327df97f3001/scratchpad/freeze/<name>.log ending 'EXIT n'
cd /home/user/Sloths-Adventure-
F=/tmp/claude-0/-home-user-Sloths-Adventure-/c1fc1295-9ddd-5b43-9c94-327df97f3001/scratchpad/freeze
run() { local n=$1; shift; { echo "== $n on $(git rev-parse --short=9 HEAD) start $(TZ=America/New_York date +%H:%M)"; "$@"; echo "EXIT $?"; echo "end $(TZ=America/New_York date +%H:%M)"; } > $F/$n.log 2>&1; }
SUITE="src/audio/*.test.ts src/game/*.test.ts src/components/*.test.ts src/components/**/*.test.ts src/game/gen2/*.test.ts src/game/gen2/worlds/*.test.ts src/game/art/*.test.ts"
lane1() {
  for i in 1 2 3; do run suite-$i-of-3 bash -c "echo files: \$(ls $SUITE | wc -l); npx tsx --test --test-shard=$i/3 $SUITE"; done
  run citoolline bash /tmp/claude-0/-home-user-Sloths-Adventure-/c1fc1295-9ddd-5b43-9c94-327df97f3001/scratchpad/citoolline.sh
  run ciknown-HEAD bash -c 'F=$(node -e "console.log(require(\"./src/game/ciTests.known.json\").known.map(k=>k.file).join(\" \"))"); [ -n "$F" ] || { echo EMPTY LIST; exit 1; }; echo "files: $(echo $F | wc -w)"; npx tsx --test $F'
  echo done > $F/lane1.done
}
lane2() {
  run lock npx tsx tools/engine/lockall.ts --layouts 16 --intended 1-4,2-6,1-8,2-7,2-9,3-1,3-2,3-3,3-4,3-5,3-6,3-7,3-8,3-9 --check /tmp/claude-0/-home-user-Sloths-Adventure-/c1fc1295-9ddd-5b43-9c94-327df97f3001/scratchpad/lock-main.json
  for s in $(npx tsx tools/engine/registrycheck.ts --lists); do run seedlist-$s npx tsx tools/engine/seedlist.ts $s --check; done
  run tierBots npx tsx --test tools/inspect/tierBots.test.ts
  for p in 0 1 2; do run paintcheck-$p-of-3 npx tsx tools/engine/paintcheck.ts --part $p/3; done
  run drawcheck node tools/perf/drawcheck.mjs
  echo done > $F/lane2.done
}
lane1 & lane2 & wait
