# DIRECT-32: 3-2 "Prowlers Never Look Up", built the direct way

**Start 7:43:00 PM ET 12-03** (`TZ=America/New_York date`). **End: the last line.** Branch `t-direct-32` off `b99d45439`. One session, one builder.
Every claim says CHECKED (how) or NOT RUN. All logs are in this folder.

## What was built
- **The level is one file:** `src/game/direct/level32.ts` (about 200 lines): 12 beats as plain rows, the two number sets `NORMAL_32` / `EASY_32`.
- **The hook, written once:** `src/game/direct/registry.ts` (one line a level) asked first by `stageGenerator.ts generateStageOn`, the one loader the
  game, RealPlay, castBots and the stills all build through. `src/game/direct/lay.ts` turns rows into the engine's records (no roll, no finishing
  pass). `easyMode.ts` returns a `direct` stage untouched. Engine code changed: 9 lines (`stageGenerator.ts` 7, `easyMode.ts` 2). The roller is not
  imported and not changed.
- **Every mechanic was in the engine proper** (no stop): root `types.ts:506-524`, `engine.ts:5731`, `rope.ts:11,13`; prowler
  `predators/world3.ts:21-31`, `core.ts:265-278`, `castPlay.ts:201-205`, `engine.ts:4893`; dark and patches `zones.ts:54,80-83,160-190`,
  `engine.ts:8288`; fern cover `watcher.ts:14`, `stillness.ts`; soft water `engine.ts:3064`. CHECKED (read, and dumped a built toy stage).

## The level as it stands (18,020 px; the lead's rulings of 7:48 and 8:02 PM applied)
- **Roots sized by seconds at the engine's 85 px/s:** teach 7.1 s, stream 10.6 s, first prowler 12.0 s, twist 7.5 s + 4.5 s, combine 18.4 s, den
  18.6 s (the longest). 79 s of creeping in all; the first build had 101 s.
- **Ferns stand where stopping is right:** beat 7, one under the first root's end in the middle of the round (he lets go behind the prowler) and
  one 20 px outside its far turning point, with the next root over it; beat 8, one outside each turning point and one where he is when it turns back.
- **Lit patches hang 60 px past the far end of a prowler's round** (beat 9 two, Easy one; the den one, past its last prowler).
- **No root ends in mid-air:** see Rough spot 1.

## The bar
| # | Item | Result | How CHECKED, log |
|---|---|---|---|
| 1 | 12 beats in order; 190/170; r 90/60; ocelots per the table; first prowler walks away; teach 800+ px (1,040 / 940 / 1,440); nothing new that hurts between; flags before 5 and 9; heart after 9; no stranding; roots by seconds; ferns at the right places; no bare root end | **18/18 pass** | `npx tsx --test src/game/directLevel32.test.ts`; `test-directLevel32.txt`. 12 read the file's data. 6 PLAY the real engine: the first root caught by a touch flick on both settings (and the Pad's shortest tap on Easy), crept at 85 px/s, let go; EVERY root caught under its very start and crept to its very end; the stream a splash and back, no life or heart; each hollow one jump out; the whole creep over the first prowler never noticed; in the first lit patch its tell starts; Dot says each of the four lines once at its place |
| 1 | at least 2 minutes for a quick player | fastest run **129.1 s** (adult, Easy); expert Normal 144.4 s | `castBots-3-2.txt` |
| 2 | Bots to the exit, both settings | **9 of 9 PASS, 0 under the 120 s floor, 0 lives, 0 rescues, dark rims unlit 0.** kid N 134.1 s (0 hits) / E 130.3 (0); adult N 134.2 (0) / E 129.1 (0); child N 238.0 (1) / E 186.4 (0); middle N 167.8 (1) / E 143.2 (0); expert N 144.4 (0). Hits are `foe:ocelot` | `npx tsx tools/inspect/castBots.ts --stage 3-2 --seeds 1` on the final level; rows `castBots-3-2-rows.jsonl`. One layout, so one seed. No bot needed a level change; no spot had to be flown by hand instead |
| 2 | The lit patches, flown with the game's own input | **A crossing begun with the prowler's back turned passes every time, both settings** (Normal 10/10, 8/8, 8/8; Easy 12/12, 13/13). A blind start passes 25-31% on Normal, 42% on Easy; the longest wait for a clean start is 8.0 s (Easy 7.5); a crossing takes 2.33 s (Easy 1.6). Over all 48 blind starts a patch, Normal lost 2 hearts, Easy 0 | `npx tsx reference/qa-reports/DIRECT-32/patchFlight.mts` (48 starts a patch, 0.5 s apart); `patchFlight.txt` |
| 3 | Stills of every beat, 390x844 and 844x390 at 2x | **46 stills** (`stills/`: Normal 17 spots both ways, Easy 6 both ways). I looked at the final stills of beats 3, 7, 8, 9, 10, the Easy den and the built game's start, and at the earlier takes of the other spots (the art there did not change, only x and the height) | `node tools/direct/shoot.mjs` (new; any direct level); `stills/shoot-*.txt`. Taken on the DEV SERVER (only it has the handles to place him). The PRODUCTION build was opened too: `stills/3-2-BUILT-GAME-start-*.jpg`, 0 page errors |
| 4 | `tsc --noEmit` | clean | ran after the last code change |
| 4 | vite build (`BASE_PATH=/Sloths-Adventure-/`) | EXIT 0; chunkcheck PASS | `vite-build-tail.txt` |
| 4 | drawcheck, 3-2 alone | **PASS** both ways | `DRAWCHECK_SCENARIOS=3-2 node tools/perf/drawcheck.mjs` (a new env switch, 2 lines; the gate's own list is unchanged and does not hold 3-2: adding it is the lead's call); `drawcheck-3-2.txt` |
| 4 | also run, because the loader changed | paintcheck `--stages 3-2` PASS; generalitycheck, knowncheck, artcheck PASS | `paintcheck-3-2.txt` |
| 5 | Nothing of another game | CHECKED by reading: the level names only roots, ocelots, glowworms, ferns, mushrooms, a note | |

**The whole suite on my head against the base's own red list:** SUITE_LINE

**Not run:** roadmapcheck and timecheck (both refuse a shallow clone); clipcheck, kbdcheck, seedlist, tierBots (menus, the keyboard, 1-1). buildcheck (1-1's
build time): BUILDCHECK_LINE

## The page the lead can play
- `python3 tools/testlink/build.py` REFUSES on this base and builds nothing (`testlink-build.txt`): "HEAD lacks main's last release d64312fb2 ...
  Merge origin/main by hash first". Merging main is not this job's.
- **Serve the built game at 3-2** (CHECKED: opened in Chromium both ways, the direct level starts, 0 page errors):
  `BASE_PATH=/Sloths-Adventure-/ npx vite build && BASE_PATH=/Sloths-Adventure-/ npx vite preview --host 0.0.0.0 --port 4173`, then open
  `http://<host>:4173/Sloths-Adventure-/?autostart=1&level=3-2` (the setting is the game's own Easy/Normal switch; `&lessons=off` skips the lesson cards).
  Quicker, no build: `npx vite --port 3000 --host 0.0.0.0` and `http://<host>:3000/?autostart=1&level=3-2`.

## Rough spots, plainly
1. **Root ends: rock could not be drawn; each root now hangs between two giant glow-caps.** Tried, all in level data, pictures in
   `root-end-tries/`: (1) a thin stone column beside the end, (2) one centred on the end: the engine paints a tall thin block as a pale pillar that
   narrows to a point and fades, so the root still ends in air under a wisp; (3) a wide stone block: painted short of its own box, a pale slab
   floating 40 px over the root. The design's painted anchor (`game/w7/vine-anchors`) is drawn only by `w7TempleArt.ts`; no prop row can place it
   without an engine edit. What works: World 3's own fungus shelf, which the engine paints as a glowing cap on a stalk down to the floor. Every root's
   end runs in under a cap at the stalk (`stills/3-2-normal-b01-root-end-sideways.jpg`, `b07-twist-root-sideways.jpg`). It is not "the rock"; if
   rock is wanted, it is one painter in the art lane (`ropeArt.ts:165`).
2. **Upright, about a third of the screen under the floor is still empty in the dark beats.** I lowered the prowlers' floors 90 px and made the
   world 1,000 px tall: the floor went from 60% to 64-68% down the upright screen, and the low world keeps its 72%. The rest is the camera's rule
   (hanging, it holds his feet about 55% down): not level data. Sideways, Dot's card sits low in the middle; it covers ground, nothing he needs.
3. **What a lit patch costs is not what the design page says.** Flown (above): a blind crossing is a tell nearly every time but seldom a heart (he
   creeps out from under the leap), on Easy never in 96 blind starts. The design flew the creep at 120 px/s and promised Normal a heart and Easy
   none; the engine's 85 px/s gives both settings mostly a growl. The level's question still works (wait for its back). If Normal should cost more,
   that is the leap's reach or the tell: engine-line numbers. `forcedCrossings-old-layout.txt` is the same thing with the prowler set beside the patch.
4. **A patch between two rounds cannot be crossed at all** (flown, 0 of 48: `patchFlight-den-first-try.txt`), so the den has ONE patch, past its
   last prowler, and Easy's den keeps that last prowler (not the first). The design's table gave no count for the den's patches.
5. **Not built from the design:** the den's patches do not flicker (the lead agreed); the "two eyes far off" (the lead: leave out).
6. **The glow pools are my addition** (the lead agreed at 8:02 PM): small pools of glow on each prowler's floor so it can be seen walking; they
   cannot light a sloth on the root (`zones.ts LIT_MID`). The stream has two plain glows on its water for the same reason.
7. **Two old test files played the OLD hand-built 3-2's puzzle room through the loader** (`puzzleGateWall.test.ts` 1 case, `w3Puzzles.test.ts` 3)
   and went red when the registry took 3-2 (green on the base: `test-old-*-BASE.txt`). Each now takes 3-2 out of the registry for its own process
   and plays the old build as before (4/4, 11/11: `test-old-*.txt`). Not loosened; they go when the old build goes.
8. **My miss:** the lead's two replies (queued 7:48 and 8:02 PM) sat unread until 8:20 PM; I had built, shot and tested the first layout by
   then, and re-did the bots, flight, stills and checks after applying them (about 25 minutes).

## To delete later (new replaces old; none of it is read by the direct 3-2)
- The hand build: `protoStage.ts` `HAND_STAGES['3-2']`, the `'3-2'` member of `StagePlan`, `W3_PUZZLES`' `'3-2'`, the two `plan === '3-2'` blocks
  (about :2302 and :4443) and the glowing-mushroom room (:2153); `w3Sections.ts`' two `'3-2'` rows; the 3-2 cases in `w3Puzzles.test.ts`,
  `puzzleGateWall.test.ts`, `w3Stages.test.ts`, `dotTips.test.ts`, `easeIn.test.ts`, `footing.test.ts`, `stageBackdrops.test.ts`, `artDress.test.ts`,
  `w4Normal.test.ts`.
- The rolled 3-2: in `gen2/worlds/w3.ts` `STAGE_32`, `ARC_32`, `DEAL_32`, `BRIEF_32`, `say32`, `w3Arrive32`, `w3Ledge32`, `climb32`, `rootLit32`,
  `W3_STILL32`, `climbFern32`, `kitLib32`; its row in `gen2/worlds/stageTable.ts` and `listed.ts` (`'w3-32'`); `w3Row32.test.ts`, `w3Teach32.test.ts`
  (red on the base), `w3Fern32.test.ts`. The four lines in `W3_TIPS` stay until the words have one home (`level32.ts LINES_32` holds the same text;
  the test holds the two equal).

## Hours and cost
**HOURS_LINE**
| Cause | Minutes of mine (by the clock, rounded) |
|---|---|
| Finding the mechanics (read, dump a built stage) | 4 |
| The hook (registry, loader, Easy pass, its test) | 4 |
| Laying the level, first time | 8 |
| Laying it again to the lead's rulings (seconds, ferns, den, lowered world) | 9 |
| Root ends (four tries, four shoots) | 9 |
| Bots (four full casts, all in the background) | 3 |
| Pictures (the tool, the shoots, looking) | 12 |
| Checks (the test file, played tests, two flights, build, drawcheck, paintcheck, the two old tests) | 14 |
| Waiting on the whole suite (machine time, not mine) | SUITE_MIN |
**Cost:** `get_session` returns no dollars and no token count for this session (`context_usage.used_tokens` reads 0), so I cannot give a figure.
One Fable session at high effort, no helpers.

## Learned (what makes the next direct level faster)
1. **Read the message queue after every checkpoint.** The rulings were waiting 30 minutes; a second lay of the level cost more than the first.
2. **Size by seconds, from the engine's own speed constant, before laying anything** (`ROOT_SPEED`), and put the seconds in the test.
3. **Fly every timing question before the stills.** `patchFlight.mts` took five minutes to write and found a patch nobody could cross; the
   bots had passed it. Its pattern (hang, wait T, go, count tells) fits any "wait for its back" beat: lift it into `tools/direct/`.
4. **Dump one built stage first** for the record shapes: two minutes instead of reading the roller. `lay.ts` now holds them.
5. **Know what the engine paints for a block before designing with it:** a tall thin block is a pillar, a `fungus_shelf` a mushroom on a stalk.
   One sheet of stills of every style at three sizes, made once per world, would have saved the four root-end tries.
6. **Before a level moves to the registry, run every test file that names its id** (`grep -ln "'<id>'" src/game/*.test.ts`): two of eleven went red.
7. **The next level should cost its file and its test only** (about 200 + 200 lines): the hook, `lay.ts`, `shoot.mjs`, the flight pattern and the
   drawcheck switch exist. A row kind `lay.ts` lacks is one more short loop in it.

END_LINE
