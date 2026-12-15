#!/bin/bash
# REL-42 plants on M1 (wt-main at 355911025): each side's hint condition, planted, must turn w4Runtime's hint test red
cd /home/user/wt-main || exit 2
OUT=$1
T='Dot explains each World 4 piece'
run() { echo "== $1"; npx tsx --test --test-name-pattern="$T" src/game/w4Runtime.test.ts 2>&1 | grep -E "^not ok|^# (pass|fail)|nowhere to stand|did not show|nothing says" | head -6; git checkout -q -- src; git diff --quiet || echo DIRTY; }
echo "head: $(git rev-parse HEAD) (M1, worktree wt-main)"; date
run "P0 baseline (no plant)"
python3 - <<'P'
p='src/game/direct/level41.ts'; s=open(p).read(); a="band: TEACH.band }]"; assert s.count(a)==1
open(p,'w').write(s.replace(a,"band: [TEACH.band[0] - 3000, TEACH.band[1] - 3000] as const }]"))
P
run "P1 main's side: 4-1's teach line banded 3000 px above any floor"
python3 - <<'P'
p='src/game/direct/level42.ts'; s=open(p).read(); a="beforeX: sprayBack.x1 + X.warmTo,"; assert s.count(a)==1
open(p,'w').write(s.replace(a,"beforeX: sprayBack.x1 + X.warm - 100,"))
P
run "P2 t-direct-42's side: 4-2's warm line beforeX west of its x"
python3 - <<'P'
p='src/game/direct/level42.ts'; s=open(p).read(); a="band: [sprayBack.near - 50, sprayBack.near + 50]"; assert s.count(a)==1
open(p,'w').write(s.replace(a,"band: [sprayBack.near - 3050, sprayBack.near - 2950]"))
P
run "P3 t-direct-42's side: 4-2's warm line banded 3000 px above its shelf"
python3 - <<'P'
p='src/game/direct/level42.ts'; s=open(p).read(); a="text: LINES_42.warm,"; assert s.count(a)==1
open(p,'w').write(s.replace(a,"text: 'A plant line.',"))
P
run "P4 t-direct-42's route side: 4-2's warm line says nothing of warm air"
run "P5 baseline again"
date; echo EXIT 0
