# ENG-48D: the time models count a horn lookout's hold (4-8: typical 122 < 125, rollGuard quick 118 < 120)

Engine line, Opus 5.5 high. Base 8ac91bc22 (t-eng-48f's code head). Branch t-eng-48d. Code head **61ac4e3a6**. CHECKED by me unless
marked. Every 4-8 reading is on a SCRATCH merge with origin/t-direct-48 f19609dd2 (never pushed):
- **A** (the base merge) dbaa62f7d = 8ac91bc22 + f19609dd2;  **B** (my head's merge) e32d5febc = 61ac4e3a6 + f19609dd2.
- Both merges conflict only in three TEST files (w4Runtime.test.ts, w4Puzzles.test.ts, w4Stage48.test.ts, deleted on 48F's side);
  each is taken from t-direct-48 in both merges. No source file conflicts.

## The cause (CHECKED)
- A probe on merge A (castRun kid Normal 4-8 seed 4, the castBots fastest seed, RealPlay.frame wrapped, probe-kid-N-s4-mergeA.txt; 167.0 s on this merge's engine,
  not 145.9): he stands still 79.3 s: **the horn lookout 32.2 s** (seven stops of ~5 s, one behind each veil, x 14723..17790), **the two
  buds 45.2 s** (patience), the other lookouts 0.8 s, the guards and the fruit 0.
- Neither model knew the horn: `stageTime.ts` modelStage walked the stretch as open floor, and eraRoll's variantRoute gave its lookout the
  1.0 s every lookout gets (`beats.ts:190`).
- This base's models have no patience, dive or knot term at all (ENG-R5, ENG-46E, ENG-R6 and ENG-45B are on other lines). The buds are
  therefore uncounted here; that is R5/R6's term, not this job's (see the expected readings below).

## What changed (file:line on 61ac4e3a6)
- `src/game/hornTime.ts` (new), one source of the horn's numbers (capuchin.ts `horn`: look 3 s, away 4 s, offset; the veils over its floor,
  w4Play.ts's own cover rule): `hornStretch` (:28) cuts the stretch (x0 to the nearer of x1 and `fumble`) into open legs and veils;
  `across` (:47) crosses it from an arrival `phase` s into the clock, each open leg inside one turn-away, waiting in a veil otherwise;
  `hornHold` (:68) gives `best` (the soonest over 240 arrivals spread over the cycle: a floor) and `mean` (their average), each less the
  plain walk; `hornSeconds` (:87) sums every horn lookout on the stage. No stage id, world number, seed or x.
- `src/game/stageTime.ts:227` modelStage: `special += hornSeconds(stage, walk at the model's speed, 'mean')` (the lead's ruling A).
- `tools/inspect/eraRoll.ts:205-215` variantRoute: `- hornBeats + hornSeconds(st, the route's own clock, 'best')`: the hold at the quick
  player's best arrival, in place of the 1.0 s lookout beat the beats give a horn lookout (once, never twice).
- `src/game/hornTime.test.ts` (new): 4 tests worked by hand from the lookout's clock.
- Waits NOT added, and why: the collared lookouts' fruit and the guards' gust: the kid's quickest loses ~0.8 s there in all (probe),
  adding them would only push the readings up (the lead's ruling). Each wait added: the horn hold only, 4-8's: typical (mean) 27.1 s,
  quick (best at the route's clock) 8.2 s net of the 1.0 s beat it replaces.

## Proof (logs in this folder)

| bar item | counts line / reading | log |
|---|---|---|
| 4-8 readings, merge A -> B | stageQuality's typical **121.6 -> 148.7 s**, fast 101.3 -> 114.7 s; rollGuard quick **118.3 -> 126.5 s** | times-A.tsv, times-B.tsv, rolls-A.tsv, rolls-B.tsv |
| against the lead's corrected bar (7:51 PM) | quick 126.5 s: under castBots' fastest 145.9 (13.3% under: a little past ~10%, see below); typical 148.7 s: under the kid tier's median 166.9 (castBots s1-40 on 4ed65170a, REPORTED by DIRECT-48), 10.9% under | |
| stageQuality whole, A (red) and B | A `# pass 25` `# fail 1` (test 1: '4-8@null / @371001 / @664213: typical 122 s'); B `# pass 26` `# fail 0` | stageQuality-A.txt, stageQuality-B.txt |
| rollGuard whole, A (red) and B | A `# pass 35` `# fail 1` (4-8: every sampled roll); B `# pass 36` `# fail 0` | rollGuard-A.txt, rollGuard-B.txt |
| every other stage | times (90 stages x 3 layouts): only 4-8's rows moved. Rolls (36 stages x 10): only 4-8's ten rolls moved, each 118.3 -> 126.5 s | times-*.tsv, rolls-*.tsv |
| unit tests | hornTime.test.ts `# pass 4` `# fail 0` | hornTime-61ac4e3a6.txt |
| plant: hornSeconds returns 0 (on a copy of merge B) | stageQuality `# pass 25` `# fail 1`: '4-8@null / @371001 / @664213: typical 122 s'; rollGuard 4-8 `# fail 1`: '117 s for a quick player (needs 120)' x10 (117: the 1 s beat is also gone); hornTime.test `# pass 3` `# fail 1` | plant-stageQuality.txt, plant-rollGuard-4-8.txt, plant-unit.txt |
| tsc | `# tsc on head 61ac4e3a6...` `EXIT 0` | tsc-61ac4e3a6.txt |
| generality | `PASS` | generality-61ac4e3a6.txt |
| touched | first line `# touched 61ac4e3a68858a8f30f16e24297d40da75b5c64b base 8ac91bc22`; 3 changed source files (hornTime, stageTime, eraRoll); `# 25 test files`; `# tests 279` `# pass 279` `# fail 0` | touched-61ac4e3a6.txt |
| lock | record on 8ac91bc22 `lock: wrote 3264 builds of 102 stages`; check on 61ac4e3a6 `lock: 102/102 stages unchanged` | lock-record-8ac91bc22.txt, lock-check-61ac4e3a6.txt |

## What the merge lane should see once R5/R6's patience terms join this line (the lead's ask)
4-8's two buds each cost PATIENCE.settle 0.35 + fill 2.5 + rise 280 / lift 60 = 7.52 s (both on his way: he must ride them up).
- typical: 148.7 + 15.0 = **~163.8 s**: under the kid median 166.9 (1.9% under).
- quick: R6 replaces the beats' 2 x 2.5 s fills with 15.0 s: 126.5 + 10.0 = **~136.5 s**: under the fastest 145.9 (6.4% under).
An estimate: on the release line modelStage also times a laid direct level by its played route (ENG-43A's playedRoute), which this base
does not, so the walk part may differ there; the horn and bud terms add as above.

## Found, not mine
- The quick reading sits 13.3% under 145.9 on this line because the buds are not counted here; with R6 it is ~6.4% under.
- The probe's kid took 167.0 s on merge A, not DIRECT-48's 145.9 on 4ed65170a (the merge's engine differs: 48F's child grace etc.).
- My 7:55 PM stamp to the lead was typed, not pasted (it was queued 7:51). Owned; the lead flagged it.

## Learned
- Work a hand example in the test from the rule's own sentence before trusting the expectation: my first "two legs" count missed that a
  veil is walked during the watch (the function was right, the expectation was not).

## Time
Brief read 7:46 PM ET; report 8:20 PM ET. Budget 1 h, hard stop 9:16 PM.
