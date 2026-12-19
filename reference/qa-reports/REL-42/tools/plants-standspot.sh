#!/bin/bash
# REL-42 stand-spot plants on M1 (wt-main at 355911025): an EXTRA line that explains no piece (the first assertion is untouched), whose
# condition no floor meets: the stand-spot loop must go red ("nowhere to stand") on each side's condition
cd /home/user/wt-main || exit 2
T='Dot explains each World 4 piece'
run() { echo "== $1"; npx tsx --test --test-name-pattern="$T" src/game/w4Runtime.test.ts 2>&1 | grep -E "^not ok|^# (pass|fail)|error:" | head -4; git checkout -q -- src; git diff --quiet || echo DIRTY; }
echo "head: $(git rev-parse HEAD) (M1, worktree wt-main)"; date
python3 - <<'P'
p='src/game/direct/level42.ts'; s=open(p).read(); a="beforeX: sprayBack.x1 + X.warmTo,"; assert s.count(a)==1
open(p,'w').write(s.replace(a,"beforeX: sprayBack.x1 + X.warm - 100,"))
P
run "P2 again, its error line: 4-2's warm line beforeX west of its x"
python3 - <<'P'
p='src/game/direct/level41.ts'; s=open(p).read(); a="says: [{ x: TEACH.x, text: LINES_41.rock, teach: true, story: 'Dot', band: TEACH.band }],"; assert s.count(a)==1
open(p,'w').write(s.replace(a,"says: [{ x: TEACH.x, text: LINES_41.rock, teach: true, story: 'Dot', band: TEACH.band }, { x: TEACH.x, text: 'A plant line.', band: [-5000, -4900] as const }],"))
P
run "S1 main's side (band): 4-1 + a line banded where no floor is"
python3 - <<'P'
p='src/game/direct/level42.ts'; s=open(p).read(); a="says: [{ x: sprayBack.x1 + X.warm, beforeX: sprayBack.x1 + X.warmTo, text: LINES_42.warm, band: [sprayBack.near - 50, sprayBack.near + 50] }],"; assert s.count(a)==1
open(p,'w').write(s.replace(a, a[:-2] + ", { x: sprayBack.x1 + X.warm, beforeX: sprayBack.x1 + X.warm - 100, text: 'A plant line.' }],"))
P
run "S2 t-direct-42's side (beforeX): 4-2 + a line whose beforeX is west of its x"
python3 - <<'P'
p='src/game/direct/level42.ts'; s=open(p).read(); a="says: [{ x: sprayBack.x1 + X.warm, beforeX: sprayBack.x1 + X.warmTo, text: LINES_42.warm, band: [sprayBack.near - 50, sprayBack.near + 50] }],"; assert s.count(a)==1
open(p,'w').write(s.replace(a, a[:-2] + ", { x: sprayBack.x1 + X.warm, beforeX: sprayBack.x1 + X.warmTo, text: 'A plant line.', band: [sprayBack.near - 3050, sprayBack.near - 2950] }],"))
P
run "S3 t-direct-42's side (band at his feet): 4-2 + a line banded 3000 px over the shelf"
run "S0 baseline"
date; echo EXIT 0
