
## Item 4: the danger watch's reach, a design question (facts and options; the lead decides)

**What it does today (16d9d4f9d = the live game's read, base 2b2428a60).** Every frame Dot's guide asks `inDanger` (dotGuideWatch.ts:100).
It is true when he is blinking from a hit, falling faster than 260 px/s (not gliding or holding on), an animal still in the fight is
within 190 px across AND 150 px up or down of him, or a thrown thing (rock, spit, thorn) is within 240 px of his chest. While it is true
NO new line starts (dotGuide.ts:1058 mayStart, :662 handOff), except an urgent one (a danger warning, a must-know rule) or one marked
`anyway`. A line already on screen stays. The page adds a boss, a chase, and 0.3 s in the air (DotGuide.tsx:1143); the bots copy the same
queue and the same `inDanger` (tools/inspect/firsttimer.ts:1112) and heed the tips, which is why the watch moves bot runs.

**Where it measures from.** Not his middle, and not by which way he faces: half his width (22 px) to the RIGHT of it, whichever way he faces (dangerFrom, ruling B).
At his top run speed (PHYS.maxRun 285 px/s, the same on Easy and Normal):

| | facing / going right (most of every stage) | facing / going left |
|---|---|---|
| animal ahead | 212 px = 0.74 s | 168 px = 0.59 s |
| animal behind | 168 px = 0.59 s | 212 px = 0.74 s |
| thrown thing ahead / behind | 262 / 218 px = 0.92 / 0.76 s | 218 / 262 px = 0.76 / 0.92 s |

An animal walking at him closes faster than this (its own speed adds); one he is running away from, slower. The seconds are his alone.

**Facts the choice rests on.**
- The lesson cards' "safe to stop" check (engine.ts:8652 safeToStop, lessons.ts:543 CARD_SAFE) uses the same three numbers (190, 150,
  240) and DANGER's own comment says they are "the same distances", but it measures from his true middle and his feet (`e.x - p.x`).
  Today the two watches disagree in a 22 px band each side: an animal 168-190 px behind him (going right) stops a card but not a tip;
  one 190-212 px ahead holds a tip but not a card.
- An animal's x is read as its middle here and by the lesson cards, but the kick reach reads `e.x + e.width / 2` as its middle
  (engine.ts:5076) while its shadow is drawn centred on `e.x` (engine.ts:9323). Which point is an animal's middle is not settled in the
  engine; any reach design should settle it first (Found, not mine).
- Measured cost of moving the watch onto his middle (ENG-MIDPLAY's change, 190 px each way), castBots seeds 1-40 both settings, on the
  45 stages run on 12-20 (ENG-MIDPLAY 21, ENG-MIDCAST 24): 3 runs PASS to FAIL (5-9 child Easy seed 35 and kid Normal seed 10; 6-5 child
  Normal seed 30); more hits or lives, passes kept, on 8-6, 8-9, 6-6, 9-1, 9-2, 9-4, 9-5, 9-6, 9-9, 10-1, 10-7, 10-9; fewer on some
  others (1-5's one more animal punched was this reader too: item 2). Every one traced to this reader alone. The flip logs show both
  sides at work: animals 190-212 px ahead becoming "clear" (a tip may start with a boa 0.7 s ahead: 8-6) and animals 168-190 px behind
  becoming "at hand" (tips held while a spider sits just behind him: 67 of 104 flips on 5-9's failing run).

**Options.**
1. **Keep it as it is (today's ruling B), and write it down as the design.** What a player gets: exactly the live game. Tips wait for
   an animal 0.74 s ahead going right; going left the watch leans the wrong way (0.59 s ahead, 0.74 s behind). Cost: nothing to run.
   Debt kept: the lesson cards and the tips keep different reaches; the "22 px right" is an accident of an old misread, now on purpose.
2. **Centre it on his middle, 190 px each way (what ENG-MIDPLAY did).** What a player gets: going right, a tip may now start with an
   animal 190-212 px ahead (about 0.7 s away at a run), and is held while one is 168-190 px behind; going left, the reverse of today.
   Tips and lesson cards agree. Cost, measured: bots worse on about a third of the stages run, 3 PASS to FAIL; the level line would
   need to re-check those stages' tips, and DANGER.foeDx is the number a later job would be tempted to re-tune (it must not be, without
   a ruling).
3. **Lean the way he faces: 212 px ahead and 168 px behind his middle, both ways (`px + 22 * facing`; GuideView has `facing`, dotGuideView.ts:90; its `travel` is the STAGE's way, not his).** What a player gets: going
   right, exactly today (so the bots' runs on right-running stretches should not move); going left, the watch looks ahead too (fixes the
   backwards lean on return legs and climbs that go left). Can be paired with the lesson cards taking the same lean so the two agree.
   Cost: a toy test plus a castBots sweep of the stages with leftward stretches (the moves would be there only); the lean is still a
   number (22 px, about 0.08 s) chosen by history, so the lead may prefer to state it in seconds of his run (e.g. ahead 0.75 s).

**RULED by the lead 12-21 (its reply queued 4:32 PM): option 3, as job ENG-WATCH; option 1 ships meanwhile.** (The lesson cards take
the same lean; an animal's middle is settled first, the kick's `e.x + e.width / 2` checked as a possible second 22 px-style misread;
option 2 closed.)

**What ENG-WATCH will need (a first list from greps on 16d9d4f9d; nothing run for it; not proven exhaustive).**
- The watch's point and its readers: dotGuideWatch.ts:97 `dangerFrom`, :105 `cx`, :109 (animals: `Math.abs(e.x - cx)`), :113 (thrown
  things: `Math.hypot(h.x - cx, ...)`); its callers DotGuide.tsx:1143 (the page) and tools/inspect/firsttimer.ts:1112 (the bots' copy);
  the toy midPlay.test.ts:94-108 and the gate heroMidRead.test.ts:76-99 (its one listed exception) change with it; DANGER at
  dotGuideWatch.ts:86.
- The lesson cards' check: engine.ts:8652 safeToStop (an animal `dx = e.x - p.x` at :8658, `Math.abs(dy) < 400` filter; thrown things
  `Math.hypot(h.x - p.x, h.y - p.y)`, from his FEET, where the watch uses his chest), lessons.ts:543-548 CARD_SAFE / cardSafe; its
  callers engine.ts:8191, :8242, :8313.
- An animal's middle, read as `e.x`: dotGuideWatch.ts:109, engine.ts:8658 (cards), :3555 (an animal's attack reach `Math.abs(e.x - p.x)
  < 260`), :3564 (its facing), :4388, :2501, :5231, :9323 (its ground shadow centred on `e.x`), :10245 (soft shadow), firsttimer.ts:1095
  (the bots' "foe near" at 150 px). Read as `e.x + e.width / 2`: engine.ts:5076 only (the kick reach). Settle which is right first.
- Leftward stretches: in the rows this lane holds (16 stages: 1-5 5-9 6-5 6-9 7-1 7-3 7-5 7-7 7-9 8-2 8-3 8-6 8-9 10-1 10-7 10-9, 360
  runs each) the bots turned back 0 times, so I have seen no leftward stretch on them. The only leftward ways I found in code: a rolled
  tower of legs whose leg travels left (gen2/pipeline.ts:3604, gen2/tower.ts:22 Flow 'legs', worlds/w2.ts:341: World 2's towers), the
  TravelMode `left` (stageModes.ts:33-40), and Dot's behind (dotBehind.ts:19). ENG-WATCH's first step: list the stages that roll a
  left leg, then the stages where the bots or the testers spend time facing left (a facing-left seconds count from castBots rows).

