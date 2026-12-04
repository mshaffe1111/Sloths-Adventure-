# DIRECT-32: 3-2 "Prowlers Never Look Up", built the direct way

**EXACT NEXT STEP (for whoever picks this up):** the lead replays the head of origin/t-direct-32 (the commit that carries this report) on Normal and Easy, both ways (how to serve it: "The page the lead
can play" below). Not done, in order: (1) one whole-suite run on this exact head (the command is in `suite-during-build/README` line 1; about
45 min of machine time); (2) the lead's verdict on the glow-caps at the root ends and on the 23 s roots; (3) deleting the old 3-2 builds (list below).

**Start 7:43:00 PM ET 12-03** (`TZ=America/New_York date`). **End 9:53 PM ET 12-03.** Branch `t-direct-32` off `b99d45439`. One session, one builder.
Every claim says CHECKED (how) or NOT RUN. All logs are in this folder.

## What was built
- **The level is one file:** `src/game/direct/level32.ts` (about 210 lines): 12 beats as plain rows, the two number sets `NORMAL_32` / `EASY_32`.
- **The hook, written once:** `src/game/direct/registry.ts` (one line a level) asked first by `stageGenerator.ts generateStageOn`, the one loader the
  game, RealPlay, castBots and the stills all build through. `src/game/direct/lay.ts` turns rows into the engine's records (no roll, no finishing
  pass). `easyMode.ts` returns a `direct` stage untouched. Engine code changed: 9 lines (`stageGenerator.ts` 7, `easyMode.ts` 2) and one data row
  (`stageSheets.ts`: 3-2 preloads the ocelot's sheet, not the old build's eagle). The roller is not imported and not changed.
- **Every mechanic was in the engine proper** (no stop): root `types.ts:506-524`, `engine.ts:5731`, `rope.ts:11,13`; prowler
  `predators/world3.ts:21-31`, `core.ts:265-278`, `castPlay.ts:201-205`, `engine.ts:4893`; dark and patches `zones.ts:54,80-83,160-190`,
  `engine.ts:8288`; fern cover `watcher.ts:14`, `stillness.ts`; soft water `engine.ts:3064`. CHECKED (read, and dumped a built toy stage).

## The level as it stands (17,060 px; the third lay, to the lead's rulings of 7:48, 8:02, 8:29 and 9:18 PM)
- **ISLANDS: the roof is the road.** Each prowler's floor in the dark is an island between two 440 px channels of dark water (the longest double
  jump is 341 px, flown), and its root runs bank to bank over channel, island, channel: the only way on. A fall is a splash and back on the
  bank; from an island he can always jump back to the root. WHY: on the second lay (prowlers on walkable floors, as the design page has it) the
  bots with the optional roots taken out WALKED the level in 83.6-105.7 s, on Easy unhurt (`floorRun.txt`); with islands the same stripped run
  cannot finish under 2 minutes (a test holds it).
- **Roots, seconds at the engine's 85 px/s:** teach 7.1 (the one optional root), stream 8.1, first prowler 15.9, twist 6.2 + 6.2, combine 23.0,
  den 23.4 (the longest). The channels cost about 5 s a root over the second lay; the lead accepted that with the islands.
- **Beat 7, the twist:** the first root ends at the near edge of the prowler's island, over a fern just outside its near turning point, in the
  dark (no pool reaches it). FLOWN: 12 drops a setting with the prowler's back turned, never noticed, no heart, `lit` false hanging and landed.
  Then fern to fern (the middle one is where he is when it turns back), the last fern just outside its far turning point, the next root over it.
- **Beat 8 is a walk** (lit, three ferns, one prowler), as ruled.
- **Lit patches** hang 60 px past the far end of a prowler's round: beat 9 two (Easy one), the den one, past its last prowler (Easy's den keeps
  that prowler).
- **Flags** by the hand-built rule (under 2,300 px apart from the start, the last under 2,000 from the shrine): ten, none on an island. Easy has
  a heart by every flag. **A giant glow-cap stands at each end of every root** (Rough spot 1).

## The bar
| # | Item | Result | How CHECKED, log |
|---|---|---|---|
| 1 | The 12 beats in order; 190/170; r 90/60; prowlers per the table; first prowler walks away; teach 800+ px (1,040 / 800 / 1,260); nothing new that hurts between; flags before 5 and 9; heart after 9; no stranding; Easy never harder; the game's own level check and petal rules | **22/22 pass** | `npx tsx --test src/game/directLevel32.test.ts`; `test-directLevel32.txt`. 13 read the file's data or the built stage. 9 PLAY the real engine: the first root caught by a touch flick on both settings (the Pad's shortest tap on Easy), crept at 85 px/s, let go; EVERY root caught under its start and crept to its end; the stream a splash and back, no life or heart; each hollow one jump out; NO double jump crosses any channel; the whole creep over the first prowler never noticed; in the first lit patch its tell starts; beat 7's drop (above); Dot's four lines each said once at its place; with the optional root out the quickest bots still take 120 s+ |
| 1 | at least 2 minutes for a quick player | fastest bot **130.3 s** (adult, Easy); expert Normal 146.6 s. The project's roll guard (the route model) now reads 3-2 as long enough too | `castBots-3-2.txt`; `affected-tests-final-head.txt` (rollGuard's 3-2 case green) |
| 2 | Bots to the exit, both settings | **9 of 9 PASS, 0 under the 120 s floor, 0 lives, 0 rescues.** kid N 145.8 s (1 hit) / E 143.3 (0); adult N 134.8 (0) / E 130.3 (0); child N 216.0 (1) / E 195.1 (1); middle N 157.6 (0) / E 156.4 (0); expert N 146.6 (0). Hits are `foe:ocelot` | `npx tsx tools/inspect/castBots.ts --stage 3-2 --seeds 1` on the final level; rows `castBots-3-2-rows.jsonl`. One layout, so one seed. No bot needed a level change; no spot had to be flown by hand instead |
| 2 | The lit patches, flown with the game's own input | **A crossing begun with the prowler's back turned passes every time, both settings** (Normal 10/10, 7/7, 8/8; Easy 10/10, 13/13). A blind start passes 21-27% on Normal, 38-44% on Easy; the longest wait for a clean start is 8.0 s; a crossing takes 2.33 s (Easy 1.6). Over 48 blind starts a patch, Normal lost 2 hearts, Easy 0 | `npx tsx reference/qa-reports/DIRECT-32/patchFlight.mts`; `patchFlight.txt` |
| 3 | Stills of every beat, 390x844 and 844x390 at 2x | **48 stills** of the final level (`stills/`: Normal 18 spots both ways, Easy 6 both ways) + the production build's start both ways. I looked at beats 5 and 7 of the final set (the island, the root end over the fern, the root start upright); the other spots I looked at on the second lay, whose art is the same | `node tools/direct/shoot.mjs` (new; any direct level); `stills/shoot-*.txt`. Taken on the DEV SERVER (only it has the handles to place him); the PRODUCTION build was opened at 3-2 too: `stills/3-2-BUILT-GAME-start-*.jpg`, 0 page errors |
| 4 | `tsc --noEmit` | clean | ran after the last code change |
| 4 | vite build (`BASE_PATH=/Sloths-Adventure-/`) | EXIT 0; chunkcheck PASS | `vite-build-tail.txt` |
| 4 | drawcheck, 3-2 alone | **PASS** both ways | `DRAWCHECK_SCENARIOS=3-2 node tools/perf/drawcheck.mjs` (a new env switch, 2 lines; the gate's own list is unchanged and does not hold 3-2: adding it is the lead's call); `drawcheck-3-2.txt` |
| 4 | also run, because the loader changed | paintcheck `--stages 3-2` PASS; generalitycheck, knowncheck, artcheck, buildcheck (1-1: p95 110 / 101 ms) PASS | `paintcheck-3-2.txt` |
| 5 | Nothing of another game | CHECKED by reading: the level names only roots, ocelots, glowworms, ferns, mushrooms, a note | |

**The whole suite against the base's own red list.** Run ONCE, 8:20-9:30 PM, while the level was still changing (`suite-during-build/`, the same
six-shard command READY-32 used): **29 reds by name that the base's list (73) does not have.** Every one traced to its file (15 files) and fixed or
scoped (next section). Those 15 files, the level's own test file and the 12 others that name 3-2 or guard the test list, run together on the
final head: **338 ok, 6 not ok, all 6 in the base's list by
name** (`affected-tests-final-head.txt`). **A whole-suite run on the final head: NOT RUN** (45 min; the stop at 10:20 PM came first).

**Not run:** roadmapcheck and timecheck (both refuse a shallow clone); clipcheck, kbdcheck, seedlist, tierBots (menus, the keyboard, 1-1).

## What the whole suite found (it paid for itself: none of this showed in the level's first test file, the bots or the stills)
1. **The floor run** (above): the route model read 95 s; the bots confirmed it. Led to the islands.
2. **The game's own level check** failed 3-2: a root over a gap must overlap each ledge by exactly 44 px (`rope.ts ROPE_OVERLAP`), and every gap
   in the dark needs a light of 150+ px near its middle. Both are now how `level32.ts` lays roots and channels, and the level's test runs the check.
3. **The petal rules:** no petals closer than 150 px in a row. `lay.ts` now spaces rows 170 px.
4. **Flags:** every non-rolled stage is held to under 2,300 px between flags (I had used the rolled 4,000) and, on Easy, a heart by every flag.
5. **The preload list:** 3-2 did not preload the ocelot's sheet (`stageSheets.ts`): a blank first sight of the first prowler. Fixed.
6. **Old tests that play the old 3-2s through the loader:** the hand build's puzzle room (`puzzleGateWall.test.ts`, `w3Puzzles.test.ts`) and
   the rolled row's noise and lure toys (`w3Noise.test.ts`, `w3Lure.test.ts`). Each file now takes 3-2 out of the registry for its own process
   and plays what it played before. Not loosened; they go, or move to a row of their own, when those builds go.
7. **Old-generator rules that cannot judge a hand-made level**, scoped out by the registry exactly as they already scope out rolled stages (the
   lead agreed for the first three at 9:18 PM; the three in `stageQuality.test.ts` are the same family and are MINE to name): `recipes.test.ts`
   (a recipe, twice), `platformPlan.test.ts` (look variety of planned platforms), `stageQuality.test.ts` `oldGen` (forks, four platform styles,
   flags 900-1,900 px apart: the islands' roots alone are 1,350-2,000 px bank to bank). `easyMode.test.ts` builds a direct level's Easy with
   'easy', as the engine does.

## The page the lead can play
- `python3 tools/testlink/build.py` REFUSES on this base and builds nothing (`testlink-build.txt`): "HEAD lacks main's last release d64312fb2".
  The lead publishes from a full-history machine.
- **Serve the built game at 3-2** (CHECKED in Chromium both ways, 0 page errors):
  `BASE_PATH=/Sloths-Adventure-/ npx vite build && BASE_PATH=/Sloths-Adventure-/ npx vite preview --host 0.0.0.0 --port 4173`, then open
  `/Sloths-Adventure-/?autostart=1&level=3-2` (`&lessons=off` skips the lesson cards). No build: `npx vite --port 3000 --host 0.0.0.0`, `/?autostart=1&level=3-2`.

## Rough spots, plainly
1. **Root ends: rock could not be drawn; each root hangs between two giant glow-caps** (the lead: kept). Tried, all in level data, pictures in
   `root-end-tries/`: a thin stone column beside the end, one centred on it (the engine paints a tall thin block as a pale pillar that fades),
   a wide stone block (painted short of its own box, floating 40 px over the root). The design's painted anchor (`game/w7/vine-anchors`) is drawn
   only by `w7TempleArt.ts`; no prop row can place it. What works with no engine edit: World 3's fungus shelf, painted as a glowing cap on a stalk
   down to the floor (`stills/3-2-normal-b07-root-end-sideways.jpg`). It is not "the rock".
2. **The long roots are 23 s of plain creep** (combine, den), over the 16-18 s first asked: the two 440 px channels are 10 s of each. A narrower
   channel is crossable by a double jump (341 px flown; 440 leaves 100 px).
3. **Dot's "Can't see you. Stay where I can hear you."** is not a line of mine: it is the base's own story row for 3-2 (`dotLinesData.ts:201`,
   `way.3-2`, kind `wayside`), said by the engine's wayside rule. How long her card holds is the engine's; I did not measure it or change it.
4. **What a lit patch costs is not what the design page says.** Flown: a blind crossing is a tell most times but seldom a heart (he creeps out
   from under the leap); on Easy never in 96 blind starts. The design flew the creep at 120 px/s. Engine-line numbers; not touched.
5. **Upright framing:** with the islands the lower part of the screen now shows the channel walls and the water glinting below
   (`stills/3-2-normal-b05-root-start-upright.jpg`); over an island it is still dark rock. The camera's rule (hanging, his feet about 55% down).
6. **Not built from the design:** the den's flicker and the "two eyes far off" (both ruled out by the lead); the design's 54 px step down to a
   prowler's floor (the islands replace it); a patch over each den round (one patch: a patch between two rounds has no clean crossing, flown 0/48).
7. **The glow pools and the glows on the water are my addition** (agreed 8:02 PM): without them nothing under the root can be seen.
8. **My misses:** (a) the lead's replies sat unread in my queue three times (30, 57 and 19 minutes): the first lay was built, shot and tested
   before I read the rulings on it. (b) I called the level finished at 8:20 PM on its own tests and the bots; the whole suite then found six
   real faults. (c) I edited source while the stills' dev server ran: the Easy stills had to be shot twice.

## To delete later (new replaces old; none of it is read by the direct 3-2)
- The hand build: `protoStage.ts` `HAND_STAGES['3-2']`, the `'3-2'` member of `StagePlan`, `W3_PUZZLES`' `'3-2'`, the two `plan === '3-2'` blocks
  (about :2302 and :4443) and the glowing-mushroom room (:2153); `w3Sections.ts`' two `'3-2'` rows; the 3-2 cases in `w3Puzzles.test.ts`,
  `puzzleGateWall.test.ts`, `w3Stages.test.ts`, `dotTips.test.ts`, `easeIn.test.ts`, `footing.test.ts`, `stageBackdrops.test.ts`, `artDress.test.ts`,
  `w4Normal.test.ts`.
- The rolled 3-2: in `gen2/worlds/w3.ts` `STAGE_32`, `ARC_32`, `DEAL_32`, `BRIEF_32`, `say32`, `w3Arrive32`, `w3Ledge32`, `climb32`, `rootLit32`,
  `W3_STILL32`, `climbFern32`, `kitLib32`; its row in `gen2/worlds/stageTable.ts` and `listed.ts` (`'w3-32'`); `w3Row32.test.ts`, `w3Teach32.test.ts`
  (red on the base), `w3Fern32.test.ts`; the noise and lure toys (`w3Noise.test.ts`, `w3Lure.test.ts`) need a row of their own first. The four
  lines in `W3_TIPS` stay until the words have one home (`level32.ts LINES_32` holds the same text; the test holds the two equal).

## Hours and cost
**7:43 PM to 9:53 PM ET: about 2 h 15 min on the clock for one level.** Target 2 h, hard stop 4 h. The level was laid three times.
| Cause | Minutes of mine (by the clock, approximate) |
|---|---|
| Finding the mechanics (read, dump a built stage) | 4 |
| The hook (registry, loader, Easy pass, its test) | 4 |
| Laying the level, first time (to the design page) | 8 |
| Laying it again (the lead's rulings: seconds, ferns, den patch, lowered world) | 9 |
| Root ends (four tries, four shoots) | 9 |
| Laying it a third time (islands) and its tests | 14 |
| Bots (six full casts and the floor run; machine time in the background) | 5 |
| Pictures (the tool, eight shoots, looking) | 16 |
| Checks: the level's test file, the played tests, the flights, build, drawcheck, paintcheck | 22 |
| Running down what the whole suite found (29 reds, 15 files) | 30 |
| Reports and messages | 12 |
| Machine time I waited on: the whole suite | 70 (not mine) |
**Cost:** `get_session` returns no dollars and no token count for this session (`context_usage.used_tokens` reads 0), so I cannot give a figure.
One Fable session at high effort, no helpers.

## Learned (what makes the next direct level faster; the first four would have saved an hour tonight)
1. **Ask "can it be finished without its idea?" before laying anything**, and put it in the level's test on day one (it is there now: the bots
   with the optional pieces out). A level whose idea is optional is not that level.
2. **Run the sweeping tests before the stills, not after.** A direct level must pass the game's own level check, petal rules, flag rule, Easy
   hearts and preload list. The level's test now runs the first two; the fast list for the rest is `affected-tests-final-head.txt`'s 28 files
   (about 6 minutes). A whole-suite run is the release's, but this short list belongs in every level build.
3. **Read the message queue after every checkpoint message and before every long run.**
4. **Size by seconds from the engine's own constant** (`ROOT_SPEED`), and write the seconds in the test.
5. **Fly every timing question** (`patchFlight.mts`: hang, wait T, go, count tells): five minutes, and it found a patch nobody could cross
   that every bot had passed. Lift it into `tools/direct/`.
6. **Know what the engine paints for a block before designing with it:** a tall thin block is a fading pillar, a `fungus_shelf` a mushroom on a
   stalk. One sheet of stills of every style at three sizes, once per world, would have saved the root-end tries.
7. **Do not edit source while a dev-server shoot runs** (the page reloads and the shoot dies).
8. **The next level should cost its file and its test only** (about 210 + 250 lines): the hook, `lay.ts`, `shoot.mjs`, the flight pattern, the
   drawcheck switch and the old-generator scoping exist. A row kind `lay.ts` lacks is one more short loop in it.
