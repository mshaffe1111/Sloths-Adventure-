# ENG-AIRREACH: the level check's air bound is his real furthest flight (REPORT)

**STATUS: DONE, every bar green, taken by REL-50.** The live scan for shut-in finds goes on (below). A second small job, the walk-under check, is
on its own branch t-eng-walkunder (last section).
Branch t-eng-airreach, base t-eng-bots2 289d0581613e50bb75a51dd003265c54d299ab54. Code head: 86fcc9c0e0b5eab7304b61fda57cf7d25932bc1c (game code last changed at 9d05f3e3d3f391ba12a320c240453e4fe6235499).
Everything below is CHECKED by me unless it says otherwise.
**Exact next step:** nothing on this branch. Next release: the design under "Known faults" (the leak, the missed opening, `addFinds`), each with its own lock.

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
No find is shut inside a pocket on live: all of Worlds 9 and 10, 8-1 to 8-3 and more, layouts 1-16, both settings: pockets on many layouts, 0 pickups inside. The rest is still running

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

## Learned
- When a bound gets wider, look at the links it LOSES. That found the missing double and the second known fault.
- A yes/no test cut in rows can depend on where the rows fall. Sweep the row height 1 px at a time before trusting either answer.

## Second job: the walk-under check on hand-made levels (branch t-eng-walkunder, from J2 2e1dd3fc6; b4765b89e)
DIRECT-57's find: a floor under 50 px deep is no wall, so at any step over 14 px between two thin floors side by side he walks in under the higher one
and falls. The check knew only a step as high as the floor is deep. Now, on hand-made (direct) levels, it knows every one.
- `levelCheck.ts` thinSteps, `walkBand.ts` THIN_STEP. Flown at every step 1-230 px, floors 24, 34 and 49 deep, both ways, from rest and a run: on Normal
  in World 5 he walks up 14 and falls at 15; on Easy 20 and 21. A crumbling floor of any depth lets him under too.
- A fault only up to a step of 117 px (one hop; higher is another storey), and only where he falls more than 111 px (what one jump brings him back). Without
  that second half it refused DIRECT-57's stairs of boughs, 80 to 85 px apart.
- Red first: 5-7's old fork (259bb8509) 0 of 7 found, now 7 of 7, each with x and both heights. Six plants, each red.
- Live hand-made levels with such a step: 0 of 17.
- Found beside it: SLOT.walk's 60 px ("a gap he walks across") was measured on 1-1 with the early help. On Normal in World 5 he crosses 40 at most. The rolled
  stages' rule still reads 60; not changed.

## Hours
From 9:27 AM ET (start line) to 11:07 AM ET (the last two checks on the hash): 1 h 40 against a budget of 1 h 30. About 45 minutes of it were the 144 test files.
The walk-under job from 11:05 AM ET. Cost: get_session gives none here.
