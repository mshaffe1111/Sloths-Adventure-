# ENG-THORN (R-165.604 (b), the HURT SHELF): box 7 (ENG-THORN-g), at the line 10:47 AM Mon 11/30 by `date`; t-eng-thorn-shelf, base t-eng-w3 0060fbd26
**EXACT NEXT STEP (late, 12:18 PM):** (1) OWED on 0acfb2df5: buildcheck ALONE, clipcheck, paintcheck --part 1/3 2/3 3/3, envW2.test in a
shard (killed in its hang here; alone 3/3), and the dark files clean on both trees (my miss below). Every other gate is counted below.
(2) The lead judges the stills and rules on the dark (Polish 2; the lead's 10:42 scope add, 'both beds read as danger', is NOT started).
(3) Green and judged: FREEZE -> '@parent'; LAND only on the lead's 'your turn' (queue with ENG-MOON-c).
## Done-items
1. **Base by hash:** 0060fbd26 + ENG-THORN-f's (b) WIP (1f15b1e66, 4957ff94a, c2c8a5f1f, 8e50cc6d2) cherry-picked (one import line in
   tower.test.ts merged by hand); (a) is on the base. tsc EXIT 0, generalitycheck PASS (68 files, 26 literals, 26 known). Pushed 283ee055d.
2. **(i) the landing (w3HurtShelf.test.ts "THE HURT SHELF"):** an `over` piece marked `hurt` (the section field the kits set: PlaceRule
   over.hurt, types.ts; no stage id, world or seed in engine code) is laid as box 4's bed shape: the world's shelf, pit 'hurt', the bed's
   art (Normal w3-thorn, Easy w3-moss), a HURT_BASE_LIP lip either side, its zone at its top; on the real engine dropped onto it Normal loses
   exactly one heart, Easy is set back with none. Planted RED on 3b1e4146a by ENG-THORN-f (no field: no bed, no zone). GREEN here.
3. **(ii) the verdicts:** tower.ts towerDescents marks a descent whose first catch is a hurt piece off no edge of it; verdicts.ts
   mustTakeVerdicts refuses it by name (drop.hurt-must-take), both settings; the hollow check names its own. verdicts.test.ts planted reds
   print the shelf lines (Normal 'costs a heart', Easy 'sets him back ... every time'); w3HurtShelf "REFUSED": on every built roll no
   walk-off lands on a bed (planted RED on 4957ff94a: "normal 1: descents onto the bed x 253..407 y 1435"). So no route REQUIRES a hurt shelf.
4. **(iii) the bots read it (0acfb2df5, w3HurtShelf "THE BOTS READ IT"):** the route every bot steers by (route.ts findRoute) is the check's
   graph, which never stands him on a pit 'hurt' top (levelCheck.ts:563-564); a hurt shelf is laid pit 'hurt', so it is read by that rule,
   not by luck. The test cuts a 160 px thorn bed into a 1-1 walk at the floor's height: the route jumps it (left lip -> right lip) and still
   ends where the roll ends. **PLANTED RED** (levelCheck.ts:564's `|| p0.pit === 'hurt'` dropped): "the route lands on or walks the thorn bed
   x 34243..34403 y 360". GREEN: the file `# tests 3 # pass 3 # fail 0`; with verdicts.test `# tests 37 # pass 37 # fail 0` (on 283ee055d).
   Scan (base, seed 1, both settings, every listed stage 1-1..10-9): hurt pieces on 1-2 (33/28), 1-5 (12/12), 1-6 (2, Normal); route segs
   onto a hurt piece **0** on every one. No bot code changed, so no shipped stage's bot run can move. Also fixed: hurtshoot.mjs's lip pick
   (a mid-shaft shelf has no lip at its edge: it pinned Pokey 905 px up on Easy; now the nearest storey over the bed). No test imports it.
5. **Shipped stages untouched:** no kit sets over.hurt; the lock pair below is byte-identical (World 1's pits included).
## Gates (on 0acfb2df5 unless named; counts lines pasted, or RUNNING at the line)
- tsc EXIT 0; generalitycheck PASS (68 engine files, 26 literals, 26 known); knowncheck PASS; timecheck PASS (after the unshallow).
- roadmapcheck FAIL (13) on the candidate AND on the base 0060fbd26, the same 14 lines (diff empty; e.g. 'R-150.1: commit 7bc9aef1 is not in
  this history or on any branch'): INHERITED, named; this box adds no roadmap row.
- Dark files (16 ciTests.known.json files): read at 10:37 AM, base and candidate each `# tests 114 # pass 100 # fail 14`, the 14 red names
  identical (inherited, LANDER-e's 14). **MY MISS:** my first try ran `tsx --test` with an EMPTY file list (the JSON read failed), so it ran
  every test file in the repo on base, then cand, for 1 h 43 min. It wrote into dark-base.txt (two writers) and at 12:12 PM truncated
  dark-cand.txt. Killed 12:12 PM. The 10:37 extracts are kept (scratch dark-*-reds-1037.txt); a CLEAN re-run of both trees is OWED.
- **Lock pair: byte-IDENTICAL** (`cmp` empty, sha256 72222d9b both): base 0060fbd26 and candidate 0acfb2df5 each `lock: wrote 3264
  builds of 102 stages` EXIT 0 (16 layouts x both settings, every stage lockall lists, World 1's pits included). 0 moved.
- tierBots (tier-now.txt): `# tests 9 # pass 9 # fail 0 # todo 0` EXIT 0. vite build (BASE_PATH) EXIT 0; chunkcheck PASS; artcheck PASS;
  seedlist 1-1 --check PASS (161 seeds, each clean on both settings); kbdcheck PASS (178 s).
- **buildcheck EXIT 1 UNDER LOAD** (8 runs on 4 cores): Normal p95 267 ms, Easy p95 151 ms (over 150). A timing gate: NOT a pass and not
  called red until re-run ALONE (R-165.545's noise pattern); owed (EXACT NEXT STEP 1). No src that builds a stage moved (the lock is equal).
- LATE COUNTS (12:18 PM, gates started before the line): shard 1 `# tests 1383 # pass 1382 # fail 0 # todo 1` EXIT 0; shard 2 `# tests 1385
  # pass 1384 # fail 0 # todo 1` EXIT 0 (todo R-165.312 w1Arc19:191); shard 3 `# tests 1493 # pass 1491 # fail 1 # todo 1` EXIT 1. The 1 =
  src/game/envW2.test.ts, KILLED by me (SIGTERM) after 99.8 min asleep at 0% CPU under the stray run's load. Alone on the candidate:
  `# tests 3 # pass 3 # fail 0` EXIT 0. CI tool line `# tests 355 # pass 354 # fail 0 # todo 1` EXIT 0 (todo chaseBots, 'measured 1 of 3').
  drawcheck PASS (980 s). NOT RUN: clipcheck, paintcheck parts 1-3, buildcheck alone (owed).
## Polish check (tools/engine/hurtshoot.mjs on a scratch tree = 0acfb2df5 + the toy shelf on w3-drops' c, dsf 2; sheet: shots/box7-3-1-shelf-sheet.jpg)
BUILT (printed by the game, D62): Normal 'w3-thorn' zone hard, Easy 'w3-moss' zone soft; bed x 627..781 (Easy 622..776) y 1485, h 24.
1. Normal sideways: the brambles stand ON a World 3 shelf, feet in its moss, a bare lip either side, the shaft's storey above. PASS on shape.
2. **Named, not fixed (the lead's call): in 3-1's dark the shelf is outside every glowworm's pool; its brambles read only as dark shapes.**
   What hurts must look like it hurts: a glow over each thorn shelf (the kit), or the lead's 10:42 draw pass (not started).
3. Easy: soft-edged moss on the shelf, lips either side; in the dark only a shade apart from a plain mossy shelf (box 4 named it too).
4. Upright, both settings: Pokey on the storey above, the shelf on screen below, smaller and unlit (2). No clipping; nothing over the HUD.
## Pushback
1. (iii) needed no bot code: the check graph already never stands him on a pit 'hurt' top, and the shelf inherits it; the test pins it with
   a plant. The reflex jump `across` (firsttimer.ts:3263) does not read pit 'hurt' (a down tower's drop overrides it; no shipped stage
   scanned has a hurt top at his height): left alone (D170), packet in Suggestions.
## Suggestions: 1. firsttimer.ts:3263 `across` skips `q.pit === 'hurt'`, with castBots on 1-2, 1-5, 1-6 vs the base. 2. The kit: a glow over
every thorn shelf in the dark (Polish 2), proven by a still.
## Lessons: D15, D40 (built on (a)'s landed base), D59 (gates started before the line, late counts here), D92, D151 (no list rebuilt),
D168 (the whole suite + the CI tool line), D170 (lock pair; no bot code), CI #93 (every claim with its counts line).
## Learned: guard a test file list before the run (`[ -n "$F" ] || exit 1`: empty means EVERY test). Ask if the route already reads a hazard
(the check graph) before bot code; a one-line mutation plant proves it on purpose. A shoot tool's lip rule from one shape misses the next.
