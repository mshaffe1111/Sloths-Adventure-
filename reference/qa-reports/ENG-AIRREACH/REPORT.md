# ENG-AIRREACH: the level check's air bound is his real furthest flight (REPORT)

**STATUS: DONE, every bar green, taken by REL-50 for 0.10.18.** Three more small jobs came after it, each in its own section at the end: the walk-under
check (branch t-eng-walkunder), the cheaper air test, and one-screen rooms for 5-9.
Branch t-eng-airreach, base t-eng-bots2 289d0581613e50bb75a51dd003265c54d299ab54. Code head: 86fcc9c0e0b5eab7304b61fda57cf7d25932bc1c (game code last changed at 9d05f3e3d3f391ba12a320c240453e4fe6235499).
Everything below is CHECKED by me unless it says otherwise.
**Exact next step:** "NEXT JOBS" below, number 2 first, on J6.1's hash. Later still: the design under "Known faults" (the leak, the missed opening, `addFinds`), each with its own lock.

## What changed
| File | Change |
|---|---|
| `src/game/airBound.ts` (new) | How far he can be from a take-off at each height, flown on the engine's own `airStep`: a run off the end, the press at the end or on any late frame that still jumps (4 frames on Normal, 6 on 1-1 Normal, 7 on Easy), the second jump at every moment, on every stage (as strong as the early help makes it, added to his rise), the thumb off in the air, the leaf where the stage counts it. A climb: its leap, a late full jump, then the second jump. What lands is the engine's too: the foot's forgiveness, the catch from under, the lip's hoist. No pad, no margin. |
| `src/game/levelCheck.ts` (:601 airReachFor, :619 airReach, :1009 the setting and help, :1047 tooFar) | `airReach` reads those flights; the +8 px, the closed-form reach and its memo are gone. The setting and the help are the stage's own. A gap wider than his furthest flight onto that kind of piece is refused outright (`tooFar`). |
| Tests | `airBound.test.ts` and `levelCheckAirFlown.test.ts` are new. `levelCheckAirReach.test.ts`: see "One test's premise". |

## The proof
| Bar | Result | Log |
|---|---|---|
| 1. The 3 real links | in, all 3 flown again | logs/links-330.txt |
| 1. The 202 buried | out, all 202 | the same |
| 1. The 125, each flown again | 42 out: no flight makes any (27,636 flights). 83 in: 5 flown; 78 made by no flight of 658 each. Those 78 are dips between taller banks: a step's face closes his end, so he goes over the bank in two links. They add no reach on any of the 35 layouts | the same |
| 2. The bound against the real engine | 1,008 landings, wrong 0: Normal with no help, Normal 1-1, Easy, Easy with the leaf; ledge and climb; both ways; thin and block; 8 heights. A quarter px inside the widest gap a flight lands, a quarter px outside none does | `airBound.test.ts`, `# pass 10 # fail 0` |
| 2. Walls in the way | 28 scenes, a flight crosses 21, refused 0 | the same |
| 2. Plants | the bound 10 px too long and 10 px too short: each red, both settings, both ways | the same |
| 2. Red first | `levelCheckAirFlown.test.ts`: base `# pass 1 # fail 3`, head `# pass 4 # fail 0` | |
| 3. The lock, layouts 1-16, both settings | against live main: 98 of 102 stages the same; 4-9 is the new level, and 9-3, 9-5 and 10-3 differ on the six builds the lead accepted (below). Against my base: 99 of 102 the same; 9-3 Normal 1, 9-5 Normal 7 and 10-3 Normal 5 are back to what live has | logs/lock-*.txt |
| 3. Links that come or go, by stage | no check's errors changed on any of 3,264 builds | logs/links-by-stage.txt |
| 4. tierBots | `# pass 9 # fail 0` at the code head, all 200 runs; nine re-recorded in a commit of their own (86fcc9c0e) | |
| 4. spireMoves | `# pass 16 # fail 0` | |
| 4. Test files importing levelCheck.ts, airPath.ts or airBound.ts | 144 of 144 green, `pass 1435 fail 0`, each its own process | logs/testfiles.txt |
| tsc, generalitycheck | clean, PASS (26 literals, 26 known) | |
| Cost | the table fills once a move set: about 1 to 5 ms, 4 to 10 ms with the leaf (this machine) | |

## Live layouts moved (the lead's ruling 1, 12-22: accepted)
**The air rule (1726d31af) moved them, not this fix:** with the rule off the base builds all three stages as live does (0 of 96 moved).
**One flower fewer in three builds** (9-3 Normal 12, 9-3 Easy 12, 10-3 Easy 5): accepted by the lead, the ruling stands.
Six builds differ from live main db5991b36, pickups only:
| Build | The find: live place -> new place | Also |
|---|---|---|
| 9-3 Normal 12, Easy 12 | 2,198 -> 6,949 | flowers re-laid, **one fewer** (102 -> 101) |
| 9-5 Easy 7 | 18,891 -> 21,958 (a hidden fern: crouched 28 frames, taken at both) | |
| 10-3 Normal 9 | 3,489 -> 24,823 | |
| 10-3 Easy 5 | 16,538 -> 26,101 | flowers re-laid, **one fewer** (124 -> 123) |
| 10-3 Easy 9 | 24,119 -> 18,916 | flowers re-laid |

Every moved pickup was taken on the real engine at its live place (37 of 37) and its new one (34 of 34). Goals, hearts and power-ups are unchanged.
**Cause:** a sealed pocket (a floor under a 26 px roof slab, a full-height wall at each end; 5,942 tries from outside, 0 got in). Live counts its
floor as reachable. `addFinds` (stageGenerator.ts) picks `hash % list length`, so dropping one floor from the list moves the find elsewhere.
Lists: logs/moved-pickups.txt, logs/pickups-taken-live.txt, logs/pickups-taken-new.txt.
No find is shut inside a pocket on live, CHECKED on all 102 stages, layouts 1-16, both settings: 169 sealed pockets on 155 builds, 0 pickups inside
(logs/live-pockets.txt).

## Known faults, for the next release (both in the base too)
1. **The leak.** A wall counts only from 6 px under its top (airPath.ts, `Flood`, wallLo). When a 16 px row falls in those 6 px, the test slides
   him sideways through solid ground. So some sealed pockets still count as reached, by how the rows line up.
2. **The missed opening.** An opening under 16 px high can fall between two rows: 1 row height in 16 refuses where the other 15 allow. 217 links on
   3-1; two of them flown, 1,600 flights, none makes it.

**Design (not built).** Both go if the rows hold every height where the answer can change, so row alignment never matters:
- a wall stands beside him from its own top down (not 6 px under), and a row is added at each wall's bottom + his height (48 px);
- `addFinds` takes the spot with the smallest hash of (level, find, that spot's own place), not `hash % length`: dropping one floor then moves a
  find only if it stood on that floor. That change itself moves finds once, on many live builds: it needs the lead's yes and its own lock.
- Counted already, leak alone closed: 11 of 96 builds on 9-3, 9-5 and 10-3 differ from live, against 6 today.

## tierBots: the nine runs, one cause (the lead's yes, 12-22)
A 52 to 55 px step stands across the join of two floors at one height. Live's check linked floor to floor, so the bots' route ran through the step's
stone; that link is refused now and the route goes over the steps. The route differs on 7 of 80 layouts of 1-1, all Easy (1, 3, 8, 12, 18, 30, 38);
every moved run is on one of them. No life, rescue, stuck note or end moved.

## One test's premise
`levelCheckAirReach.test.ts` used the held jump and the full jump as two reaches that differ (only 8,596 px down, a rounding of the old tables). A held
walk now asks the full jump's flights, so they no longer differ. Its assertions stand; the pair is now the full jump's flights and the same ones bent
by 1 px from that height down. The two memo tests use eight stages' help for their eight move sets instead of eight holds.

## Found, not mine
- **Three jumps off a climb.** Taking hold of a climb does not clear his late-press time (engine.ts, `coyoteTimer`), so a leap can be followed by a
  full ground jump and then the double. The bound counts it, since the game allows it. Not changed.
- `gen2/game.test.ts` took 1,577 s here with the machine full (658 s of it 30 raw rolls of every gen2 stage). `airBound.test.ts` takes about 90 s alone.
- Stage builds timed on base and head in turn (1-1, 1-4, 3-1, 4-9, 8-3, 8 builds each, twice): no slowdown I can tell from the noise. The machine was busy, so
  the release's own load check decides it.

## My wrong turns
- I told the lead my fix "put back" three of nine moved builds. It was the leak's luck, and I corrected it in my next message.
- The bound first left the double out on 1-2 to 1-5. Found by asking why a wider bound lost links.
- My first flyer for the 125 started him inside stone and "flew" 82 of 83. From real footing it is 5.
- One message carried a time I typed, about 3 minutes ahead of the clock.
- I gave the lead 0 live stages for the walk-under count. It was 1.

- I said REL-50's patch review would take minutes and started my own speed work first; I read the lead's "FIRST" 10 minutes after he sent it.
- My first try at timing the cut compared separate runs, on a machine whose own speed changes by 40%. Timing all versions in turn in one process fixed it.

- My first count of 5-9's rooms with their pieces taken out threw the light rows out too, so every room read "no exit". The empty chair's room gave it away.
  The same mistake stood in my new test, and is fixed there.
- Two messages carry a time a minute ahead of the clock: 2:15 PM to DIRECT-59 and 3:41 PM to the lead.

## Learned
- Run the check and find the one missing link before believing what a brief says is wrong.
- A test that takes something away needs its twin: with nothing taken, it passes; with a thing nobody needs taken, it still passes.
- To compare speeds here, load the versions into one process and build in turn. To prove a shortcut, let it say only what the slow way would, and ask both.
- Read the messages before starting a new stretch of work, not after it.
- When a bound gets wider, look at the links it LOSES. That found the missing double and the second known fault.
- Count a fault the way the check that refuses it sees the stage (`validateStage(st).errors`), not on the stage as it starts.
- A yes/no test cut in rows can depend on where the rows fall. Sweep the row height 1 px at a time before trusting either answer.

## OPEN FAULT, live today: 3-9, x 19,250, both settings (in the engine queue, the lead 12-22; not cured here)
Beat 9, the friends' chimney. The bank ends at x 19,250 (y 820). Once the friends have come, their step stands beside it: 95 px higher, 22 px deep, over an
80 px gap. A player who walks on instead of hopping goes in under the step and falls into the gap: 4 of 4 walks on the engine, on each setting.
**Smallest cure:** the step 50 px deep instead of 22 (`FRIENDS.ledgeH`, friends.ts:60), so it is a wall to him. Tried on a copy of the chimney: he stops at it
4 of 4 and still hops onto it 12 of 12, both settings; at 49 he falls. Before it ships: `ledgeH` is every friends' ledge, not only this one, so look at
each one's picture and run 3-9's lock.

## Second job: the walk-under check on hand-made levels (branch t-eng-walkunder, from J2 2e1dd3fc6; b56abd7d4a7e3186177b7c5505a3a4dc4004177b)
DIRECT-57's find: a floor under 50 px deep is no wall, so at any step over 14 px he walks in under it and falls. The check knew only a step as high as the
floor is deep. Now it knows every one, on hand-made levels **from World 5 on** (the lead's ruling, 12-22: Worlds 1 to 4 are shipped, and 3-9 above has one).
- `levelCheck.ts` thinSteps, `walkBand.ts` THIN_STEP. Flown at every step 1-230 px, floors 24, 34 and 49 deep, both ways, from rest and a run: on Normal
  in World 5 he walks up 14 and falls at 15; on Easy 20 and 21. A crumbling floor of any depth lets him under too.
- A fault only up to a step of 117 px (one hop; higher is another storey), and only where he falls more than 111 px (what one jump brings him back; the
  lead's yes). Without that second half it refused DIRECT-57's stairs of boughs, 80 to 85 px apart.
- Red first: 5-7's old fork (259bb8509) 0 of 7 found, now 7 of 7, each with x and both heights. Seven plants, each red; the control green.
- **Live hand-made levels with such a step: 1 of 17, 3-9.** I first told the lead 0: I had counted the stages as they start, and the check sees 3-9 with its
  friends come. directLevel39.test went red and showed me.
- 5-1 on J2 and 5-7 as it stood at e82beaae7: 0.
- Found beside it: SLOT.walk's 60 px ("a gap he walks across") was measured on 1-1 with the early help. On Normal in World 5 he crosses 40 at most. The rolled
  stages' rule still reads 60; not changed.

- Checks on b56abd7d4: 21 test files, `pass 218 fail 0`; tsc, generalitycheck and knowncheck PASS; slotcheck 3,264 builds, 0 slots, exit 0.

## Third job: a cheaper air test, the same answers (dcf91d15f4ff2c1939b7567c82c8b5aa7985fa88, parent 58cda3ab398154cc26c617599cd0f2a467ccd3bd)
0.10.18's first freeze went over the 1-1 build budget (buildcheck, p95 173 ms on CI against 150; REPORTED by REL-50): the air test had become about a
quarter of a build. 0.10.18 ships REL-50's way round it (a listed plan's replay leaves the test out; I read it and called it sound: every listed plan and both stand-ins replayed with and without it, both settings, 3,830 builds, 0 differ). This cut is for the
next release. **Take the one commit, never the branch:** the tip also carries this line's reports.
**What changed:** 99.7% of 1-1's questions are a yes, and each was answered by flooding the air.
- `airPath.ts` plainWay: before a flood, look for one plain way (up, across on one of the flood's own rows, down; or round the ledge's end to under it).
  Every step of it is a step the flood takes, so its yes is the flood's yes. A no from it means nothing: the flood is asked.
- `levelCheck.ts` airTold: the answers of the last 4 worlds walked, a byte a pair, at most 256 KB. 47 of 107 walks in 1-1's builds repeat a world just
  judged. It compares every number the answer depends on, and it is not used where the air test is turned off.

| Check | Result |
|---|---|
| The lock, 58cda3ab3 against it plus exactly this commit | 102 stages, layouts 1-16, both settings: 3,264 builds, 0 moved; every link, error and reached list the same |
| Plain way against the flood | 129,424 questions in 600 rolled scenes and 37,600 on five built stages: 0 wrong. It finds 39,747 of the scenes' 51,998 yeses |
| Planted faults | 7 of 7 red, the control green |
| seedlist 1-1 --check | PASS, all 161 seeds, both settings: each search finds its listed plan with the cheaper test |
| tsc, generalitycheck, knowncheck | clean, PASS, PASS |
| Test files that touch the code | 161 files, each its own process: 160 green, `pass 1562 fail 4` (logs/testfiles-quick.txt). The red one, tools/validate/validate.test.ts, is inherited: the same 4 tests fail on live main db5991b36 run alone and on 58cda3ab3 (R-165.139; no workflow runs it) |

**Speed** (1-1's whole build, five versions in turn in one process, 16 layouts, best of 5, ms):
| | Normal | Easy |
|---|---|---|
| live main | 93 | 98 |
| first freeze d98094742 | 110 | 120 |
| that freeze with this cut | 97 | 100 |
| the release, REL-50's way | 100 | 110 |
| the release with this cut | 99 | 106 |

The cut alone met the lead's aim (main plus 10% at most). On top of REL-50's way it adds little to a play of 1-1. Separate runs on this machine cannot be
compared: live main alone read 756 and 1,079 ms on 3-1.

## Fourth job: one-screen rooms, for 5-9 (b4c3e5fb1e13da4a374457bff837f11fa361de1a, parent b18108b2b5add355186e19d3e224a6bdc0055de3, J5.2)
The job said the check cannot trace a chair or a light. On J5.2 it can: `lay.ts` stands a ledge chair where its own rule stops it, and ENG-W5H's
`comesAndGoes.ts` reads the light. DIRECT-59 stood on an older base. What was really red:
| Red | Cause | Cure |
|---|---|---|
| Normal, the exit and 5 flags unreachable | one gap: the taught leap, 330 px across and 60 up; the check credits 323 (his reach less the 70 px of run-up every stage must leave) | the level: 315 across (the lead's word; DIRECT-59 did it). The 70 px rule stays |
| "walk-under slot", 5 on each setting | my own rule did not know that a fall in a room only puts him back at its door | this commit |
| one of those five, room 12's low floor | it ends 4 px short of a shelf, under the room's miss line: he never stands there | the level: the floor runs on (DIRECT-59). The check does not trust it |

**The commit:** `w5Rooms.ts` fallsToDoor: the fall is the room's miss, or ends on the very floor the room's door stands on. The room's own run now reads the
same two lines (its foot, its sides), so it is one rule. A hollow in the room, a fall by an open door or a floor of another room stays a slot.
| Check | Result |
|---|---|
| The lock, J5.2 against it plus this commit | 102 stages, layouts 1-16, both settings: 3,264 builds, 0 moved, every link the same (logs/lock-rooms.txt). It ran on 6f71a4a0a; this commit differs from it in roomWays.test.ts only |
| `roomWays.test.ts` (new) | 6 of 6; without the rule 1 of 6 |
| Planted: a chair one jump too far | the maker refuses the row; and the check, handed such a stage, says no exit. The highest ledge the piece allows passes |
| Planted: a light too short | the maker refuses it, so no stage can have one. The check itself does not time a light: it trusts that rule |
| Planted: a petal out of reach | 100 px up: the maker refuses it. 180 px up: the maker lets it through (a hop from the far side); the check says no exit |
| 5-9 at d2731334ffc6a6d02f147ff5ffe247b81d9025bc with this commit | 0 errors, both settings |
| 5-9's joints walked in the real engine | rooms 3 and 13 (two), and room 8's petal on Easy: a miss, nothing lost. Room 12: down on the door's own floor |
| 5-9 with each room's piece taken out | Normal: no exit, but for the cloth and the empty chair, which nobody has to use. Easy: the same, and its two chair ledges a double jump makes too |
| Build, chunkcheck, tsc, generalitycheck | PASS |
| Test files | all 188 files that touch the check: 187 green, 1 inherited red (tools/validate/validate.test.ts, R-165.139). gen2/darkBots.test.ts, 42 of 42, took 83 minutes on a full machine |

## A look, no cure: 9 stages build differently without a page (live main a22f556fa873f1709c343a6b73ff4a2903a67a15; the lead, 12-22)
**The game is right; some of our tests judge a stage nobody plays.** With a page (a browser, or `headlessDom.ts`) the hand-built stage is laid. Without one,
the old generator's is.
- **Which:** 91 of 102 the same. 2-8, 5-1 to 5-5, 6-8, 7-4 and 8-4 are another stage altogether; 4-D and 5-M are not in the list without a page.
- **The real built page** (Chromium) and the headless page gave the same flags, gaps, pieces and size on all 11, one Normal layout each. 2-8 Normal: 7 flags,
  longest gap 3,067 to 3,455 px by layout.
- **Cause:** extraStages.ts:20 `newStagesOn()`, `typeof location !== 'undefined'`, through protoStage.ts:73, asked at stageGenerator.ts:3031 and :3039. On
  purpose, by its own comment; in every tagged release (8-4 since 0.9.0).
- **Which checks:** the locks, slotcheck, paintcheck and everything on RealPlay have a page. 34 test files build stages without one. Run again with a page: 25
  green, 9 red. No red shows a broken stage, but four of them stop at 4-D or 5-M and say nothing of the stages after it.
- **The level check on the nine as played:** 8 pass. 8-4 does not (its lantern run reads as unlit gaps, its flags as out of order).
- Table and list: logs/page-or-not.txt.

**Release A (b41c9e3ec5eaeb1761b41342d82f603dd4cf61da), the lead's question: no check judged the old 5-1 to 5-4 for want of a page.** The four are hand-made
levels, laid before a page is asked for: 24 of 24 builds the same with and without one.
**A second hole:** the old builders' table (`HAND_STAGES`) still names them, with no plan left, and hands back an empty stage. flagSpan, easyMode, realPlay's
pit test, sheetWarm and tools/inspect/dotRooms passed on that. Asked of the real four: flags at most 2,192 px apart; Easy sound, no full-hold jump, a heart at
every flag; no pit that strands him: all green. dotRooms has no room to ask; sheetWarm was not asked again. The same table gives tests the OLD 4-1 to 4-9.
logs/old-table-tripwire.txt: 41 of 104 files run, the rest stopped for the usage.

## NEXT JOBS (the lead's decisions, 12-22; none begun)
1. **Release B, on J6.1's hash, this branch: a test builds what players play.** One switch, on by default, so the next test file cannot forget it. The old
   generator's nine leave the tests only where a hand-built stage took their place; list each assertion that goes and what now holds the same promise. No rule
   loosened. Include the old table: `buildProtoStage(HAND_STAGES[id])` and tools/inspect/stages.ts `stageList` must hand over the hand-made level where there is
   one (4-1 to 4-9 and 5-1 to 5-4 today), and an empty stage must be red. `stageList` feeds inspect.ts, dotPace, storyShown and teachFirstScan.
2. **First of all in that job:** the files that stop at their first red with a page (levels, zones, skills, easyMode; read recipes, ascentFair and platformPlan
   too) run to the end over all stages; every red shown by stage.
3. **8-4 on the real page,** child and adult bot, Normal: does a player meet a stretch with no light, or a flag that takes him back? If real, onto World 8's list. No change.
4. 2-8's 3,438 px between flags stays (the lead).

## Hours
From 9:27 AM ET (start line) to 11:07 AM ET (the last two checks on the hash): 1 h 40 against a budget of 1 h 30. About 45 minutes of it were the 144 test files.
The walk-under job from 11:05 AM ET. The cheaper air test and the patch review from about 11:46 AM ET to 12:44 PM ET (pushed). 5-9's rooms from 1:53 PM ET to 2:34 PM ET. The page look and release A's question from 3:15 PM ET to 3:56 PM ET. Cost: get_session gives none here.
