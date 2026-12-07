# DIRECT-33G: 3-3 "In Its Footsteps", built the direct way (the giant ground sloth)

**EXACT NEXT STEP:** the lead rules on the five reds named under "Affected tests" (A: the route model cannot see the giant; B: the old
rolled 3-3's purge tests) and on the reveal lines that never reach the page's bubble (Rough 1). Do NOT merge before ENG-33D's FINAL (the
sleeping pose and one body across stretches, the lead's ruling 6:38 PM).

**Start 5:49 PM ET 12-06** (GO, from the brief; `TZ=America/New_York date`). **End: see the last line.** Branch `t-direct-33g` off `34c13cfa0`.
CHECKED = I ran it and the counts line is copied from the named log (logs/). REPORTED = read in code, not run.

## What was built
- `src/game/direct/level33.ts` (one file): nine beats as rows, `NORMAL_33` / `EASY_33`, `LINES_33` (Matt's words, verbatim, ruled by the lead
  6:56 PM: five laid; the sixth, after 3 misses, `LINE_33_UNLAID`: no hint fires on a miss count, protoStage.ts:86-125; the engine line's).
- `src/game/direct/registry.ts`: one line. `src/game/directLevel33.test.ts`: the level's test.
- `src/game/stagePlan.ts:97`: 3-3's row `purge` -> `stealth` (the lead's ruling 6:38 PM; the exit was sealed behind "drive off 16 prowlers"),
  Matt's blurb "Something huge is walking in the dark. Follow its footprints." (6:56 PM). `stageSheets.ts`: '3-3': [] (it draws no creature
  sheet). Tests scoped with a comment each: stageSheets.test (3-3's old cats), groundwork.test (4 hand stages with a count, not 5),
  frogLine.test and thread.test ("no stage lays one": 3-3 now must, all others still none). No engine edit. No other level touched.
- The pieces used (file:line on 34c13cfa0): gait.ts:58/69/330/476 (script, stops, checks), gaitPiece.ts:103/195/200-219/271 (shadow,
  respawn on prints, camera), gait.ts:324 knockTo, frogLine.ts:19/158/193, thread.ts:21/105 (+ a fuse, thread.ts:57), eyes.ts:16,
  lay.ts:171-175 + gaitPiece.ts:182 (the wall and its break), gait.ts:95/411/424/427 (the closing), beatScript.ts (beat 1's far shift).

## The level (19,600 px; floor y 770, ledge 590, world 1,000 high; one giant's beat, four stretches)
| Beat | x | What is there |
|---|---|---|
| 1 the circle | 0-1300 | ledge-height chamber; a bodiless walker ('far') shifts once, three threads swing on it |
| 2 watch from the ledge | 1300-2300 | a thin shelf over the gallery; giant A waits with its hind legs 144 px past the lip, sets off as he reaches it (from 2250); its `band` is the floor only, so the shelf is safe; the frog line hops its prints |
| 3 first follow | 2300-3700 | he drops into its trail; `spare` 1 (the first miss a rumble) |
| 4 the frog line | 3700-5000 | a frog 5 and 7 prints behind its newest, the 6th his |
| 5 read it alone | 5000-6600 | the frogs scatter (past 5720); stops 2.4 / 1.4 / 3.4 / 1.2 / 2.0 s (Easy 2.4 / 1.8 / 2.8 / 1.6 / 2.0) |
| 6 breather | 6600-9300 | A stands where its stretch ends; flag 8000, heart 8200 |
| 7 the rhythm breaks | 9300-12900 | giant B, the toy's script: listen, sniff, the LOOK back, Normal's half-step (Easy steady) |
| 8 under its belly | 12900-16300 | giant C walks TOWARD him (the toy's UNDER shape), 15 strides |
| 9 the circle closes | 16300-19600 | giant D: 2 steps, stands; hold 6 s N / 4 s E; sniff 1.6; 4 steps, the 4th the stamp at the wall (18100-18156, 420 tall); out 6; three dark threads light (a fuse: he holds still near it); the eye pair far back over the shrine (19200) |
Flags 1000, 2200, 4300, 6400, 8000, 10100, 12300, 14500, 16700, 18250 (past the wall) (the hand-built rule: under 2,300 apart, last 950 from the
shrine); Easy a heart by each. Petals along the way; the snail find (w3_snail) at 6900; two dark glowworm hollows (beat 1, the breather), World 3's
zones; the water line under the floors. Lines: threads (teach, 2150), warm (Dot, 2450), bigger (Dot, 7900), wall (teach, 16600), sloth / family
(Dot / Pokey, 18300 / 18450, past the wall: only after the stamp).
The giant's numbers are the toy's flown sets (gaitHarness.ts:35/:39, held by a test); beats 7 and 8 walk the toy's own scripts.

## The bar
| # | Item | Result | Log |
|---|---|---|---|
| 1 | castBots 3-3, seeds 1-40, both settings | CHECKED: every tier 40/40, none under 2:00, 0 hits 0 lives (counts below) | logs/castBots-3-3.txt |
| 1 | the giant's own counts, 7 tiers x upright/sideways | CHECKED: misses 0, spared 0, stamps 0, feet on him 0, knocks 0, the wall broken 14/14 | logs/gait-skill.txt |
| 1 | "can it be finished without its idea?" | CHECKED NO: listening skill out (noGaitWait), every tier stamped on every stretch (3-81 a stretch), the wall never broken, the shrine only by the harness's rescue | logs/gait-plant-noGaitWait.txt; test 10 |
| 2 | timing flown with the game's own input, both settings | CHECKED: beats 2-5's five stops (released up to grace-3 frames: never heard; +1: heard; down again in the last `shut`: never heard); the closing's hold (sniffs after the hold; a twitch 1 s early restarts the count; the stamp breaks the wall). The tell, shadow lead, B's and C's stops are the toy's numbers, flown by gaitFlight.test.ts | test 11, 12 |
| 3 | the level's test | CHECKED: 14/14 green (incl. each line said once within 30 px of its x, both settings) | logs/test-directLevel33.txt (and run1) |
| 3 | DIRECT-32's affected list, 3-3's files swapped in (57 files) vs the base | base 444/444; head 442/456 on 2658abd94: 13 new reds, 8 fixed (data) or scoped, 5 waiting on the lead (below); the fixed files re-run green | logs/affected-tests-head.txt, affected-tests-base.txt |
| 3 | tsc | CHECKED clean | |
| 3 | the lock, only 3-3 moved | CHECKED on 5cf682a3d vs base's record (3264 builds): "lock: 101/102 stages unchanged", 3-3 changed (expected); EXIT 1 as designed for a change | logs/lock-check-head.txt, lock-base-record.txt |
| 3 | drawcheck 3-3 alone, both ways | CHECKED PASS (78 s): played 2 of 2; worst shrunkOver2_5x 9.00 (limit 32). Run beside the lock, not alone | logs/drawcheck-3-3.txt |
| 4 | stills of every beat, 390x844 and 844x390, both settings | CHECKED, looked at by me (on 5cf682a3d, lines left on screen) | stills/ (56; Skip tips pressed at the start), stills/no-skip-tips/ (14, Normal upright); how: follow33.mjs.txt |

castBots counts lines (logs/castBots-3-3.txt):
```
kid    normal PASS 40/40; under the floor 0; time median 165 s (min 163.9); hits 0 lives 0 (none)
kid    easy   PASS 40/40; under the floor 0; time median 167.4 s (min 166.3); hits 0 lives 0 (none)
adult  normal PASS 40/40; under the floor 0; time median 164.8 s (min 164.7); hits 0 lives 0 (none)
adult  easy   PASS 40/40; under the floor 0; time median 167.3 s (min 167.2); hits 0 lives 0 (none)
child  normal PASS 40/40; under the floor 0; time median 342.9 s (min 300.4); hits 0 lives 0 (none)
child  easy   PASS 40/40; under the floor 0; time median 232 s (min 210.1); hits 0 lives 0 (none)
middle normal PASS 40/40; under the floor 0; time median 191.3 s (min 182.6); hits 0 lives 0 (none)
middle easy   PASS 40/40; under the floor 0; time median 186.1 s (min 176.2); hits 0 lives 0 (none)
expert normal PASS 40/40; under the floor 0; time median 180.3 s (min 170.2); hits 0 lives 0 (none)
```

## Affected tests waiting on the lead (not touched)
- (A) the route model cannot see the giant: stageQuality.test.ts:39 "3-3@null: typical 99 s" (needs 125), rollGuard.test.ts:42 "?layout=0: 65 s for a
  quick player". The bots take 164-343 s and a rusher is stamped back; padding the level to fool the model would be a rule-around. Engine/tool fault or a scope.
- (B) the OLD rolled 3-3's purge tests: w3Level.test.ts:279, :295 and qaW123.test.ts:218 test the old build through its plan row, now 'stealth'.

## Rough spots, plainly
0. **The reveal lines never reach the page.** The engine says both (the played test: each said once at its x), but in three page runs (Skip
   tips pressed and not; walking, and standing 3.5 s at 18330) the bubble never showed "Pokey... it's a sloth..." or Pokey's reply, while
   mid-level story lines do show (stills/no-skip-tips/3-3-normal-6-breather-upright.jpg). Not traced to its cause (DotGuide.tsx, near the shrine?).
   With Skip tips pressed the story lines (warm, bigger) did not show either: the game's Quiet setting (dotGuideHelp.ts:118).
1. **The giant is the CODE-DRAWN stand-in** (shapes), not painted art.
2. **Upright, its body is off screen in the follow beats (2-5, 7):** he stands behind its hind feet and upright shows about 390 px of world;
   he reads it from the frogs, the threads and the prints (the pieces page says so). Sideways it is whole in frame (stills *-sideways).
3. **Beat 9 is not "nose to nose":** the closing giant faces the wall it breaks, so he holds behind its rump.
4. **Beat 6 "lies down and sleeps": it stands** (no pose yet), and each stretch is a second body: ENG-33D builds both (`sleeps`, `then`).
5. **Child Normal is slow, 335 s median** (traced: it trails the giant, 110 / 89 / 90 s on the three stretches against adult's 75 / 49 / 20;
   no miss, no stuck). The stealth limit (315 s) only sets stars; nothing ends the run.
6. The breather's glowworm hollow reads very dark (stills/no-skip-tips/...-6-breather-upright.jpg): one glow awake near him, the rest wake when he stands.
7. Beat 7's look-back upright: the view eases out but its head is past the right edge; a story aside ("Dot pats her pouch again...", the
   game's own) can cover the top of the screen there.
8. Beat 9's wall stand-in is off the right edge in the hold still; the break is seen as rubble ahead of its head.

## Learned
- Shoot by FOLLOWING, not by pinning: a pinned still shows the giant where it starts, not where a player meets it. The in-page follower
  (moves only while it walks) found two real faults in minutes: the giant out of sight from the ledge and the threads behind the HUD.
- Check the stage's plan row (objective, goal) on minute one: a direct level inherits its config; 3-3's sealed door cost a message.
- Read the clock with `date` for every time you write; I guessed twice and had to correct both.
- The giant's numbers taken whole from the toy made the timing proof small: only the stops I wrote needed flying.
- Run the affected list at the FIRST playable head: it found 13 reds (water line, petals, zones, find, flags, preload) that none of my own tests,
  the bots or the stills showed; a direct level's card should list those game rules up front.
- "Said" in the headless engine is not "seen": check every line's bubble on the page (it caught the reveal).

## Hours and cost
GO 5:49 PM ET (brief). Report written 7:39 PM ET (`date`): 1 h 50 min, inside the 2 h budget; the open items above are the lead's. get_session
returns no cost field for this session (checked 7:39 PM); not known.
