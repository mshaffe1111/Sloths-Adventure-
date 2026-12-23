# DIRECT-63: 6-3 "Root to Root", the slow stampede

**State, Wed 12-23, 12:14 PM:** all nine beats laid and playable, start to door. On World 6's base 5a02e1901 (its own lock and bots were still running when it was announced).
**Next step:** the lead's word on how hard; then the shared hand where it can read, drawcheck, castBots 1 to 40, the lock, the unit suite, on one final head.

## Counted on this branch, no repairs
- **Bots**, whole level, 21 runs: all to the door, none lifted on (`logs/bots-whole-level.txt`). Fastest 151 s.

| | Runs | Seconds | Tries lost |
|---|---|---|---|
| child ("kid"), Normal | 4 | 151 to 156 | 1 0 0 1 |
| slow child ("child"), Normal | 3 | 209 to 251 | 4 2 1 |
| grown-up, Normal | 4 | 155 to 159 | 0 0 0 0 |
| middle, Normal | 3 | 170 to 178 | 1 0 1 |
| expert, Normal | 3 | 166 to 218 | 1 0 7 |
| child, Easy | 4 | 154 to 158 | 0 0 2 1 |

- **6-3's own test:** 9 of 9. It flies 66 double jumps at each heron's ledge and the breath's bank, both settings: none lands. The level check: 0 problems, both settings.
- **Lines** (`logs/lines-said.txt`, 8 plays): all nine come up; three of them not in every play (turtle, heron, calf). His yawn line and Dot's are up 1.5 to 3.3 s, less than their reading time: he steps off her.
- **The shared hand** on the stampede (`logs/hand-stampede.txt`): a child misses about 1 and 3 in 100 on the old two lines, about 2 and 12 on the lead's decisions.

## Known, by number
1. Started from beat 7's flag, the grown-up bot, seed 4, falls four times at x 18660 to 18930 and is lifted on twice: it double-jumps over the turtle to where the late manatee is not up yet. The bots' map draws the herd as one floor. In the whole-level run the same seed does not.
2. Expert, seed 3: 7 tries lost, 4 of them at x 18967 to 19014.

## Tests that named 6-3
Five sampled 6-3 as a rolled stage and now ask `rolledSample.ts` for one by what they need (forgive, directLevel32, firstTimerBot, snakeCam, vineSnake), two lists dropped 6-3 (gen2/game, gen2/w6Game). All green when last run; the old maker's long test ran before the last two merges.

## What changed outside level63.ts
Its rows (registry, stagePlan, journal, length, seeds, lines), the old mirror aside taken out, 6-3 off the old maker's lists, `tools/engine/d63bots.ts` and `d63shoot.mjs`.
