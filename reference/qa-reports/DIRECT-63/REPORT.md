# DIRECT-63: 6-3 "Root to Root", the slow stampede

**State, Wed 12-23:** the level's code is final at 7e077f4e941be49c68bfef94a6b8653222e03bba. Every commit after it on t-direct-63 touches only this folder and `tools/engine/d63shoot.mjs`.
**Next step:** the lead plays it, both shapes; then a cold reader.

## The proof, all on 7e077f4e9
@@PROOF@@

| castBots, seeds 1 to 40 | Home, not lifted on | Seconds, middle run | Shortest |
|---|---|---|---|
| child ("kid"), Normal / Easy | 40 / 40 of 40 | 141 / 134 | 137 / 129 |
| grown-up, Normal / Easy | 40 / 40 | 141 / 133 | 138 / 129 |
| slow child ("child"), Normal / Easy | 40 / 40 | 185 / 165 | 176 / 148 |
| middle, Normal / Easy | 40 / 40 | 158 / 145 | 149 / 135 |
| expert, Normal | 40 | 152 | 144 |

One slow child on Easy (seed 27) needed four goes at the hung board and stood 19.9 s; at 20 s it would have been lifted on. 160 more runs from the last flag, on seeds the proof does not use: none lifted on, the longest 13.3 s.

## Hardness, by the last readings (the parts named, not the whole level on the final head)
- **Tries lost in the stampede and after** (c58015110, 7 runs each): child, Normal 0 1 0 1 0 0 0; grown-up, Normal 0 every time; child, Easy 1 0 0 1 0 0 0.
- **The hand 1.2**, misses in 100: second herd child 13, grown-up 0; third herd child 41, grown-up 6; beat 5's first hard leap child 32, grown-up 8, the pair 53 and 20 (`logs/hand12-whole-level.txt` for beat 5). It plays with hurts off and does not read rings.
- **ENG-BOTS2's lateness reading of 9257647ad** (168 plays, before the three herds): sure 0.5, ordinary 0.7, child 2.4 tries a run. NOT read again since.
- **What a frame of the running herds costs** on a7f87416c (`tools/engine/d63herdcost.mjs`, 1,512 frames each, against 4-3 walked; bar 1.2): upright 1.02 times on the middle frame and 0.93 on the slowest twentieth; sideways 0.94 and 0.85. The first two herds ridden to their end, the third most of the way.
- **The tired calf** (hand 1.2, a child's falls at her in 100): 2.2 s left none, 2.0 5, 1.9 8, 1.8 18, 1.7 32, 1.6 48.

## The lead's changes
1. The stampede is three herds with a mud bank and a flag between them. First: the arch, a late calf. Second: a tired calf (1.8 s) and the otter. Third: eight backs, two late calves, a tired one (1.7 s), the otter, then the breath and the five yawns.
2. Beat 5: three leaps 150 px across and 77 up, onto old roots 103, 103 and 180 px tall, a flag before the first and before the pair.
3. A manatee lies where his leaf brings him down.
4. The long ride and the two middle otters are out. Gray water first moves under him in the stampede.
5. The way to the door: up the bank, a hung board, over a ridge, down, a clear pool, the door on the last root. The root shows the tide mark (wet wood 28 px over the water): 6-4 is Low Tide.
6. The calf under the high road lies still: a slow child waited there for minutes (ENG-BOTS2's x 6,323).
7. No two flags are 2,300 px apart or more: at most 2,287 on Normal, 1,992 on Easy. The one-herd stampede with a third line broke that rule (3,412 and 3,520); the level was cured, not the test.
8. Never over 4 s with nothing to do: at most 3.9 s, at the first yawn.
9. The step below the hung board is 60 wide and 70 px off it (12-23, 3:40 PM). Nearer, he landed past the board's middle, ran off its far end and went round again: one Easy run of 360 was lifted on there.

Films: `stampede-upright.mp4`, `stampede-sideways.mp4` (the three herds in turn). Stills: `mends/`.

## Merged, each as its builder announced it
ENG-W6HERD 32ecfacc5, def51dc02, 735f77ed6, 561b2135e, b72fa2e57, 72a4458c4, 47791d3ac, 7f38daaff, c6e38ae7b, e0b81c8d7; ENG-W6A's bases 5a02e1901, 9c329d67d, 70fc7b877, 769c4a856; the basket 6b849c3a3.

## A cause I got wrong
I told the lead and ENG-W6HERD that the late back made the bots fall at x 18660 to 18930. It did not: the bots saw the herd as one long floor. ENG-W6HERD mended it.

## Tests that named 6-3
Five sampled 6-3 as a rolled stage and now ask `rolledSample.ts` for one by what they need (forgive, directLevel32, firstTimerBot, snakeCam, vineSnake), two lists dropped 6-3 (gen2/game, gen2/w6Game). All green when last run; the old maker's long test ran before the last two merges.

## What changed outside level63.ts
Its rows (registry, stagePlan, journal, length, seeds, lines), the old mirror aside taken out, 6-3 off the old maker's lists, `tools/engine/d63bots.ts` and `d63shoot.mjs`.

## Learned (for the next builder)
1. **A wider gap is not a harder one.** The leap to the late calf was missed less at 145 px than at 100: he flies longer, and she is up by then. What catches people is leaping before the next place is there. Measure before widening.
2. **Bots that read every warning cannot tell you how hard a level is.** Mine lost 0.1 to 0.4 a run where a late thumb loses 2.4. Use the hand on the leaps, and ENG-BOTS2's lateness on the whole.
3. **The hand has its own blind spots.** It plays with hurts switched off and does not read rings, so the otter showed 0 misses with and without it. A number that does not move when you add a danger is a broken measurement, not a safe level.
4. **One number can be a cliff.** The tired calf: 0 in 100 at 2.2 s, 48 at 1.6. Sweep it.
5. **A way that turns back confuses the route.** The bots' route glided from the hung board over a narrow ridge to the far root, and they stood at the wall. A ridge wide enough to be the next floor cured it.
6. **An animal that drifts away gives a late thumb no moment to hop.** One slow child stood eleven minutes.
7. **When one pool changes length, everything hung over it moves out of place.** The high road is laid from the pool's start, the heron from its end.
8. **Upright, the ground a door stands on is half the picture.** Stand it on a root over water.

9. **A way that turns back over itself needs its landing measured.** Record where every bot lands on the board and where it leaves it. One table showed the cliff that 360 whole runs hit once.

## Proposed rule changes (the lead decides)
- level.md: "Harder comes from what he must read, not from width: a gap over 124 px is measured by the hand before it is laid."
- level.md: "A back or a floor that comes and goes is swept at five values, not set at one."

## Hours
Plan 10:59 AM, GO 11:00 AM. First whole level 12:14 PM. Accepted by the lead 1:56 PM; three herds after that. No Hugging Face spend.
