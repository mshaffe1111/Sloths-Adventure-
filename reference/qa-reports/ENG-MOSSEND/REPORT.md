# ENG-MOSSEND: a moss run that ends on a slope strands him

Lane ENG-MOSSEND, branch t-eng-mossend, base 99e3ca85d (origin/t-eng-47b). Brief: `reference/handoffs/briefs-1219/eng-mossend.txt` on the
lead's branch. Every time below is Eastern, from `TZ=America/New_York date`.

## The cause (checkpoint 1, 12-19 2:50 PM)
`src/game/mossSlide.ts` `at()` (base lines 149-153) read the slide's table as rows every MOSS.ds (2 px), the LAST row too. A run's length
is almost never a whole number of rows, so the last row is shorter, and `mossAt(m, m.len)` came out SHORT of the run's end: (1399.57,
839.87) for an end at (1400, 840). On a level end the height is the same, so nothing showed. On a slope his feet were 0.13 px ABOVE the
floor. mossStep's ground hand-off (base :237) put him there. The engine's floor test (engine.ts :3321, feet >= the floor's top) missed
him. Then mossLand, walking (engine.ts :3341, mossSlide.ts :265: walking into a slope from its ground end), caught him straight back at
s = len - 0.01, every frame, for ever. Each re-catch kept only v cos a of his speed, so v decayed to about 58 (DIRECT-47 saw 63).

## What changed (file:line at the head)
- `src/game/mossSlide.ts:146-147`: the table's first and last rows are the run's own end points, exactly.
- `src/game/mossSlide.ts:153-164`: `rowS` (a row's real distance along the run); `at()` reads the short last row as it is; `lerp` at
  f = 1 is the next row exactly. `:182` `mossS` uses the same rows, so x by distance and distance by x agree to the end.
- `src/game/engine.ts:8915-8917`: the frame he leaves the moss, thrown OR handed to a ground end's floor, the moss does not catch him back
  (`mossThrown`, which was set only for a throw). Needed because the builder's check (lay.ts:922) lets a ground end's floor lie up to 1 px
  off the end's height. Handed off over a floor 0.5 px lower, he froze the same way.
- `src/game/mossEnd.test.ts` (new, 10 tests). The lead's run, moved to the origin. Both settings, in the real engine (RealPlay), nothing
  pressed and Right held. Each case checks that he leaves the run at its end, is standing on the floor within 3 frames, is never caught
  back, and is handed off at the slide's own v cos a and carried on as on any ground.
- mossFaults already refuses a ground end with no floor at its height (mossSlide.ts:317, the floor found by lay.ts:922). Nothing added.
- His speed at the hand-off stays v cos a (unchanged: a level end is a = 0, v carried whole).

## Other ways a ground end could freeze him (one line each)
- **A ground end reached on a slope** (DIRECT-47's case): FIXED. Red on the base, green at the head.
- **Reached at a crawl, down a slope** (put 3 px from the end at 20 px/s): FIXED. It was the same freeze on the base. Now he stops on
  the floor's very end, as at a level end, and Right held walks him on.
- **Reached at a crawl, up a slope** (just making it over the top at about 25 px/s): proven fine on the base and at the head; it is
  red under plant 1 only.
- **Reached going LEFT / the run's FIRST end**: proven fine on the base. Row 0 was always exact, so the short last row never touched it.
  Kept as a test, both settings.
- **A floor a hair under the end** (0.5 px, which the builder's check allows), at either end: FIXED by the engine change. Red on the
  base and under plant 2.

## The proof table (logs in `logs/` beside this file)
| Bar item | Counts line | Log |
|---|---|---|
| mossEnd.test.ts RED on the base (99e3ca85d + the test file) | `# tests 10 # pass 2 # fail 8` (still on the moss after 8 s at (1399.6, 839.9) v 58.2) | logs/mossEnd-base.txt |
| GREEN at the head | `# tests 10 # pass 10 # fail 0` | logs/mossEnd-head.txt |
| Plant 1: the table fix out (base mossSlide.ts, engine change kept) | `# tests 10 # pass 6 # fail 4` (the pure table, the pure hand-off, the crawl up both settings: stops at x 1399.6) | logs/mossEnd-p1.txt |
| Plant 2: the engine change out (base engine.ts, table fix kept) | `# tests 10 # pass 8 # fail 2` (a floor 0.5 px under the end, both settings: frozen at (1400.0, 840.0)) | logs/mossEnd-p2.txt |
| mossSlide.test.ts at the head, its own process | `# tests 24 # pass 24 # fail 0` | logs/t-mossSlide.txt |
| mossCam | `# tests 4 # pass 4 # fail 0` | logs/t-mossCam.txt |
| mossEdge | `# tests 6 # pass 6 # fail 0` | logs/t-mossEdge.txt |
| mossPipe | `# tests 4 # pass 4 # fail 0` | logs/t-mossPipe.txt |
| mossRoads | `# tests 7 # pass 7 # fail 0` | logs/t-mossRoads.txt |
| mossRocks | `# tests 7 # pass 7 # fail 0` | logs/t-mossRocks.txt |
| mossSpray | `# tests 4 # pass 4 # fail 0` | logs/t-mossSpray.txt |
| slideBots.test.ts (realReach on every 4-7 toy, both settings) | `# tests 11 # pass 11 # fail 0` | logs/t-slideBots.txt |
| mossArt | `# tests 7 # pass 7 # fail 0` | logs/t-mossArt.txt |
| slideBots seeds 1-12, both settings, BASE | `slideBots seeds 1-12: 540/540 PASS, valley set-backs 0` | logs/slideBots-base.txt |
| slideBots seeds 1-12, both settings, HEAD | `slideBots seeds 1-12: 540/540 PASS, valley set-backs 0` | logs/slideBots-head.txt |
| Lock, 16 layouts: base recorded, head checked | `lock: wrote 3264 builds of 102 stages` (base) / `lock: 102/102 stages unchanged` (head; it also lists "gen2 gained verdicts and drops (not hashed)" for 41 stages, a note, not hashed) | logs/lock-base.txt, logs/lock-head.txt |
| tsc | `npx tsc --noEmit -p .` exit 0 | inline |
| Generality | `generality check: 103 engine files (310 exempt under the engine folders), 26 literals, 26 known` PASS | inline |

Nothing draws differently, so there are no pictures: only his position in the last 2 px of a run, and the frame he leaves it, changed.

## Job 2: flowerReach knows the moss (the lead's ask, 12-19 3:11 PM; its own commit 98ee90018)
DIRECT-47's 4-7 petals laid along the moss slopes failed flowerReach.test, though validateStage passed them. flowerReach (badPickups,
reachable) judged a pickup by platforms, vines, ropes, water and glide only.
- `src/game/mossSlide.ts:74-81`: `MOSS_PICK` { over 130, under 5 } and `mossPickup(m, x, y)`. This is the level check's rule, moved out
  of levelCheck.ts with the same numbers and formula. `src/game/levelCheck.ts:1274` reads it, and its private MOSS_PICK_OVER is gone.
- `src/game/flowerReach.ts:34` `ReachWorld.moss` (the stage's runs). `:39` the runs laid out once a list. `:48` `runOnRoute`: with
  `onRoute`, a run counts only if a floor on the route meets its span at or over the moss (a ground end's floor, or a ledge he walks or
  jumps off onto it); without it every run counts, as every platform does. `:98` in `reachable`: a pickup over a counted run, inside
  MOSS_PICK, is his. The slide carries him under it, and the moss is under him after.
- Callers given the stage's moss: flowerReach.test's every-stage test (`:80`), `petalPass.ts:107`, `mixer/post.ts:57`. Stages with no
  moss see no change (the lock).
- `src/game/flowerReach.test.ts:48` (new), on 4-95's run. A petal 40 px over the rest pool counts, and without the moss nothing reaches
  it. A petal 60 px over the first slope counts. 300 px over, MOSS_PICK.over + 2 over, and 40 px under do not count. With a route, the
  run counts when the top floor is on the route, not when only the far landing is.
- Not checked here: DIRECT-47's own petals. 4-7 is not on my base; its head's flowerReach.test is the proof when it takes this.

| Bar item | Counts line | Log |
|---|---|---|
| flowerReach.test RED on the base (9c87bc678 + the new test + the MOSS_PICK export only) | `# tests 5 # pass 4 # fail 1` ("a petal on the run counts") | logs2/flowerReach-base2.txt (logs2/flowerReach-base.txt: without the export it cannot load, `does not provide an export named 'MOSS_PICK'`) |
| GREEN at the head 98ee90018 | `# tests 5 # pass 5 # fail 0` | logs2/t-flowerReach.txt |
| Plant: the moss line in reachable() taken out | `# tests 5 # pass 4 # fail 1` ("a petal on the run counts") | logs2/flowerReach-p1.txt |
| Every moss file again at 98ee90018, each its own process | mossEnd 10/10, mossSlide 24/24, mossCam 4/4, mossEdge 6/6, mossPipe 4/4, mossRoads 7/7, mossRocks 7/7, mossSpray 4/4, slideBots.test 11/11, mossArt 7/7 | logs2/t-*.txt |
| The importers of flowerReach and petalPass | stage19 3/3; directLevel33 16/16, 35 8/8, 36 13/13, 37 12/12, 38 12/12, 39 10/10, 41 11/11, 42 18/18, 44 12/12 | logs2/t-*.txt |
| … inherited (same count and the same failure on 99e3ca85d, run alone) | directLevel32 `# tests 22 # pass 21 # fail 1` ("no World 4 climb is left on the old builder to sample"); petals `# tests 3 # pass 2 # fail 1` (the 2-screen spread list, identical) | logs2/t-directLevel32.txt, logs2/base-directLevel32.txt, logs2/t-petals.txt, logs2/base-petals.txt |
| Lock at 98ee90018 against the base record | `lock: 102/102 stages unchanged` (and the same "gen2 gained verdicts and drops (not hashed)" note) | logs2/lock-head.txt |
| tsc, generality | exit 0; `26 literals, 26 known` PASS | inline |
| Not run | the other ~100 test files that import levelCheck.ts. Its change is the same rule moved (130 over, 5 under, the same surface height), and the lock builds every stage through it | |

## Job 3: realReach on the moss (the lead's ask, 12-19 3:19 PM; commits 9847ab61f, 78237206a, 367f2437a)
DIRECT-47 found two gaps on its 4-7: (a) a leaf gap the engine crosses read as unreachable; (b) a thin high-road shelf read as a trap.
CHECKED on its 4-7 (t-direct-47 d8da67aa9 merged with my 7bde1b1fa in a scratch worktree). The causes were not the ones guessed:
- **(a)** viaMoss did offer the leaf move. In the air after the throw, `run()`'s steer capped him at run speed (285 px/s) and pressed
  the way back against a ~500 px/s throw. The engine keeps a moss throw's speed unless pressed against (measured: holding the way and
  pressing nothing carry him the same). He landed 90 px short of 4-7's 680 px gap. Fix `realReach.ts:495-496`: flung off the moss,
  nothing is pressed while he is short of the floor he is going to; past its edge, or for a pickup, his own speed is the cap, so he
  brakes only where he would overshoot. Also `:126`, `:460`, `:479`, `:817`: a gliding moss move takes its lip either way, 'press'
  (Jump pressed on the frame the slide throws him: the ride bot's press, mossJump off the lip's face) or 'thrown' (the frame after, as
  before).
- **(b)** Not a model gap: the engine and realReach's own moves step off the shelf onto the moss and ride on to p9. The cause is
  `stretchAt`. Walked out from p9, the floor's stretch ran onto the rest pool's level moss before the run's ground end (standingOn -1
  was allowed), so a move aimed into that stretch stopped him on the moss, short of the floor. Fix `realReach.ts:268`: a stretch ends
  where the moss takes him.
- **(c)** Found on the way, on 4-7: once the search reached the shrine, the last lip's played ending (edgeExitPiece) stayed latched and
  carried him into the sail on every later move. Every pickup tried after that read as missed: 3 a setting, once (a) and (b) let the
  search reach the shrine sooner. Fix `realReach.ts:368-375`: `placeAt` ends a piece's played ending (skipPieces, exitOn off), beside
  its existing unlatch of exitTotemReached.
- Tried and taken back out: a lip-frame flight in mossReach.ts mossOutcomes (its plant stayed green, so no test needed it; the level
  check is unchanged), the hold-the-way-until-over-the-aim steer (it overshot near targets), the proportional cap alone (it braked
  over the gap), and the slide's moves put first for a pickup over a run (a wrong guess, no test).
- `src/game/realReachMoss.test.ts` (new, 10 tests, both settings, on 4-95's fixture config with toy rows). (a) A leaf gap the engine
  crosses (880 / 650; the engine: press yes, thrown yes, no leaf no) is crossed by the search. realReach's own lip-press move crosses
  it. A gap past every way (1000 / 750): the engine falls short, and the search refuses it. Engine maxima, measured (20 px steps, the
  landing's ledge help counted): press 940 / 720, thrown 900 / 680. (b) A shelf over a run: the floor's stretch is the floor, and a
  move from the shelf reaches it. (c) 4-43's edge toy: after the search reached the shrine, a move placed at the top starts there.

| Bar item | Counts line | Log |
|---|---|---|
| realReachMoss RED on the base (7bde1b1fa + the test) | `# tests 10 # pass 2 # fail 8` | logs4/rrm-base.txt |
| GREEN at the head 367f2437a | `# tests 10 # pass 10 # fail 0` | logs5/t-realReachMoss.txt |
| Plant: the steer fix out | `# tests 10 # pass 6 # fail 4` (the gap search and the lip move, both settings) | logs5/rrm-plant-steer.txt |
| Plant: the lip-frame press out | `# tests 10 # pass 8 # fail 2` (realReach's own lip move, both settings) | logs5/rrm-plant-press.txt |
| Plant: the stretch fix out | `# tests 10 # pass 8 # fail 2` (the shelf, both settings: the floor's stretch starts at 1616, on the moss) | logs5/rrm-plant-stretch.txt |
| Plant: the played ending left latched | `# tests 10 # pass 8 # fail 2` (the edge toy, both settings: put at the top, he is at (2640, 1031), in the sail) | logs5/rrm-plant-latch.txt |
| realReach's importers at 367f2437a | realReachMoss 10/10, slideBots.test 11/11, mossSlide 24/24, mossRoads 7/7, mossSpray 4/4, stage11 5/5, w5RealReach 5/5, edgeFooting 5/5, rollGuard 36/36; w4RealReach 7/8 (inherited, below) | logs5/t-*.txt |
| … inherited (the same on 99e3ca85d, alone) | w4RealReach `# tests 8 # pass 7 # fail 1` (4-5 "everything picked up, the shrine reached") | logs3/base-w4RealReach.txt |
| The other moss files at 78237206a (realReach not in their import graph past realReachMoss / slideBots.test / mossSlide / mossRoads / mossSpray, re-run above) | mossEnd 10/10, mossCam 4/4, mossEdge 6/6, mossPipe 4/4, mossRocks 7/7, mossArt 7/7, flowerReach 5/5 | logs4/t-*.txt |
| slideBots seeds 1-12, both settings (at 78237206a; slideBots.ts does not import realReach, and 367f2437a changes only realReach.ts) | `slideBots seeds 1-12: 540/540 PASS, valley set-backs 0` | logs4/slideBots-head.txt |
| Lock (at 78237206a; no non-test source imports realReach) | `lock: 102/102 stages unchanged` | logs4/lock-head.txt |
| DIRECT-47's 4-7, reach47.ts: BEFORE (d8da67aa9 + 7bde1b1fa) | Normal `realReach exit false missed 36`, traps p1.0 p2.1 p3.2 p4.3 p5.4 v1, 18 level-check platforms never reached; Easy `exit true missed 0`, traps p8.7 p10.9 | logs4/reach47-before.txt |
| … AFTER (367f2437a's realReach) | `normal realReach exit true missed 0 [] traps none dieOnly 0 [] level-check platforms the engine never reaches []`, and the same for easy | logs4/reach47-try2.txt |
| tsc, generality | exit 0; `26 literals, 26 known` PASS | inline |

### The lead's addition (3:43 PM): (c) reaches every stage with a last lip (edgeExit): 3-8, 3-9 and 4-4
realReach run on each, both settings, the way DIRECT-47's reach47.ts runs it (`logs6/reachN.ts.txt`: validateStage's reachable ids
claimed, traps on). Base 7bde1b1fa against head 367f2437a: **the six lines are byte-identical** (`diff` empty; logs6/reachN-base.txt,
logs6/reachN-head.txt). No line changed, so there is none to name.
| Stage, setting | exit / missed / traps / dieOnly (base = head) |
|---|---|
| 3-8 normal | exit false, missed 35, traps ["p1.0"], dieOnly [] |
| 3-8 easy | exit false, missed 43, traps ["p1.0","p902344.1"], dieOnly [] |
| 3-9 normal | exit false, missed 27, traps ["p1.0","r1"], dieOnly [] |
| 3-9 easy | exit false, missed 31, traps ["p1.0","r1","p1.1","p4.2","p5.3","p6.4","p7.5","p8.6","p2.7"], dieOnly [] |
| 4-4 normal | exit true, missed 0, traps [], dieOnly [] |
| 4-4 easy | exit true, missed 0, traps [], dieOnly [] |
directLevel38 `# tests 12 # pass 12 # fail 0`, directLevel39 `# tests 10 # pass 10 # fail 0`, directLevel44 `# tests 12 # pass 12 # fail 0`
at 367f2437a (logs6/t-*.txt).

## Found, not mine
- realReach run as above (reach47.ts's way) on 3-8 and 3-9 reads the exit as never reached, on the base too (the table above): 3-8 is
  trapped at its start (p1.0), with 40 level-check platforms it never reaches; 3-9 at p1.0 and its rope r1. Their own directLevel tests
  pass and do not run realReach. Not looked into: likely a move realReach does not make on those stages (World 3's ropes and trunks),
  not the moss.
- None in the code. In my own commits: commit c0e956396's `Claude-Session` trailer names the lead's session, not mine
  (session_01FhBbYL6UAMWNHvkTUtQNwv). It was pushed, so it stays. Later commits carry mine.

## Learned
- A table sampled at a fixed spacing has a short LAST row. Read it as a full row and the end point comes out short. Test `at(len)` equals
  the last point exactly.
- When one rule hands him off and another catches him, guard the hand-off frame. Do not trust a float to land exactly on the floor's top.
- Before fixing a search's "unreachable", run its own moves on the real level and print where each one ends. On 4-7 all three causes
  showed in the first trace (a braked throw, an aim on the moss, every move ending in the shrine's sail), and none was the guessed one.
- A plant that stays green means the change is not needed. Take it out (the mossReach.ts flight here).

## Hours and cost
Started 12-19 2:46 PM ET; checkpoint 1 at 12-19 2:50 PM; fix green and pushed (c0e956396) before 12-19 2:56 PM; bar done at 12-19 3:14 PM (the lock's two runs, about 14 min each, were most of it). Job 3 (realReach) started 12-19 3:26 PM, its bar done at 12-19 3:52 PM. Job 2 (flowerReach) started 12-19 3:14 PM, done at 12-19 3:26 PM. Cost: get_session gives no dollar figure for this session; REPORTED, not checked.
