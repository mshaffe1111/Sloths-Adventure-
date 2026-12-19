# DIRECT-48 REPORT: 4-8 "Her Cliff, Floor by Floor", laid as data

## WHERE IT STANDS (end of 12-17; the lead's 10:12 PM: Matt closing up, no fixes tonight)
Branch t-direct-48 at 76da216d5 + report-only commits: my 4-8 on the merged engine (ENG-48H 3ee31a583 over 48E 8fa56b976 / 48F
8ac91bc22, ENG-48D 61ac4e3a6, ENG-48G c29299910, merged by hash, the lead's GO 9:18 PM).

| Check on 76da216d5 | Result | Log |
|---|---|---|
| castBots 4-8 seeds 1-40 both settings | 360/360 shrine, 358 PASS, 0 under 2:00 (min 145.9), 0 strands, 1 life lost (child N); 2 rescues, both named (below) | logs/cast-76da216d5-s1-40.txt |
| hide-OFF plant, kid N seeds 1-3 | FAILS all three: 8-9 rescues, 291-309 s (vs 166.9 s with hide): the horn is a wall | logs/skills48-hide-76da216d5.txt |
| page plays, both shapes (adult N upright, kid E sideways; fresh, lessons-off) | 4/4 shrine, 0 rescues, 0 lives, 0 page/console errors, 160-196 s; lines BAR PASS 2/4 (the kid's two: the HELD lines) | trace/logs-76da216d5/ |
| lock, 16 layouts, vs the three engine heads merged alone (8afa381a1) | 101/102 unchanged; moved: 4-8 only | logs/lock-76da216d5.txt |
| w4RealReach 4-8 (back in STAGES) | ok, pass 1 fail 0 | (commit 76da216d5) |
| directLevel48.test (with "the goal" + plants) | 8/8 | |
| stageSheets (W4_FALL_STAGES keeps 4-8: its veils are w4 falls) | pass 9 fail 0 | |
| tsc | 0 | |
| WHOLE UNIT SUITE (the CLAUDE.md command, 101 min) | `# tests 5738 # pass 5737 # fail 0`, 1 TODO (R-165.312, the flag placer, not 4-8). All the earlier named reds green: fonts, rollGuard, stageQuality (ENG-48D), w4Runtime, levels, petals, stageStart, stageSheets | logs/suite-merged-76da216d5.txt |

HELD and CARRIED, each with its owner:
- HELD, engine (after ENG-QUEUE3/4), blocks release: Dot's queue puts a kit or lesson line ahead of a level's line: the collar teach
  (say.4-8.collar, laid 2850; kid E sideways shown x3943 fresh, x5228 lessons-off) and the spire story line (say.4-8.spire, laid 18200;
  lesson.shrine takes the slot at x18140, frame 4941). The end card carries the spire words on 8/8 page plays.
- CARRIED (bots; the lead 12-17 5:12 PM and 9:32 PM): kid E seed 20 and child N seed 26 rescues, the hide-dash family. Child N s26: a real
  child walking from the horn's turn makes the 330 px walk with 0.29 s spare at 70 px/s; the bot set off late.
- ENGINE-LINE TOOL: castBots' `--input touch` never sets taps (tools/inspect/touch48.ts is 4-8's touch record).
- ENG-48G (landed, c29299910): the upright nest cut, the mist band's straight end, the spire's flat foot sideways. NOT re-checked in
  stills by me tonight (the lead: start nothing new); the next check of 4-8 looks at them.
- Known debt, not mine: tools/validate/validate.test.ts, 4 reds on main's line (not in CI; ciTests.known.json).
- The kit's words on 4-8 (ENG-48C): the veil tip "...while she goes by"; the "Gusts blow on a beat. Watch the leaves." card.
- 4-8 merges to no release until the HELD lines are green (ENG-48D's estimator rows are green on the merge).

Cost: $38.15 (get_session, 10:28 PM, before the final suite ends).

Started 3:57 PM ET (Thu 12/17). Plan sent 4:02 PM, GO 4:05 PM. Base 24cd71195 (t-eng-48a), ENG-48B f5787fc93 merged at 9b47407f3.
Branch t-direct-48. Every row below was CHECKED by me (DIRECT-48), each with its log, unless it says REPORTED.

## The level (src/game/direct/level48.ts)
Five floors climbing left to right (the lead's ruling 1, 4:05 PM), each ending in a stair RISE 280 with its notch I-V. Each floor meets its
gatekeeper twice, taught then turned over that floor's own reprise (the lead's ruling, 12-17 4:55 PM: one KIND of gatekeeper a floor). The taught
one guards an OUTCROP mid-floor (up RISE, 300 across, down again to the same floor), so the five numbered stairs stay the stairs.

| Floor | y | Beats |
|---|---|---|
| I | 2000 | Dot's rocks teach at 560; four rocks on two rhythms (4 s / 6 s) with two overhangs (4-1's lip, the cliff face behind the first); the collar teach at 2850; lookout 1 (taught) at the outcrop's climb 3300; lookout 2 (turned) at stair I with a rock between its tree and its stair |
| II | 1720 | the wind WITH him over two rocks (its push carries him into their columns: he goes in its quiet spells); guard 1 (taught) at the outcrop, whose way up is a BUD (4-3's patience piece) in that guard's own lane; guard 2 (turned) at stair II with a rock 50 short of the climb |
| III | 1440 | a headwind (dir -1); the taught winch-gate; an outcrop whose way up is a bud; two winch-gates in a row on one clock, the second 3 s behind |
| REST | 1160 | flag, heart, the panel 'cliff.rest' (plate w4-day), the find (w4_book in a fern) |
| IV | 1160 | the pair (guard + lookout, 4-63's spacing) taught at the outcrop; the pair turned at stair IV with a rock between the guard and the tree. Easy: the lookouts alone |
| V | 880 | the horn lookout's stretch: six veils, three walks of 330 (taught), then three of 480 (turned) |
| TOP | 600 | the horn lookout fumbles as he climbs stair V; Dot's ending line; the exit; the lip at 18520, the mist in the gap |

**The spire view (the lead's ruling 5; ENG-48C's view piece, accepted at 5da01ddcd):** one `views` row on the TOP beat,
`w4-48#spire-far` at x 19070 (the lip 18520 + 550), y 1140, scale 0.62; the mist band now starts at the lip (Y.mist 680). The lead's ruling
6:08 PM: keep the band at the lip and the spire at lip+550; no Beat.face try; no layout change. Placements tried: stills-view/ (four, both
shapes); the band under a painted lip was tried and looked worse (reverted). Merged onto t-direct-48 at 56b70d4fb; directLevel48 and
viewRow tests pass, tsc 0.

## Tests that pinned the old 4-8 (each re-found or re-counted)
- storyNoTwice.test.ts: the panel list holds 'cliff.rest' (as DIRECT-44 did for hands.rest).
- groundwork.test.ts: the hand-count floor 3 -> 2 (4-8 has no count now; DIRECT-33G/39's precedent).
- w4Runtime.test.ts "a freed chick": found BY PROPERTY (the World 4 stage laying a cliff nest); it THROWS: no stage lays one now (ENG-48C
  retires w4Nests, the lead's ruling 3).

## Reds left named (the lead's rulings, 12-17 4:46 PM)
| Red | Owner |
|---|---|
| rollGuard 4-8: the route model reads 63 s (no keep waits) | ENG-48D |
| w4Runtime "Dot explains each piece": cannot hear the kit's tips on a non-loop stage (now stops at monkeys, x 2260) | ENG-48C |
| w4Runtime "a freed chick": no stage lays a cliff nest | ENG-48C |
| fonts.test: notchPiece.ts uses a retired face (the base's) | ENG-48C |

## The bar (on the final layout fcffab75c; report-only commits since)
| Item | Counts line | Log |
|---|---|---|
| castBots 4-8 seeds 1-40 both settings, AGAIN on 4ed65170a (rock A phased, petals, the last flag) | 360/360 shrine, 359 PASS, 0 under 2:00 (min 145.9), the same 1 rescue (kid E seed 20), 0 strands, 1 life lost (child N); kid N rock hits 47 -> 7 (rock A no longer meets a quick walk); medians kid 166.9/160.1, adult 188/181, expert 202.6, middle 223.4/204.2, child 312.7/234.5 | logs/cast-4ed65170a-s1-40.txt |
| castBots 4-8 seeds 1-40 both settings | 360/360 shrine, 359 PASS, 0 under 2:00 (min 145.9), 1 rescue, 0 strands, 1 life lost (child N); kid median 166.9 N / 160.1 E, adult 188.0/181.0, expert 195.8, middle 223.8/204.2, child 323.1/237.4 | logs/cast-fcffab75c-s1-40.txt |
| the rescue, named | kid Easy seed 20, once, x 17153: at veil 5's near edge before the turned 480 walk; the bots' hide dash (170 px/s + 0.4 s) needs 3.98 s of the 4 s turn-away from there. A BOT rescue under the carried hide-dash mismatch (the lead, 12-17 5:12 PM: keep the 480 walks) | same |
| KEEP skills on 4-8 (fake) | fruit OFF: middle N fails at both floor-I lookouts (rescued x4); hide OFF: passes (kid N 135.8 s vs 166.9 with it; the horn's penalty is ENG-48F's) | logs/skills48-plants*.txt, skills48-r7.txt |
| directLevel48.test.ts | `# pass 7 # fail 0` | (run with every change) |
| levelCheck both settings | ok, no errors | (directLevel48 test 7) |
| tsc | 0 | |
| seedlist --check | `seedlist: no listed stage "4-8"` (a direct level has no seed list) | logs/seedlist-check-3e6a5fe0e.txt |
| lock vs the base 24cd71195 (ENG-48B's record, 16 layouts) | `lock: 101/102 stages unchanged`; moved: 4-8 only | logs/lock-fcffab75c.txt |
| paintcheck 4-8 | `paintcheck: PASS, no new painted style falls through to code terrain` (32 builds, both settings) | logs/paintcheck48-fcffab75c.txt |
| drawcheck 4-8 alone, both ways | `played 2 of 2 asked`, `PASS (62 s)`, notes only (shrunkOver2_5x 4.50 / 12.25, fails over 32) | logs/drawcheck48-fcffab75c.txt |
| TOUCH input, punch as a tap (tools/inspect/touch48.ts: castRun with taps, as bots48 runs the toys), seeds 1-4, both shapes, every bot both settings | `touch48 4-8 seeds 1-4 input touch (taps): 72/72 PASS, 0 under 2:00` | logs/touch48-fcffab75c.txt |
| WHOLE UNIT SUITE (the CLAUDE.md command, at e3a85782c = fcffab75c's layout) | `# tests 5722 # pass 5708 # fail 13` (+1 TODO). The 4 named reds above, and 9 NEW on 4-8 that skipped it while its row was 'ascent': last flag too far from the goal (levels.test); a solid petal row + 2370 px petal-free from 4620 (petals.test); a plain walk loses a heart at x 1077 at 3.4 s (stageStart, both shapes); typical 122 s < 125 (stageQuality, the route model, as rollGuard now 118 < 120); the old 4-8's capuchin and LV-12 tests (w4Puzzles, w4Stage48); RealReach never reaches the shrine (no fruit/hide skills). Sent to the lead 7:15 PM with fixes; see "New reds" below | logs/suite-final-e3a85782c.txt |
| (castBots' own `--input touch`) | 0/36: its CLI never sets taps, every punch dropped, stuck at every lookout's tree. A harness gap (engine line), not the level | logs/cast-touch-fcffab75c.txt |
| REAL PAGE, 4 plays (adult N upright, kid E sideways; fresh save, lessons off), every card tapped (trace/traces48.sh; pagebot48.mjs = DIRECT-44's copy + `taps: true`) | all `"end":"shrine"`, 0 rescues, 0 lives lost, 0 page errors, 0 console errors; 160-204 s | trace/logs-fcffab75c/ |
| LINES TRACE (trace.py: each line on Dot's card within 600 px of its spot) | BAR PASS in 3 of 4; kid E sideways FRESH: the collar line LATE (laid 2850, shown x3832): the fern clue (wayside fernLine) shown at x482 and again x2627-2941, then the kit's keeper must-tip x3217-3593. Engine queue, held with the trace (the brief); in lessons-off it showed at x3051 | trace/logs-fcffab75c/trace-*.txt |
| (the first page play, before taps) | 12 rescues at the lookouts' trees: the page bot dropped every punch; lines BAR PASS | trace/logs-fcffab75c-notaps/ |

## On the merged engine (ENG-48H 3ee31a583, ENG-48D 61ac4e3a6, ENG-48G c29299910; t-direct-48 76da216d5; the lead's GO 9:18 PM)
- castBots 4-8 seeds 1-40 both settings (logs/cast-76da216d5-s1-40.txt): 360/360 shrine, 358 PASS, 0 under 2:00 (min 145.9), 0 strands,
  1 life lost (child N). Rescues: kid E seed 20 (the named one) and child N seed 26, NEW, NAMED (CARRIED, the hide-dash family; the
  lead's ruling 9:32 PM; tierBots.ts:8, a child-tier rescue is not a calibration miss).
- Hide-OFF plant, kid N seeds 1-3 (logs/skills48-hide-76da216d5.txt): FAILS on all three, 8-9 rescues, 291-309 s (vs 166.9 s with
  hide). ENG-48F's send-back makes the horn a wall.
- Lock (logs/lock-76da216d5.txt) against a base recorded on the three engine heads merged alone (8afa381a1, 16 layouts,
  logs/lock-base-engheads-8afa381a1.json.gz): `lock: 101/102 stages unchanged`; moved: 4-8 only.
- Page plays, both shapes (trace/logs-76da216d5/): all four `"end":"shrine"`, 0 rescues, 0 lives, 0 page and console errors, 160-196 s.
  Lines: adult N upright fresh and lessons-off BAR PASS. Kid E sideways fresh BAR FAIL (2): the collar LATE (x3943; the HELD item) and the
  spire line not shown before the end: it shows at the shrine (the end text "×3 Dot +1 Her spire...") because Dot's lesson.shrine "Reach
  the shrine to finish the stage." takes the slot at x18140 and the stage ends at 18285. Kid E sideways lessons-off BAR FAIL (1): the
  collar LATE at x5228 (was x3051 on fcffab75c) behind "Ouch! Lift your thumb before the shadow" x5 and the rocks line again x3 after
  three rock hits on floor I. Both: Dot's queue putting kit and lesson lines ahead of a level line (the HELD family; the lead's call on
  the spire one). The say and the exit are not moved.
- HELD (engine, after ENG-QUEUE3/4; the lead's ruling 9:54 PM): BOTH lines, one family, Dot's queue putting a kit or lesson line ahead of
  a level's line. (a) the collar teach say.4-8.collar "That collar. That's his." laid at x 2850: on kid E sideways shown at x3943 (fresh)
  and x5228 (lessons-off). (b) the story line say.4-8.spire "Her spire. That's where we're going, isn't it?" laid at x 18200: on kid E
  sideways fresh, lesson.shrine "Reach the shrine to finish the stage." takes Dot's slot at g 158.8 s, x 18140, page frame 4941 (sampled
  4923-4941; trace/logs-76da216d5/4-8-kid-easy-sideways-fresh/log.json) and holds it to the shrine (x 18285, g 160.1 s, frame 4975).
  **The story is not lost meanwhile: the end card carries the spire words on EVERY page play, 8 of 8** (fcffab75c and 76da216d5, both
  shapes, fresh and lessons-off: "×3 Dot [+n] Her spire. That's where we're going, isn't it?"). 4-8 ships in no release until both are
  green. The say and the exit are not moved.
- The views `at` stays the default (the exit) (the lead's ruling 9:54 PM).
- The views row: x 19070, y 1140, scale 0.62, ENG-48G's default stand (`at`, the exit); viewFaults passes.
- **The child N seed 26 reading (bot fault or real-player fault?).** Where: stuck at x 15548-15582, in the open 68-102 px short of veil 2
  (15650), on the FIRST taught walk (veil 1 ends 15320: 330 px) (logs/cast-76da216d5-child-n-s26.json, 321 s). The window: the horn
  turns away for HORN.away = 4 s (both settings: cliffKeep.ts "the turn-away as laid"); when it turns back with him in the open it
  stares CAP.stare 0.9 s and ENG-48F's bristleGrace adds time for the slowest player (HORN.slow 50 px/s) to reach the NEAREST cover,
  at most 4 s more: from d px short of cover he has max(0.9, d/50) s. A child's walk: ENG-48F measured the child tier's stop-start
  thumb at 70 px/s (capuchin.ts HORN.slow note); a thumb held down walks at 285 px/s (physics.ts maxRun).
  At 70 px/s from the moment it turns: 4 s covers 280 px, 50 px short; bristle from 50 px is 1.0 s and he needs 50/70 = 0.71 s, so
  in with **0.29 s (about 20 px) to spare**. Held down: 330 px in about 1.3 s, 2.7 s to spare. **A real child walking from the turn
  makes it; the bot was 68-102 px short, i.e. about 1-1.5 s of its walk missing: the bot set off late (or stood mid-walk).** A bot
  fault. Honest note: at the slowest measured child pace the spare is thin (0.29 s).

## New reds from the whole suite (7:15 PM) and what was done (the lead's rulings 7:16 and 7:19 PM; commit 4ed65170a)
| Red | Done |
|---|---|
| levels.test: last flag 2000+ from the exit | FIXED (data): a flag inside V's last veil (flags end 17810; exit 18320) |
| petals.test: a solid row of four at 420; 2370 px bare on floor II | FIXED (data): the row is three + one petal under the first ledge; one petal at 5760 between the wind lane and the first guard's gust. pickupCheck [] both settings; longest bare stretch 1650 px |
| stageStart (both shapes): a heart lost at x 1077, 3.4 s | FIXED (ruling B, every x kept): rock A phased (ROCK_A.fall 2.16 s). First fall 2.17-2.91 s on both settings, next 6.17 s N / 7.17 s E. Real engine at top run (285 px/s): never nearer than 149 px during that fall; first in its hit at 3.33 s, after the shatter (logs/rockA-proof.txt). stageStart green both shapes, rocks line at 2.5 s (logs/stageStart-rockA.txt) |
| w4Puzzles 4-8 capuchin; w4Stage48 LV-12 | RETIRED (the old 4-8's live pins), each with what checks its idea now or why it is gone, in the commit and in the file |
| stageQuality typical 122 < 125; rollGuard quick 118 < 120 | ENGINE: the route model, ENG-48D (bots min 145.9 s; no length added). 4-8 does not merge to a release until green |
| w4RealReach 4-8: shrine never reached | ENGINE: the RealReach bot lacks the fruit/hide skills; the lead queues it as its own engine job. 4-8 does not merge to a release until green |

## Rough spots, plainly
- HELD (engine; the lead's ruling 5:39 PM, queued after ENG-QUEUE3): on kid Easy with a fresh save the collar teach is held to x3832, past the first lookout (3260), behind the fern clue's second showing (x2627-2941) and the kit's keeper must-tip (x3217-3593). Its red: trace/logs-fcffab75c/trace-4-8-kid-easy-sideways-fresh.txt and trace/logs-fcffab75c/4-8-kid-easy-sideways-fresh/log.json. The line and the lookout are not moved.
- castBots' `--input touch` never sets taps (engine-line tool fault, queued); tools/inspect/touch48.ts is 4-8's touch record.
- The kit's veil tip says "...while she goes by" (ENG-48C changes the words).
- The kit's chime/zone card "Gusts blow on a beat. Watch the leaves." shows on 4-8, where nothing shows leaves (stills-final, sideways).
- The cliff face behind floor I's first overhang ends in hard straight edges (a rectangle) both ways up; without it the shelf read as a rock
  in the sky.
- HELD (engine, ENG-48G; the lead's ruling 6:08 PM): upright, the nest is cut at the right edge at the ending line.
- HELD (engine, ENG-48G): the mist band ends in a straight vertical edge at the lip.
- HELD (engine, ENG-48G): sideways, the spire's foot is flat (it reads as cut off, not rising out of the mist).
- About 40% of an upright screen under Pokey is plain cliff rock on every floor (the camera's framing).

## Learned
- Run the WHOLE suite as soon as a stage's row changes kind: 4-8 as 'ascent' was skipped by the flag, petal, start and quality gates; as
  'sprint' they all judged it, and nine reds came only at the end.
- A first hazard can meet "nothing hurts in the first 5 s" by its phase, not only its place: fall once in view before the fastest Pokey can
  be there, then again after a plain walk has passed (prove it with his top run against the fall's window, both settings).
- Every time stamp comes from `date`, never from a guess (the lead caught a guessed "7:26 PM" at 7:19).
- Measure what a quick player CAN skip before counting seconds: a hazard a player can walk through (rocks, wind, the horn today) buys no
  time; only waits nobody skips (a lookout's meal, a guard's gust, a gate's clock, a bud) do. A skill-off plant on the level itself shows it in
  one run (tools/inspect/skills48.ts).
- Dense cover defeats an aimed hazard: the horn's rock is moved out of every veil, so at 330 px walks it found no one.
