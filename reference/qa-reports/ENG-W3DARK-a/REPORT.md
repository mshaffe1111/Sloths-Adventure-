# ENG-W3DARK-a REPORT (t-eng-w3dark, from t-eng-w3 0cf2f2622). Stamped Tue Dec 1 10:27 EST 2026 (`TZ=America/New_York date`)

EXACT NEXT STEP (the lead, 12-01 10:35 AM ET: usage limit at 93%, no new runs until after the Wed 2 AM ET reset): THE FREEZE for the
batch, after that reset, on code head 1507d8531 (later commits hold only reports and counts). Late counts are in late-counts.txt:
the stage lock is DONE (base 0cf2f2622 vs mine: '3264 builds base, 3264 builds mine, 0 builds differ; stages moved: []'). Suite shard
1/3 (it holds darkBots.test.ts) is '# tests 1398 # pass 1396 # fail 1 # todo 1'.
1. FIRST, the one red: src/game/gen2/darkBots.test.ts:602 "stuck at the dip's lip ([])". This plant is pinned to 'Normal roll 2' of
   the dark toy row, and that row runs World 3's verdicts. It is NOT YET known whether it is mine or inherited: run it alone on base
   0cf2f2622 and on 1507d8531. If it is mine (the judge now accepts a roll it used to refuse, so roll 2 moved), the plant finds its
   roll BY PROPERTY (D151). What it checks stays the same (law 22).
2. Then, once: suite shards 2/3 and 3/3, and 1/3 again after the fix (each total names a file it holds and is checked against the
   expected count: the line's count + 7 new tests), the CI tool line, tierBots, drawcheck, and ciTests.known (16) on both trees. Merge
   the line by hash first if it has moved. Then send the freeze to '@parent' with every totals file.

## What landed (test first: each toy failed on the line before its fix)
1. **R-165.648**: the dark judge now uses the tower's wall line (dark.ts `held`, shared by `darkRims` and `rimEnds`). On the laid stage
   (its `config.levelWidth`; the engine keeps him inside [20, W-20]), an end is neither a rim nor a step-off when it is within tower.ts
   `offEnd`'s HANG.fall of that line, or when wood whose body fills his sits just past it (tower.ts `walledEnd`, the overhang). The lay's
   own passes get no config, so no light moves. Only World 3 names the dark verdicts (w3.ts:394).
   - Toys: darkWalls.test.ts:30 is the wall end (no rim), with the open end still a rim landing on the floor. :41 is the overhang end (no
     rim), with the far end still a rim. :48 is the plant: without walls both ends are rims. :57: darkLandings judges no step off a held end.
     The first three failed on 0cf2f2622 with the kit's own message ('a sleeping light no stop wakes: the rim at x 1256'). :57 failed on
     2b0180f21 with 3-1's exact x16 message. All 4 pass on 1507d8531.
   - **3-1's R1** (r1n.mts on a scratch of origin/t-kit-w3a 8bb286369, with the R-165.648 hunks applied to the kit's own dark.ts):
     'R1n COUNTS: 16 rolls on the real row: 16 clean, 0 refused on FLAGS ONLY, 0 refused on something else, 0 threw; 16/16 lay every
     asked beat'. The bare kit head in the same container gave 15 clean, 1 refused (Easy 2). Files: r1n-kit-8bb286369-*.txt and
     scratch-648-on-kit-dark.patch. Nothing was pushed to t-kit-w3a.
2. **R-165.636 (light half)**: `capLight(on)` / `DARK_CAP_PROP` / `DARK_CAP_PROPS`. A brick names a cap, and its light hangs over the
   cap's middle at DARK_ZONE.lightUp with radius DARK_GLOW.light, so there is no new number. The light has no sleep, no id and no clock:
   it is on from the first frame, and darkGaps, darkLandings and litAfter all read it as on. awakeLights never counts it as asleep. A cap
   laid after its dark lays that dark again, so no glowworm is left over a landing the cap lights.
   - Toys: darkCaps.test.ts:33, :47 (either order) and :62, the plant: with no cap, that landing's light sleeps. 3/3 pass.

## Gate counts on this head (my own runs; each total checked against its file's expected count)
- tsc: exit 0. darkWalls + darkCaps: '# pass 7 # fail 0' (7 expected). hurtFloor: '# tests 16 # pass 16 # fail 0'.
  ciTests.test: '# tests 4 # pass 4' (known list 16 entries). generalitycheck: PASS (26 literals, 26 known). knowncheck: PASS.
- timecheck and roadmapcheck: FAIL 'shallow clone' (this container's history, not the code). CI runs both with fetch-depth 0.
- dark.test + glowStops + sporeBots: '# tests 35 # pass 35 # fail 0' (35 expected: 25 + 3 + 7 declared). The D168 set (13 files that
  read source as text): '# tests 200 # pass 200 # fail 0' (13 files given; the line has no count recorded to check against).
- Lock: base 0cf2f2622 recorded 'lock: wrote 3264 builds of 102 stages'. Mine was still running at the line; the compare (lockcmp.py,
  planted: one edited 3-1 build reads '1 builds differ; stages moved: [3-1]'): late, 0 builds differ. Shard 1/3: 1 red, above.
- NOT RUN: the suite's 3 shards, the CI tool line, tierBots, drawcheck (they would not fit the box next to the locks).

## Polish check
- No stills. The R-165.648 change only affects the judge, so no picture moves. No 3-1 brick names the cap light yet (kit lane), and
  the cap art is the art lane's (inventory w1-fungus-shelf-big is 'needs fix'). The first look at a lit cap belongs to whoever wires it.
- Named debt, not mine and not hidden: engine.ts:8099 builds one object per dark light per frame (every glowworm already does this).
  A cap adds one to the same single drawDarkness pass. Pooling that array is its own packet, with drawcheck.

## Learned
- A rule about which ends are ways off belongs in every reader of ends at once (darkRims AND rimEnds). With it in one reader only, R1
  went 15/16 -> 0/16. Put the R1 run straight after the first toy turns green, not at the end.
- The kit branch's dark.ts is not the line's (it has no sky lip), so a whole-commit cherry-pick conflicts. Apply only the hunks to the
  kit's own file and keep that patch with the counts.
Lessons applied: D151 (toys by property, no seed or x pinned), D153 (lock recorded on both trees and compared, not --check against
nothing), D168 (the text-reading test set run), D170 (proven on 3-1's real row, not only on toys), CI #93 (every claim has its counts line).
