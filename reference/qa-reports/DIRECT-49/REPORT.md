# DIRECT-49 report: 4-9 "Nothing Climbs My Cliffs", the whole level as data

## FIRST: where it stands, and the exact next step (DIRECT-49B)
STOPPED by the lead's ruling (6:50 PM): finish this REPORT and the unit suite on 9634fd62a, merge nothing more. The engine heads land
between 7:44 and 8:40 PM, too close to the 8:38 PM hard stop to finish them properly.
The level is laid and playable to her door on the real page, both settings and both shapes: 4 page plays, all "shrine", 0 lives lost,
0 page errors. Accepted by the lead: the lock (101/102 vs release-0.10.16, only 4-9 moved), the page plays, run C (fair: a thumb crosses).

DIRECT-49B's steps, in this order:
1. Merges, each the head the lead names, one merge commit each, every conflict read from both sides:
   - ENG-BOTS1 final, with its job 6 (the bots on run C, matched first to runC-thumb.txt);
   - ENG-SPIRE2 jobs 2, 4, 1, 5 and 3. Among them: realReach through a spire door; the ring catch's drop inside an abutting wall; the
     vine-on-fragile kit rule; the look-down panel's art made before play (the 130.5 ms spike at x 35200). Its line carries d5326a69e,
     which fails the frame bar until its job 1 lands;
   - ENG-47DRAW's general heads;
   - the falls-frame lane.
2. Add 4-9 to w4RealReach's default STAGES and run it (`REAL_REACH_STAGES=4-9 npx tsx --test src/game/w4RealReach.test.ts` first).
3. castBots 4-9 seeds 1-40, both settings: `npx tsx tools/inspect/castBots.ts --stage 4-9 --seeds 1-40 --setting both --rows <rows>`,
   every miss named with `npx tsx reference/qa-reports/DIRECT-49/tools/misses49.mts <rows>`. Bar: every tier to the exit, no run under
   2:20, quick median >= 2:40.
4. drawcheck: `DRAWCHECK_SCENARIOS=4-9 node tools/perf/drawcheck.mjs`, both shapes.
5. The frame pass: `SPIREPROF_Q=0 node tools/perf/spireprof.mjs <dev url> 4-9 412x915 1 30 <dir>`, then 915x412, then the same for 4-3,
   in the same minutes. NOTE: the 30 s whole-stage walk stops at the foot's end (hero x 1721), so it mostly reads THE FOOT. Read it with
   the spots too (`SPIREPROF_AT=<x>:<y>`): x 1100:2400 the foot, 7500:1860 and 27500:1050 the far face, 15000:1590 the near face,
   35200:780 the look down, 35800:510 her ledge.
6. Page plays both shapes: `reference/qa-reports/DIRECT-49/trace/traces49.sh <dir> <port>` (adult N and kid E, upright and sideways,
   lessons off, the lines trace, the beat stills). Then the stills: `node reference/qa-reports/DIRECT-49/tools/stills49.mjs <beats>
   <dir> <port> 390x844` and 844x390, the beats from `tools/stillbeats49.mts`.
7. The lock vs the release head (`npx tsx tools/engine/lockall.ts --layouts 4 --out` on the release, then `--check` on the head).

Start 4:31 PM ET (clock, pasted). GO 4:38 PM. This report 6:50 PM (date); the session is still open for the merges above. Base 2c15f3031
(t-eng-49b). Branch t-direct-49, head at this report 9634fd62a (+ this report). Cost so far $24.96 (get_session usage.cost_usd, 6:50 PM).
Everything below is CHECKED by me (my run, the log named) unless it says REPORTED.

## The level (src/game/direct/level49.ts)
A climb round the turning spire: the foot, six rings, her ledge.
- **Each ring's stretch is its own.** The only way up to a ring is its own climbing vine, just before its start. There the ring's ground
  stands up as a wall (a PILLAR, a block from the bed), so the ring below never runs on under a ring from its own stretch.
- **A miss lands on the ring below.** Under each ring, the ring below lies in ZONES, one for each use of the ring's move, with a pillar
  between each two. A miss lands in its own move's zone. That zone's one back-up vine, 200 px before the move's first gap, takes him back
  up to just before the move. No vine takes him past a move he has not made.
- **Easy never harder.** Easy has a heart by every flag, faster fronds, wider crumbling ledges with shorter hops, a 1.6 s crumble hold
  (Normal's is the engine's 1.1 s), a lower vine band, gentler gusts and wider stones. Every row is the same; nothing is removed.

| Ring (y) | x from | The move, its uses (the turn last) | Flag |
|---|---|---|---|
| 0 the foot (2400) | 0 | the turn taught: Dot at x 700, where he first walks; the snail at 1150 | (spawn) |
| 1 (2130) | 1800 | the frond: gap 700 (strict, below), 520, then from a 160 px stone (Easy 200) after a 120 px hop, gap 480; Dot's fern line at 2000 | 1920 |
| 2 (1860) | 6500 | crumbling ledges: 3 (span 730 / Easy 710), 5, then 4 with 150 px hops (Easy 120); then THE FIRST DOOR (turn 12, x 12884), Dot's line 600 px before it | 6620 |
| 3 (1590) | 14090 | the vine band: gap 700 (strict), 650, then from a stone, 500; a door (turn 18) | 14210 |
| 4 (1320) | 20120 | the gust lane: behind him on flat ring; against him over a 130 px gap; then the wind turns (behind, then against, each over a gap); a door (turn 24) | 20240 |
| 5 (1050) | 26150 | the glide ledge: gap 380 (both settings), again, then from a stone; a door (turn 30) | 26270 |
| 6 (780) | 32180 | the grown-up's ring: the dead end at 32480, the real door more than a turn round (turn 33, x 33995), out on the far face; the look down at 35098-35218 with the panel 'spire.look' | 32300 |
| 7 her ledge (510) | 35520 | the feather drifts down onto it; her door is the exit (x 36040); straightOn NOT set | - |

- **Doors.** Every door's mouth stands at one angle round the spire, so every far mouth comes out on the one far face.
- **The strict first use.** The first frond's gap, the first band's gap and the first crumbling run's span are 700 px or more. That is the
  double jump with the leaf's furthest (615 px from the lip, spireGlide.test) plus a clear 85 (the lead's 5:45 PM). A miss there costs
  1,040-1,070 px of walking back: said to the lead and not widened further. Later uses keep the toy's gaps; a grown-up may glide one.
- **The words** (the lead's, verbatim, each in ONE place and pinned in directLevel49.test.ts):
  - dotLinesData `say.4-9.turn` "Walk on. Her spire turns as you go!"
  - `say.4-9.fern` "A fern! Stand still beside it, and it grows." (the lead, 5:18 PM)
  - `say.4-9.door` "A door! Slide your thumb up to go through."
  - storyStage 'spire.look' on the gorge plate (4-1's first panel's picture, no cast over it): P "I'm looking down again." / D "Look at
    the up! The up is nice!"
  - stagePlan 4-9: 'sprint', 'Nothing Climbs My Cliffs', 'Her spire turns as you climb. Round and round, up to her door.'
  - pokeyJournal '4-9'; finds w4_snail "Early on her spire. He can't have got far.".
  - The crumble line is the kit's own ('lesson.crumble.stone', by look), and so is the chimes line ('w4.chime', w4Play.ts).
  - No way.4-9 exists (none laid). stageClue '4-9' kept. The old goal words (guards) are gone; the old hint.4-9.* rows show nowhere
    (directLevel49: the stage's hints are exactly the three lines).
- **The old builder.** w4Stage49.ts (buildAerie) is left in place, as the 4-7 pattern left its twin.

## How the catch shape was found (the hours went here)
1. First lay: every ring ran on under the next, with a back-up vine 200 px before each gap. The first page play (5:31 PM) showed the
   adult walking the foot under ring 1 to its third frond's back-up vine: a way round two fronds. My earlier bot times were partly those
   skips. MY MISS: the bots' pass was taken as proof before a page play looked at the route.
2. Only each ring's own climb: no skips, but a miss walks back up to 4,000 px, and the bots were rescued on every tier.
3. Closed pits at the ring below's height: the bots were rescued in the pits.
4. Walled zones (the level now): right for a player (nothing skipped; a miss costs at most about 850 px, 1,070 at a strict first use).
   The bots that miss walk forward to the pillar and never turn back to the vine behind them: the lead's ruling (5:45 PM), the bots'
   turn-back to the engine line (ENG-BOTS1), the level not shaped round a bot.

## The bar, step by step (counts lines from the logs, logs/ on this branch)
| Check | Result | Log |
|---|---|---|
| tsc | clean on every commit | - |
| directLevel49.test.ts | `# pass 9 # fail 0`. PLANTS, each red: a back-up vine laid past its gap; one back-up vine anywhere along a ring; run B over run A's back-up (a vine on a crumbling ledge); no pillars between uses ("ring 1: 3 vines up from the zone 1810..6440"); the first frond at 600 ("normal: the first frond's gap 600") | logs/plant-*.txt |
| The kit on 4-9, both settings | validateStage 0 errors; spireKindFaults []; spireDoorFaults [] | (kit49.scratch.ts) |
| ringCatchFaults (ENG-SPIRECRUMBLE's whole-strip reading) | 110 edges, every run-off caught; 30 faults, ALL "a drop: fell past the spire's foot" placed inside a wall the floor's end abuts. CARRIED, the kit's: job 3 covers run-offs, not drops; queued to ENG-SPIRE2 | ringcatch49.mts |
| Condition 2: a crumble miss, back by its zone's vine | every run, both settings: "WHOLE", e.g. "normal run 2 (5 ledges from x 8390) ... ooooo WHOLE"; "CRUMBLE PROOF: every ledge whole, both settings" | logs/crumble-proof-zones.txt |
| Run C by a scripted thumb | Normal: hold right and jump at each edge, ACROSS 5.43 s; a 0.3 s and a 0.6 s beat on each ledge clear it; a 0.8 s beat falls. Easy clears all | logs/runC-thumb.txt |
| castBots 4-9 seeds 1-3, both settings (6288113a7) | middle N 3/3 (median 218.2 s), middle E 3/3 (212.6), expert N 2/3 (216.9), child N 2/3 (413.2), child E 2/3 (289.9), adult 0/3 both, kid 0/3 both. Under the floor 0. MISSES `{"pillar turn-back":39,"crumble: falls at the run's hops":8,"other: falls at a move":6}`: the turn-back is ENG-BOTS1's; the hops are the kid on Normal at run C (a thumb clears it, above); "other" is the stone overshoot (a bot item, the lead's ruling, 160 px kept) | logs/castbots/ |
| castBots seeds 1-40 | NOT RUN: waits for ENG-BOTS1 (the lead's order) | - |
| realReach 4-9 | FAIL, the ENGINE's: realReach.ts has no door move. "seed 1: the shrine is never reached"; the first petal missed is #20 at (13637, 1826), the first past door 1's far mouth (13387); everything before the door is reached. ENG-SPIRE2 | logs/realreach-1d7b770a5.txt |
| pickupCheck 4-9 | [] both settings (51 / 57 collectibles) | logs/pickup.txt |
| seedlist --check 4-9 | `no listed stage "4-9"` (a direct level, as 4-8) | logs/seedlist.txt |
| paintcheck --stages 4-9 | `PASS, no new painted style falls through to code terrain` (32 builds, both settings) | logs/paintcheck-1d7b770a5.txt |
| The lock vs release-0.10.16 f58aa94ad (--layouts 4) | `lock: 101/102 stages unchanged`, only 4-9 moved | logs/lock-check-vs-rel.txt |
| drawcheck 4-9 alone (PREVIEW, before ENG-47DRAW) | PASS: upright 185 drawImage calls (400), 6.20 screens (7.5), 2 clips; sideways 143, 4.44, 3 | logs/drawcheck-49-*.txt |
| Frame pass (PREVIEW), work p95 4-9 vs 4-3, same machine and minutes. The 30 s walk stops at the foot's end (hero x 1721), so these mostly read the foot: see the spots | upright 32.0 / 32.2 / 32.1 vs 25.1 / 25.6 / 25.8 = 1.25-1.28x, OVER 1.2; frames over 50 ms 4 / 3 / 2 vs 4 / 9 / 6. Sideways 23.7 vs 27.0, inside. By spot (upright p95): the foot x 1100 35.6, ring 2 far face x 7500 33.3, ring 5 far face x 27500 27.6, ring 3 near face x 15000 21.9, her ledge 18.2: the falls draw (ENG-47DRAW). The look-down spot (x 35200): one start-up spike of 130.5 ms as the panel opens | logs/prof/ |
| Lines trace + real-page plays (lessons off) | adult N upright 211.5 s and sideways 211.2 s: BAR PASS; kid E upright 295.7 s and sideways 287.4 s: the door line LATE (lag 935), because the bot's rescue put it past the spot after a pillar turn-back. Each teach line SHOWS on Dot's card (card-*.png) | trace/logs-1d7b770a5/ |
| Named tests (first run after laying) | thread 18/18; rollGuard 36/36 (after the length); storyNoTwice 5/5; groundwork 5/5; w4Runtime 14/16 (the 2 reds: Dot's vine knot and a boulder over a floor: no stage lays them now, toy rows the engine line's, the lead's 5:18 PM); knowncheck PASS; registrycheck "a hand-made level, its sheets registered"; coveragecheck FAIL "move:door: in the code, no entry" (INHERITED: red on 2c15f3031 too, with "beat:eaglet nests") | logs/ |
| Spire piece tests on the release merge, each its own process | spire 4/4, spireCatch 6/6, spireDoors 17/17, spireGlide 3/3, spireMoves 16/16, spireTop 17/17 | logs/merge-summary.txt |
| The full unit suite | first run on e11592afc (the level laid; cut at 3,260 reported): reds only the 3 inherited (artUse nestEmpty, climbTime 4-5, directLevel32) plus my two then-unfixed (dotLines "4-9's goal says guards", easyMode's flag hearts), both fixed after. The run on 9634fd62a was STOPPED BY THE LEAD (6:54 PM: it ran past the hard stop on a head the merges replace; the full suite runs once, at release), NOT finished: 1,982 reported, 2 not ok, both INHERITED: artUse nestEmpty, and dotOutKnot "4-8 vine knot" (red on release-0.10.16 f58aa94ad too: `Cannot read properties of undefined (reading '0')`, checked) | logs/suite-e11592afc.txt, logs/suite-9634fd62a-STOPPED.txt |

## Tests re-found by property (they pinned the old 4-9 by id)
- chimeOnce.test's STAGE: the first World 4 stage with chimes and no chime row of its own (it finds 4-5); throws when none.
- dotLines "4-9's goal says guards" became "every goal that counts animals says what its counter counts"; throws when none.
- journalMet: 4-9 is out of the capuchin road card (badges.test already finds the card's stage by property).
- groundwork's count of hand-built count goals is now 1 (2-8). storyNoTwice's panel list has 'spire.look'. stageQuality: the doors'
  buttresses 70 px wide (no landing under 64 px before World 5). easyMode: Easy's hearts by every flag.
- Unchanged, still green, as w4Stage46.test is for 4-6: w4Stage49.test, w4Catch, and the tests that build the kept old builder by plan.

## Stills (stills-6214d0a2f/, the real page, 390x844 and 844x390 at 2x, contact sheets)
Shown: the foot, the turn, ring 1's frond gap with the foot under it (the zone), the frond grown, a miss landing on the ring below, the
crumbling ledges, the first door's mouth and the far face through it, the vine band, the gust chimes, the glide ledge, the dead end, the
look down (the panel's two lines, then the view going down to the white), her ledge, her door.
Rough, named plainly:
- Under the foot the rock ends in a flat cut over the falls (the art job's, ENG-49B named it).
- The look down plays only after the panel and only if he stands still.
- The first still of each beat shows Pokey falling into place: my tool sets him down, not the game.
- Fixed from the stills: the panel drew Pokey and Dot twice (a cast over a plate that already has them).
- The pillars draw as ledge stubs (as 49B's buttresses).

## Found, not mine (each with the lead)
- realReach has no spire door move (ENG-SPIRE2).
- ringCatchFaults: a drop placed inside an abutting wall (ENG-SPIRE2).
- The bots never turn back to a vine behind them (ENG-BOTS1). The bots overshoot a 160 px stone (a bot item).
- The falls draw upright (ENG-47DRAW).
- w4Runtime's knot and boulder tests have no stage left (toy rows, the engine line's).
- coveragecheck move:door (inherited).
- TWO GUST CARDS ON RING 4 (the lead: an engine item, the same rule as 4-4's storm, one card per gust; to ENG-CARDLIFE): the kit's chime
  tip, then about 5 s later its gust fallback. From the page plays on 1d7b770a5 (trace/logs-1d7b770a5/, the SAID lines):
  - adult N upright: 124.7 s x 19851 "Chimes! Wind's coming." (125.3 s x 20040 the same card, +1); 130.0 s x 21031 "Gusts blow on a beat.
    Watch the leaves."
  - adult N sideways: 124.6 s x 19759; 125.2 s x 19925 (+1); 130.1 s x 20973.
  - kid E upright: 214.4 s x 19906; 215.1 s x 20040 (+1); 219.5 s x 20979.
  - kid E sideways: 214.1 s x 19925; 214.7 s x 20040 (+1); 219.6 s x 21112.
  Ring 4 starts at x 20120 (its climb at 20040; its first chime at 20270, lane A 20320-20870).

## Learned
- On a spire, every vine up from a ring that runs on underneath is a way round every move before it. Check the route on the real page
  before trusting the bots' pass.
- A double jump with the leaf carries 569-615 px: a gap a move bridges must be wider than that for the move to be asked.
- The bots go forward only. Lay the level for the player, and name the bots' limits rather than shaping the level round them.
- Read the message queue after every step, not only at checkpoints: three of the lead's messages waited 20 minutes (5:47-5:50 PM) while
  I made stills.
- Every time comes from `date`: one typed stamp ("5:36 PM") was wrong, corrected to the lead.
- My first commit's trailer named the lead's session, not mine (session_01FhBbYLcecMFWPogWy8K4da); later commits carry no session line.
