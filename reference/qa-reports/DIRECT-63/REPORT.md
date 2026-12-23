# DIRECT-63: 6-3 "Root to Root", the slow stampede

**State, Wed 12-23, 1:52 PM:** the lead's order of 1:20 PM is in: a third line, the herd all round him, three hard leaps in beat 5. Head 25469bc6c59b856b7f35258657c32a9d7168b544.
**Next step:** the lead plays it; ENG-BOTS2 reads it; then World 6's fourth push and the full proof once: castBots 1 to 40, the unit suite, the lock, drawcheck, frame time.

## Counted at 25469bc6c
- **Bots**, whole level, 27 runs: all to the door, none lifted on (`logs/bots-25469bc6c.txt`).

| | Runs | Seconds | Tries lost |
|---|---|---|---|
| child ("kid"), Normal | 8 | 140 to 150 | 0 1 0 1 0 0 2 0 |
| slow child ("child"), Normal | 5 | 181 to 194 | 2 0 2 0 0 |
| grown-up, Normal | 8 | 141 to 147 | 1 0 0 0 0 0 0 2 |
| child, Easy | 6 | 131 to 150 | 0 0 0 0 2 0 |

- **The hand 1.2**, misses in 100 crossings, Normal (`logs/hand12-whole-level.txt`; the lines laid bare):

| | Child | Grown-up |
|---|---|---|
| beat 5, the first hard leap | 32 | 8 |
| beat 5, the pair of them | 53 | 20 |
| stampede, line 1 | 9 | 3 |
| stampede, line 3 | 13 | 11 |

- **The otter**, for a hand that does not read the rings: hit in line 3 about 74 times in 100 (child) and 57 (grown-up).
- **6-3's own test:** 11 of 11. The level check and pickupCheck: 0 problems, both settings.

- **ENG-BOTS2's reading of 9257647ad** (168 plays, nobody helped): sure 0.5, ordinary 0.7, child 2.4 tries a run. A late thumb reads the otter's rings.
- **What a frame of the running herd costs** (`tools/engine/d63herdcost.mjs`: the pilot rides all three lines, against 4-3 walked, in turns, 1,512 frames each; bar 1.2): upright 1.08 times 4-3 on the middle frame and 0.97 on the slowest twentieth, sideways 0.90 and 0.86.
- **The tired calf** (hand 1.2, line 3, a child's falls at her in 100): 2.2 s left none, 2.0 5, 1.9 8, 1.8 18, 1.7 32, 1.6 48. Laid at 1.8 in line 2 and 1.7 in line 3.

## The lead's changes
1. The stampede, now 40 s for a grown-up bot and 51 for a slow child: lines 1 and 2, a mud bank with a flag, then a third line of ten backs with two late calves, a tired one and the otter. The far herd, the nearer herd and the birds are ENG-W6HERD's.
2. Beat 5: three leaps 150 px across and 77 up, onto earth pillars; a flag before the first and before the pair.
3. x 11,430: a manatee lies where his leaf brings him down.
4. The long ride and the two middle otters are out. Gray water first moves under him in the stampede.
5. The door stands on the last root, over clear water.
6. The calf under the high road lies still: a slow child waited there for minutes (ENG-BOTS2's x 6,323).
Films: `stampede-upright.mp4`, `stampede-sideways.mp4` (lines 1 and 2, then line 3). Stills: `mends/`.

## Merged, each as its builder announced it
ENG-W6HERD 32ecfacc5, def51dc02, 735f77ed6, 561b2135e, b72fa2e57, 72a4458c4, 47791d3ac, 7f38daaff, c6e38ae7b; ENG-W6A's bases 5a02e1901 and 9c329d67d; the basket 6b849c3a3.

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

## Proposed rule changes (the lead decides)
- level.md: "Harder comes from what he must read, not from width: a gap over 124 px is measured by the hand before it is laid."
- level.md: "A back or a floor that comes and goes is swept at five values, not set at one."

## Hours
Plan 10:59 AM, GO 11:00 AM. First whole level 12:14 PM. Accepted by the lead 1:56 PM. No Hugging Face spend.
