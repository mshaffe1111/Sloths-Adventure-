# DIRECT-63: 6-3 "Root to Root", the slow stampede

**State, Wed 12-23, 1:08 PM:** all nine beats, the lead's mends and DIRECT-57's two changes are in, on World 6's third push. The lead plays it next.
**Next step:** the lead's word; then the full proof once, on the final head: castBots 1 to 40, the unit suite, the lock, drawcheck, frame time.

## Counted at a450b01cca77cfeba3334a0df96fffe6a46f0be5
- **Bots**, whole level, 25 runs: all to the door, none lifted on, fastest 124 s (`logs/bots-a450b01cc.txt`).

| | Runs | Seconds | Tries lost |
|---|---|---|---|
| child ("kid"), Normal | 8 | 124 to 129 | 1 0 1 1 0 0 0 0 |
| slow child ("child"), Normal | 4 | 151 to 180 | 0 0 0 0 |
| grown-up, Normal | 7 | 126 to 131 | 1 0 0 0 0 0 0 |
| child, Easy | 6 | 124 to 126 | 1 0 0 0 0 0 |

- **The hand 1.2, whole level** (`logs/hand12-whole-level.txt`): no misses on any plain hop. Its misses are all at the herons, because it does not wait for her lift.
- **The hand 1.2, the stampede's two lines** (laid bare; 200 crossings, on 55689bae6, the same lines): line 1 child 7 in 100, grown-up 5, all at the leap to the late calf; line 2 none. **The otter:** a player who does not read the rings is hit 41 in 100 (child) and 95 (grown-up).
- **6-3's own test:** 10 of 10, with pickupCheck in it. The level check: 0 problems, both settings.

## The lead's changes
1. The ride over gray is out. Gray water first moves under him in the stampede.
2. The two middle otters and the dry roots are out; a manatee to stop on in each group.
3. The tired calf is third in line 2; the otter rings before he lands on the fourth.
4. The door stands on the last root, over clear water, past a hung board and a ridge.
5. A late back lies only past a manatee.
Films: `stampede-upright.mp4`, `stampede-sideways.mp4`. Stills: `mends/`.

## Merged, each as its builder announced it
ENG-W6HERD 32ecfacc5, def51dc02, 735f77ed6, 561b2135e, b72fa2e57, 72a4458c4, 47791d3ac, 7f38daaff; ENG-W6A's bases 5a02e1901 and 9c329d67d; the basket 6b849c3a3.

## A cause I got wrong
I told the lead and ENG-W6HERD that the late back made the bots fall at x 18660 to 18930. It did not: the bots saw the herd as one long floor. ENG-W6HERD mended it.

## Tests that named 6-3
Five sampled 6-3 as a rolled stage and now ask `rolledSample.ts` for one by what they need (forgive, directLevel32, firstTimerBot, snakeCam, vineSnake), two lists dropped 6-3 (gen2/game, gen2/w6Game). All green when last run; the old maker's long test ran before the last two merges.

## What changed outside level63.ts
Its rows (registry, stagePlan, journal, length, seeds, lines), the old mirror aside taken out, 6-3 off the old maker's lists, `tools/engine/d63bots.ts` and `d63shoot.mjs`.
