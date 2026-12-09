# ENG-GROW: the growth check reads the stages AS PLAYED (ruling B)

Start 4:21 PM ET; end 5:01 PM ET (from `date`): 40 minutes against the brief's 1 h 15; ruling B (4:37 PM) took 24 of its 1 h 30. Cost: $9.74 (get_session cost_usd 9.74436342).
Branch t-eng-grow on c5d66fd1a: f4d3e084 (the work) + this report.

## What happened
1. **Brief A (dropped).** The lever was World 4's old-builder target base 166 s (stageTime.ts, a per-world table) and 4-4's pin 0 -> 1.
   It turned the red green on a merge with b87e0333 (pass 25 / fail 0; World 3 -> 4 whole 180.5 -> 186.9). Kept, never pushed:
   local branch `t-eng-grow-dropped` (26974f8d). **Why it was dropped:** taking stills, I found the game does not build World 4 with the old
   builder. protoStage.ts HAND_STAGES lists 4-1..4-9, and `protoStageEnabled()` was `typeof location !== 'undefined'`: in any browser
   World 4 is the hand-built plans. The old builder builds them only in node, for the generator's own tests. Measured the game's way,
   26974f8d moved NO World 4 layout, only four timers (4-2, 4-4, 4-5, 4-7: +5 s each). So it greened the check by lengthening stages no
   player plays. The lead ruled B: fix the read.
2. **B (shipped).** The growth check judges every stage as the game builds it.
   - `src/game/extraStages.ts` `asPlayed(fn)`: the one switch for the hand-built and the extra stages outside a browser (try/finally,
     nestable); `newStagesOn()` is true in a browser as before, or inside asPlayed. `protoStage.ts` `protoStageEnabled()` now returns
     `newStagesOn()` (the same test as before plus asPlayed). Nothing calls asPlayed but the tests.
   - `src/game/climbTime.ts`: a LAID climb (no ascentChain, no gen2 tower: the hand-built ones) is timed along its quickest route over
     the level check's own reach graph (levelCheck.ts validateStage `inspect`), each step at the old chain's own costs (TIME.ascent; the
     hop2 cut at physics.ts JUMP_RISE), plus ground animals as modelAscent counts them. `modelPlayed`: that for a laid climb,
     `modelStage` for everything else. modelStage and every builder are unchanged.
   - `src/game/stageQuality.test.ts`: "the stages AS PLAYED grow ..." builds every stage through generateStage inside asPlayed (the
     game's own dispatch: direct, hand-built, W2, gen2/listed, 4-D and 5-M, old builder last), the designed layout; gen2 by gen2Model,
     the rest by modelPlayed; every stage must time (a NaN fails, never dropped). The 6 s line, the kinds, the fragment ruling and
     the worlds judged are unchanged (hand-built, direct, W2, Dot's and Meeca's stages are non-gen2, as direct levels were).
     A new planted test: played World 4 at World 3's played median - 7 s RED, - 6 s green.

## Proof (logs: reference/qa-reports/ENG-GROW/logs/, INDEX.md names each; counts lines copied)
| Bar | Result |
|---|---|
| tsc | `npx tsc --noEmit -p .` exit 0 |
| stageQuality.test.ts whole, f4d3e084 (on c5d66fd1a) | `# pass 26 / # fail 0 / EXIT 0` (sq2-base.txt) |
| the same, local merge f4d3e084 + b87e0333 (not pushed) | `# pass 26 / # fail 0 / EXIT 0` (sq2-merge.txt) |
| b87e0333 alone, the old read | `not ok 2 - stages grow ... / # pass 24 / # fail 1` (sq-mr.txt): the red this replaces |
| GROWTH as played, merge | `World 3 -> 4 (old 1g+8o -> old 0g+10o): whole 188.5 -> 224.0 JUDGED`; `World 4 -> 5: whole 224.0 -> 243.8 JUDGED`; World 9 -> 10 229.5 -> 238.2 JUDGED; no break |
| GROWTH as played, c5d66fd1a | World 3 -> 4 whole 173.0 -> 224.0 JUDGED; the rest as above |
| planted red | `ok 3 - the growth check on the played stages fails a played World 4 shortened in the read: 7 s under World 3 fails, 6 s passes` |
| climbTime.test.ts whole | `# pass 5 / # fail 0` (ct.txt): asPlayed off after return and after a throw, a browser unchanged; route vs chain `n 16, mean -4.0%, worst 9.3%`; a cut-off climb reads NaN (planted) |
| the 80 other test files importing protoStage.ts / extraStages.ts | `# tests 728 / # pass 726 / # fail 0 / # todo 2 / EXIT 0`: the 2 are inherited TODO markers (e.g. "4-3 in the real engine ... # TODO the engine's wall check has no bottom") (imp.txt) |
| lock vs c5d66fd1a, 16 layouts, both settings | `lock: 102/102 stages unchanged` / `EXIT 0`: nothing a player gets moved (the gen2 verdicts line is the usual unhashed note) (lock-check.txt) |
| generalitycheck / knowncheck / ciTests | `PASS` / `PASS` / `# pass 4 # fail 0` |
| drawcheck | not run: no draw path changed (the lead's GO on checkpoint (b)) |

Played climbs (typical, designed layout): 3-4 (c5d66fd1a) 116.0 s, 4-1 146.1, 4-3 224.0, 4-6 197.6, 6-8 178.5 (were read as 1.2-16 s).
**Model error:** against the old chain model on the old builder's 16 climbs, mean -4.0%, worst 9.3%, reading short (one +0.6%).
**Bot proof: blocked (inherited).** castBots, real engine: 4-1, 4-3 0/5 every tier both settings; 4-6 middle only 1/5 Normal
(582.8 s), 3/5 Easy (median 588.5, min 386.6); 3-4 (c5d66fd1a) middle Easy 2/5 (median 335.9, min 198.5); 5-8 (an old-builder climb
the game plays) 0/4 every tier. Finishes include rescues, so they are upper bounds, not timings (cb-*.txt).
**4-7 (the lead's question):** castBots seeds 1-10 both settings, all tiers: PASS 0/10 everywhere (Normal: 215-414 lives lost to pits;
Easy: "shrine rescued"). No quick median exists; the model's 103.9 s is unconfirmed either way.

## Found, not mine (follow-up list)
- The bots do not finish climbs (hand-built or old: 3-4, 4-1, 4-3, 4-6, 5-8) nor 4-7 (beside reference/qa-reports/bot-fix/README.md:204, 4-7 Normal 8.2 lives a minute to pits). A climbing skill is its own engine job.
- stageQuality tests still reading the old builder for stages the game builds by hand (2-8, 3-5..3-9, 4-1..4-9, 5-1..5-5, 6-8, 7-4,
  8-4; 3-4 on c5d66fd1a), and never reading 4-D / 5-M: L39 (125 s floor: as played 4-7 103.9, 4-D 126.1, 5-M 32.5 by the model),
  L163, L173, L186, L205, L233, L259, L274, L290, L304, L318, L325, L333, L346, L360, L368, L385, L409, L417.
- 5-M models at 32.5 s as played and 7-4 (the slide) at 40.4 s: their own models need a read.
- `scripts/seed-levels.ts` at c5d66fd1a would also move 3-3 (1 -> 0, a direct level: unused) and 10-7 (1 -> 0).

## Learned
- Before changing what a check measures, build the stage the way the game does (`asPlayed`, or any browser path): node and the
  browser build different stages for 23 ids, and a test that passes in node can be judging stages nobody plays.
- The old builder's median jumps with its target (165 s -> 178.1, 166 s -> 186.9): its length loop takes the first build in a window.
