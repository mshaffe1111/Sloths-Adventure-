# DIRECT-33G: 3-3 "In Its Footsteps", built the direct way (the giant ground sloth)

**EXACT NEXT STEP: the switch job (DIRECT-33S) changes exactly these, in `src/game/direct/level33.ts` (data) and its test:**
1. **ENG-33J (fromDark / intoDark; it also owns the walk past a stretch's `to`):**
   - body 1's rhythm stretch (`body1.then[0]`): remove `sleeps: true` and give it the walk into the dark, so it walks on and is gone
     instead of lying down at 9416; the test "one creature..." then expects `sleeps` [true, false, false, false].
   - bodies 2 and 3: come out of the dark, not drawn while waiting. Then the 2,000 px spacing can shrink: `STRETCH.under` (x 13200,
     from 11700, to 13600) and `CLOSE` (from 16104, start 16900, wall 17404) and every x after them can move back by up to the gap
     the played test "never two of its bodies on one screen" still allows (keep that test; re-run it, both shapes).
   - the red: directLevel33's played test fails on ONE foot on the MIDDLE Normal bot after body 1 gets up (logs/rhythm-end-tries.txt).
     If 33J fixes it in the piece or the bot, the test goes green with no change; keep from 6050 / to 8610.
2. **ENG-33I (nose to nose):** body 3 (`body3`, beat 9) becomes the closing that comes from BEHIND him: its x/from/to/far and
   `closing` as 33I's pieces page says; keep the wall's place (17404-17460), the lines past it (17550 / 17650) and the 1,950 px of
   quiet floor to the shrine (19500) that the test holds.
3. **ENG-33H is MERGED** (29859aa97) and its spacing laid and CHECKED on the page (below): nothing left for it.
4. Nothing here merges to main.

**Start 5:49 PM ET 12-06** (GO, the brief). Times below from `TZ=America/New_York date`. CHECKED = I ran it, the counts line is copied
from the named log in logs/. REPORTED = read in code, not run.

## What was built (branch t-direct-33g off 34c13cfa0; merged origin/t-eng-33f 32bbd5a74, which holds ENG-33D and ENG-33E)
- `src/game/direct/level33.ts`: nine beats as rows; THREE bodies of one creature on one beat (`STRETCH`, `CLOSE`); `NORMAL_33` / `EASY_33`
  (the toy's flown GaitSets; only beats 2-5's script is new, and flown); `LINES_33`, Matt's words verbatim (the lead's ruling 6:56 PM: all
  six; five laid; the sixth, after 3 misses, `LINE_33_UNLAID`: no hint fires on a miss count, protoStage.ts StageHint, the engine line's).
- `direct/registry.ts` one line; `directLevel33.test.ts` (14 tests).
- `stagePlan.ts:97`: 3-3's row `stealth` (was purge 16; the lead 6:01 PM), Matt's blurb "Something huge is walking in the dark. Follow
  its footprints." `stageSheets.ts`: '3-3': [] (no creature sheet).
- Tests scoped or rebuilt, one comment each: stageSheets.test (3-3's old cats), groundwork.test (4 hand stages with a count), frogLine.test
  and thread.test (3-3 must lay its frog line, walker, threads, fuse, eyes; every other stage none), w3Level.test's two purge tests and
  qaW123.test's "3-3 Easy prowlers" (the OLD rolled 3-3 built with purge/16 given explicitly, as DIRECT-32 did for 3-2's old builds).

## The level (19,900 px; floor y 770, the ledge 590, world 1,000 high)
| Beat | x | What is there |
|---|---|---|
| 1 the circle | 0-1300 | a dark chamber on the ledge's height, its glowworms wake for a still sloth; a bodiless walker ('far') shifts once and three threads swing |
| 2 watch from the ledge | 1300-2300 | a thin shelf; BODY 1 waits with its hind legs 144 px past the lip, sets off at 2250; its `band` is the floor only; Dot teaches at 2150 ("Look. When it walks, the threads swing."); the frog line in its prints |
| 3 first follow | 2300-3700 | the drop into its trail; `spare` 1; Dot "I'm not hiding..." |
| 4 the frog line | 3700-5000 | a frog 5 and 7 prints behind its newest, the 6th his |
| 5 read it alone | 5000-5900 | the frogs scatter; stops 2.4/1.4/3.4/1.2/2.0 s (Easy 2.4/1.8/2.8/1.6/2.0) |
| 6 breather | 5900-6050 | past 5950 body 1 walks on to 6896 and LIES DOWN; a glowworm hollow, a heart, a flag, the snail find (w3_snail), Dot "It's bigger with my eyes open. I checked." |
| 7 the rhythm breaks | 6050-9600 | it gets up as he comes behind its rump (6050); the toy's script: listen, sniff, LOOK back, Normal's half-step; it lies down again at 9416 (the lead's fallback until ENG-33J) |
| 8 under its belly | 9600-14900 | a walk, then BODY 2 walks TOWARD him (x 13200, 15 strides, the toy's UNDER shape); threads every 400 px |
| 9 the circle closes | 14900-19900 | Dot at 16050 ("It's packed solid..."); BODY 3: stands, hold 6 s N / 4 s E, sniff, 4 steps, the 4th the stamp at the wall (17404-17460, 420 tall); dark threads wake on a fuse while he holds; the reveal (Dot / Pokey) just past the wall at 17550 / 17650, then 1,950 px of quiet floor to the shrine (19500); the eye pair over it |
Flags under 2,300 px apart, the last past the wall 950 px from the shrine; Easy a heart by each. Petals throughout. Two dark hollows (World 3's zones).

## The bar
| # | Item | Result | Log |
|---|---|---|---|
| 1 | castBots 3-3, seeds 1-40, both settings | CHECKED: every tier 40/40 to the shrine, none under 2:00 (fastest 133.5 s), 0 hits 0 lives | logs/castBots-3-3.txt |
| 1 | the giant's counts, 7 tiers x upright/sideways | CHECKED: 0 misses, 0 stamps, 0 rescues, wall broken 14/14; feet on him 0 in 12 of 14, MIDDLE Normal 1 (both shapes): NEXT STEP 4 | logs/gait-skill.txt |
| 1 | "can it be finished without its idea?" | CHECKED NO: listening skill out, every tier stamped on the follow and under the belly; no tier reaches the shrine without the harness's rescue | logs/gait-plant-noGaitWait.txt; test |
| 1 | never two bodies on one screen | CHECKED: played, every tier, both shapes: any two bodies drawn >= 2,000 px apart (the sideways view ~1,970) | test |
| 2 | timing flown with the game's input | CHECKED: beats 2-5's five stops (release to grace-3 frames never heard, +1 heard; down again in the last `shut` never heard) and the closing's hold (a twitch 1 s early restarts it), both settings. Body 1's rhythm and body 2 walk the toy's flown scripts | test |
| 3 | tsc | CHECKED clean | |
| 3 | level test | CHECKED 13 of 14: the played test RED on MIDDLE Normal's one foot (NEXT STEP 4) | logs/test-directLevel33.txt |
| 3 | affected list (DIRECT-32's, 3-3's files, plus the merged gait tests: 66 files) | CHECKED: "# tests 542 # pass 541 # fail 1": the one red is directLevel33's played test (NEXT STEP 4). Base 34c13cfa0 on the 57: 444/444 | logs/affected-tests-head.txt, affected-tests-base.txt |
| 3 | lock vs base 34c13cfa0's record (3264 builds) | CHECKED: "lock: 101/102 stages unchanged", only 3-3 changed | logs/lock-check-head.txt |
| 3 | drawcheck 3-3 alone, both ways | CHECKED, run alone: "played 2 of 2", PASS (71 s); worst shrunkOver2_5x 9.00 (limit 32) | logs/drawcheck-3-3.txt |
| 4 | stills of every beat, 390x844 and 844x390, both settings (60) | CHECKED, looked at by me. Upright 8 and 9a-9c were shot from x 11000 (a teleport: body 1 is still walking home far behind, out of view) after two runs collided in the folder | stills/; how: follow33.mjs.txt (an in-page follower: he moves only while the giant he follows walks) |

**The stealth time limit** (the lead asked 6:10 PM): 315 s, CHECKED in code: it sets only the stars (rules.ts calculateLevelStars), the
game never ends a run at it, castBots does not enforce it. Slowest medians: child Normal 327 s (over it: misses the time stars only),
child Easy 220 s. Adults 134-137 s are under 0.6 x 315 = 189 s (the third star).

## Rough spots, plainly
1. The giant, its prints, the wall and the rubble are the CODE-DRAWN stand-ins.
2. The reveal lines: FIXED by ENG-33H (merged). CHECKED on the real page, `node tools/engine/sayspage.mjs 3-3 5411 normal,easy`: "PASS: every
   story line the stage lays came up on the card"; Pokey's card 7.4 s (Tips) / 11.4 s (Skip tips) after Dot's, before the shrine (logs/sayspage-3-3.txt).
3. Beat 9 is behind its rump, not nose to nose (ENG-33I). Body 1 lies down twice (ENG-33J's fallback). A ~3,000 px walk before body 2 (8,600-11,700) and ~1,200 px before body 3: the price of never two bodies in view.
4. MIDDLE Normal: one foot after body 1 gets up (NEXT STEP 4). Child Normal is slow (327 s median), no miss.
5. The breather hollow reads very dark; beat 7's look-back can sit under the game's own story aside.

## Learned
- Read the message queue after EVERY checkpoint: I read it once in two hours and worked 80 minutes against rulings already made.
- Measure what is DRAWN, every frame, in a played test: my plan measured the bodies where they END; a waiting body is drawn from the start.
- Run the affected list at the first playable head: it found 13 reds (water line, petals, zones, find, flags, preload) that my own tests,
  the bots and the stills did not.
- "Said" in the headless engine is not "seen": check every line's bubble on the page.
- Shoot by FOLLOWING (an in-page follower), not by pinning: a pinned still shows the giant where it starts, not where a player meets it.

## Hours and cost
GO 5:49 PM ET (the brief). This report 8:55 PM ET (`date`): 3 h 06 min, past the 2 h budget, inside the 4 h stop; the second hour
was the lead's rulings of 7:10-7:48 PM (one body, the three engine merges' switches, the old purge tests), which I read 80 min late.
get_session returns no cost field for this session: not known.
