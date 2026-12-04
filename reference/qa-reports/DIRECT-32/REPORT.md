# DIRECT-32: 3-2 "Prowlers Never Look Up", built the direct way

**Start 7:43:00 PM ET 12-03** (`TZ=America/New_York date`). **End: see the last line.** Branch `t-direct-32` off `b99d45439`. One session, one builder.
Every claim below says CHECKED (how) or NOT RUN. All logs are in this folder.

## What was built
- **The level is one file:** `src/game/direct/level32.ts` (199 lines): 12 beats as plain rows, the two number sets `NORMAL_32` / `EASY_32`.
- **The hook, written once:** `src/game/direct/registry.ts` (one line a level) asked first by `stageGenerator.ts generateStageOn` (the one loader the
  game, RealPlay, castBots and the stills all build through); `src/game/direct/lay.ts` turns rows into the engine's records (no roll, no finishing
  pass); `easyMode.ts` returns a `direct` stage untouched. Engine code changed: 9 lines (`stageGenerator.ts` 7, `easyMode.ts` 2). The roller is not
  imported and not changed.
- **The mechanics were all in the engine proper** (no stop): root `types.ts:506-524`, `engine.ts:5731`, `rope.ts:11,13`; prowler
  `predators/world3.ts:21-31`, `core.ts:265-278`, `castPlay.ts:201-205`, `engine.ts:4893`; dark and patches `zones.ts:54,80-83,160-190`,
  `engine.ts:8288`; fern cover `watcher.ts:14`, `stillness.ts`; soft water `engine.ts:3064`. CHECKED (read, and dumped a built toy stage).

## The bar
| # | Item | Result | How CHECKED, log |
|---|---|---|---|
| 1 | 12 beats in order, flown numbers (190/170, r 90/60, ocelots per the table), first prowler walks away, teach 800+ px (1,040 / 940 / 1,660 px), nothing new that hurts between, flags before 5 and 9, heart after 9, no stranding | **14/14 pass** | `npx tsx --test src/game/directLevel32.test.ts`; `test-directLevel32.txt`. 9 read the file's data; 5 PLAY the real engine: Dot says each of the four lines once at its place; the first root caught by a touch flick on both settings (and by the Pad's shortest tap on Easy), crept at 85 px/s, let go; the stream is a splash and back, no life or heart; each hollow is one jump out; the whole creep over the first prowler is never noticed; in the first lit patch its tell starts |
| 1 | at least 2 minutes for a quick player | fastest run **157.6 s** (adult, Easy); expert Normal 185.6 s | `castBots-3-2.txt` |
| 2 | Bots to the exit, both settings | **9 of 9 PASS, 0 under the 120 s floor, 0 lives, 0 rescues, dark rims unlit 0.** kid N 166.9 s (2 hits) / E 157.7 (0); adult N 166.6 (0) / E 157.6 (0); child N 281.8 (2) / E 201.7 (1); middle N 185.4 (1) / E 178.7 (0); expert N 185.6 (0). All hits `foe:ocelot` | `npx tsx tools/inspect/castBots.ts --stage 3-2 --seeds 1` on the final level; rows in `castBots-3-2-rows.jsonl`. One layout, so one seed. No bot needed a level change and no spot had to be flown by hand instead. The rows' "stuck: on a vine with no way on" notes (x 14.5k, 17.7k, 18.3k) are the bots' waits in the dark at a lit patch's edge; every run went on |
| 3 | Stills of every beat, 390x844 and 844x390 at 2x | **42 stills** (`stills/`: Normal 15 spots x 2 ways, Easy 6 x 2). I looked at 18 of the final 42 myself (every beat 1-11 at least once, both ways among them, one Easy), and at earlier takes of beats 0, 4 and 5 | `node tools/direct/shoot.mjs` (new, 104 lines; any direct level), logs `stills/shoot-*.txt`. From the real game on the DEV SERVER (the page's `__play`/`__engine` handles exist only there; the production build has none), Pokey pinned at each spot, the game running |
| 4 | `tsc --noEmit` | clean | ran after the last code change |
| 4 | vite build (`BASE_PATH=/Sloths-Adventure-/`) | EXIT 0; chunkcheck PASS | `vite-build-tail.txt` |
| 4 | drawcheck, 3-2 alone | **PASS** both ways (worst: drawImageScreens 6.29 of 7.5 sideways; gradients 0) | `DRAWCHECK_SCENARIOS=3-2 node tools/perf/drawcheck.mjs` (a new env switch, 2 lines; the gate's own list is unchanged and does not hold 3-2: adding it is the lead's call); `drawcheck-3-2.txt` |
| 4 | also run because the loader changed | paintcheck `--stages 3-2` PASS; generalitycheck PASS; knowncheck PASS; artcheck PASS | `paintcheck-3-2.txt` |
| 5 | Nothing of another game | CHECKED by reading: the level names only roots, ocelots, glowworms, ferns, a note | |

**The whole suite on my head against the base's own red list:** SUITE_LINE

**Not run:** roadmapcheck and timecheck (both refuse a shallow clone, not my change); clipcheck, kbdcheck, seedlist, tierBots (menus, the keyboard, 1-1:
nothing here touches them). buildcheck (1-1's build time): BUILDCHECK_LINE

## Rough spots, plainly
1. **The root's ends stop in mid-air.** The engine's `'root'` look draws no anchor in the rock (`ropeArt.ts:165`); the design asked for ends set in
   stone. Art lane. Visible in `stills/3-2-normal-b01-teach-sideways.jpg` and `b03-stream-sideways.jpg`.
2. **A lit patch can cost Easy a heart; the design said it never would.** FLOWN (`litPatchFlight.mts`, 12 forced crossings each, the prowler set
   beside the patch): Normal creeping on 7 hearts / stopping 11; **Easy creeping on 5 hearts, stopping in the light 0** (Easy's stillness comes in
   before its tell ends, so the prowler calls off). The design's "Easy always creeps out of the ring" was flown at 120 px/s; the engine's root is 85.
   Easy is still never harder than Normal, and Dot's own line ("Hold still, they lose you!") is the answer that works. Whether Easy needs more is an
   engine-line number (the tell, or the root's speed), not a level number: I changed nothing for it.
3. **Not built from the design:** the den's patches do not flicker (fixed patches: a flicker changes the timing question and wants its own flight);
   the "two eyes far off" at the arrival (the engine has no such prop).
4. **The glow pools are my addition.** In the plain dark the prowler under the root could not be seen upright or sideways, so no beat's question could
   be read. Each prowler's floor now has small pools of glow (r 80 at floor level, every 250 px): it shows as it walks through them. They cannot
   light a sloth on the root (his middle is 100+ px from a pool on Easy's lowest root; `zones.ts LIT_MID`). The stream got two plain glows on its
   water for the same reason. Level data only. The lead's to keep or cut.
5. **Upright, the bottom 40% of the screen is black in the dark beats** (the camera sits him high; the engine's). Sideways, Dot's card sits low in
   the middle of the screen; in the stills it covers ground below the floor, nothing he needs.
6. **Two old test files played the OLD hand-built 3-2's puzzle room through the loader** (`puzzleGateWall.test.ts` 1 case, `w3Puzzles.test.ts` 3
   cases) and went red when the registry took 3-2 (green on the base: `test-old-*-BASE.txt`). Each now takes 3-2 out of the registry for its own
   process and plays the old build as before (4/4 and 11/11: `test-old-*.txt`). Not loosened; they go when the old build goes.
7. **The stills are from the dev server**, not the production bundle (see bar item 3).

## To delete later (new replaces old; none of it is read by the direct 3-2)
- The hand build: `protoStage.ts` `HAND_STAGES['3-2']`, the `'3-2'` member of `StagePlan`, `W3_PUZZLES`' `'3-2'`, the two `plan === '3-2'` blocks
  (about :2302 and :4443) and the glowing-mushroom room (:2153); `w3Sections.ts`' two `'3-2'` rows; the 3-2 cases in `w3Puzzles.test.ts`,
  `puzzleGateWall.test.ts`, `w3Stages.test.ts`, `dotTips.test.ts`, `easeIn.test.ts`, `footing.test.ts`, `stageBackdrops.test.ts`, `artDress.test.ts`,
  `w4Normal.test.ts`.
- The rolled 3-2: in `gen2/worlds/w3.ts` `STAGE_32`, `ARC_32`, `DEAL_32`, `BRIEF_32`, `say32`, `w3Arrive32`, `w3Ledge32`, `climb32`, `rootLit32`,
  `W3_STILL32`, `climbFern32`, `kitLib32`; its row in `gen2/worlds/stageTable.ts` and `listed.ts` (`'w3-32'`); `w3Row32.test.ts`, `w3Teach32.test.ts`
  (red on the base), `w3Fern32.test.ts`. The three teach lines and the note line in `W3_TIPS` stay until the words have one home
  (`level32.ts LINES_32` holds the same text; the test holds the two equal).

## Hours and cost
**HOURS_LINE**
| Cause | Minutes (by the clock, rounded) |
|---|---|
| Finding the mechanics (read, dump a built stage) | 4 |
| The hook (registry, loader, Easy pass, its test) | 4 |
| Laying the level (`lay.ts`, `level32.ts`, the step glows, pools, water glow) | 8 |
| Bots (two full casts, background) | 2 of mine; 8 of machine |
| Pictures (the tool, four shoots, looking) | 9 |
| Checks (the test file, played tests, flight, build, drawcheck, paintcheck, the two old tests, the suite) | SUITE_MIN |
**Cost:** `get_session` returns no dollars and no token count for this session (`context_usage.used_tokens` reads 0), so I cannot give a figure.
It was one Fable session at high effort, no helpers.

## Learned (what makes the next direct level faster)
1. **Dump one built stage first.** Ten lines that print a rolled stage's ropes, zones, enemies and `proto` told me every record's shape in two
   minutes; reading the roller would have taken an hour. `lay.ts` now holds those shapes, so the next level skips this.
2. **The first bot run is the level's first reader.** It found the unlit step-downs in one run, before any still.
3. **Shoot early, in the dark beats first.** The one real design gap (the prowler invisible in the dark) showed in the first still and could never
   have shown in a test.
4. **Fly the design's promises on the real engine before trusting them.** The design's creep speed (120) was not the engine's (85); the patch's
   cost on Easy differs from the page. A world's READY step should end with the design page's numbers re-flown and corrected.
5. **Old tests that go through the loader:** before a level moves to the registry, `grep -ln "'<id>'" src/game/*.test.ts` and run those files.
   Two of eleven went red here.
6. **Next level's cost should be the level file and its test only** (about 200 + 150 lines): the hook, `lay.ts`, `shoot.mjs` and the drawcheck
   switch exist. A row kind `lay.ts` lacks (a moving piece, a zone on a clock) is one more short `for` loop in it.

END_LINE
