# ENG-R6: the roll guard's quick model counts the patience wait, once (4-3 read 118 s on every roll, needs 120)

Engine line, Opus 5.5 high. Base c609c46d2 (release-0.10.14, the frozen candidate). Branch t-eng-r6. Code head **7fd5ea20a**.
CHECKED by me unless marked.

## The cause (CHECKED)
- rollGuard reads `tools/inspect/eraRoll.ts` variantRoute (`:186-214`): the quick route's beats (`beats.ts` findBeats: moves plus every
  beat's `dur`) and the gaits', rails', bead rooms' and wants' holds. No patience term of its own.
- But the beats were not blind to the spots: `beats.ts:226-229` adds every patience spot near the route samples as a beat lasting its
  `fill`, any kind, on his way or not. So 118.1 s already held the fills; it lacked each spot's settle and every lifting bud's rise
  (bud r3 520 px, r7b 260 px at PATIENCE.lift 60 px/s: 13.0 s), and counted the fill of spots that are not on his way.
- A first version (79331a091, pushed, superseded) added patienceSeconds on top of the beats: one frond spot then moved the reading 8.35 s,
  its fill twice. Caught by the unit test; fixed in 7fd5ea20a.

## What changed (file:line on 7fd5ea20a)
- `tools/inspect/eraRoll.ts:205-213` variantRoute: `time = br.total - beatFills + ... + patienceSeconds(st, through)`. `through` = the
  platforms the quick route stands on; `beatFills` = the durations of the beats' 'patience spots' beats. The patience wait in the quick
  model is now stageTime.ts patienceSeconds (ENG-R5's, on this base: patience.ts's numbers, one source), counted once. beats.ts is unchanged
  (its patience beats still feed the beat measures: dead time, mix, quiet stretches).
- `src/game/rollGuardPatience.test.ts` (new).

## Proof (logs in this folder)

| bar item | counts line / reading | log |
|---|---|---|
| rollGuard whole file | `# pass 36` `# fail 0` (every stage of Worlds 1-4) | rollGuard-7fd5ea20a.txt |
| 4-3 quick, all 10 rolls | **118.1 -> 131.1 s** (floor 120) | rolls-base-c609c46d2.tsv, rolls-7fd5ea20a.tsv |
| vs castBots | fastest 124.6 s (adult **Easy**, REPORTED by REL-44): +6.5 s. rollGuard builds **Normal** rolls; a fast adult on Normal, c609c46d2, seed 1 (my probe): **143.0 s**, so the floor sits 11.9 s under a real Normal run. (Easy's fills are shorter: adult E stood 2.9 s per frond, Normal 4.4 s) | adultN1-probe.txt, adultE1-probe.txt |
| every other stage | all 360 readings (36 stages x 10 rolls) diffed: only the three stages with patience spots moved, all up: 4-3 (12 spots) +13.0 s every roll; 4-6 (9 mists) 186.8-207.6 -> 201.9-213.7 s (+6.2 to +15.2); 4-9 (1 mist) 271.3-342.2 -> 274.7-345.5 s (+0.4 to +4.8). Every other stage identical | rolls-*.tsv, spots-by-stage.txt |
| unit test | rollGuardPatience.test.ts `# pass 1` `# fail 0`: 4-3 roll 1, one frond spot fewer (its bridge left, the same 45-segment route) reads exactly its settle + fill (4.35 s) less | rollGuardPatience-7fd5ea20a.txt |
| plant: eraRoll.ts back to c609c46d2's | unit `# pass 0` `# fail 1` ("the frond's wait: 4.000 s vs 4.35 s"); rollGuard 4-3 `# fail 1`: '?layout=0: 118 s for a quick player (needs 120)' x10, the release red exactly | plant-unit.txt, plant-rollGuard-4-3.txt |
| tsc | `# tsc on head 7fd5ea20a...` `EXIT 0` | tsc-7fd5ea20a.txt |
| generality | `PASS` | generality-7fd5ea20a.txt |
| touched | first line `# touched 7fd5ea20adcb46b85aa33ac7b45fe94f586432d9 base c609c46d2`; `# 16 test files` (1 changed source file: eraRoll); `# tests 146` `# pass 146` `# fail 0` | touched-7fd5ea20a.txt |
| lock | record on c609c46d2 `lock: wrote 3264 builds of 102 stages`; check on 7fd5ea20a `lock: 102/102 stages unchanged` | lock-record-c609c46d2.txt, lock-check-7fd5ea20a.txt |

DIRECT-43's new 4-3 head (the chimed gust lane): landed (d9c6cb205: two chimed wind lanes, 11 lines in level43.ts). My head + that file: 4-3 quick **132.5 s** on all 10 rolls, rollGuard 4-3 `# pass 1` `# fail 0` (rollGuard-4-3-with-direct43-d9c6cb205-level43.txt). The fix does not depend on it: c609c46d2's 4-3 reads 131.1 s.

## Found, not mine
- Real runs stand still at EVERY spot, the two off the quick route too (bud r5, bud B): adult E seed 1 (124.9 s) 49.0 s, kid N seed 1
  (144.3 s) 67.1 s, adult N seed 1 (143.0 s) 67.1 s. The bots' waits exceed the model's because they grow spots the quick route skips.
- My 4:52 PM message to you said the term would read 172.6 s: that sum was the double count (the beats' fills plus the term). The true
  one-source reading is 131.1 s. The "~40 s route over-read" I named there does not exist; withdrawn.

## Learned
- Before adding a wait to a model, look for where it already counts part of it (here a beat's duration): plant one piece away and check
  the reading moves by exactly that piece's own numbers.

## Time
Brief read 4:39 PM ET; report 5:06 PM ET: about 27 min (the double count cost one round). Budget about 40 min, hard stop 5:39 PM.
