# ENG-COV31: the difficulty meter prices World 3's dark and its spore clouds (branch t-eng-cov31, base t-eng-31fix bcc1e31dc)

## EXACT NEXT STEP
The lead merges **t-eng-cov31** (code head 5547b346c; the commits after it are this report, docs only) into the release candidate and runs the full set there once.
Nothing is owed on this job. The next engine job is in "Found, not mine" (move:creep and creature:ocelot, before 3-2's draft is listed).

Written 2:55 PM ET, Sat 12-05 (from `date`). Everything here is CHECKED by me (ENG-COV31) in a clean worktree unless it says REPORTED; logs in `logs/`, probes in `probes/`.

## The fault, in the code
`tools/difficulty/score.ts` scoreStage's 'Z' branch refused any hazard beat with no rule (`unpriced`), and it throws at the FIRST one.
So CI's ten lines named only zone:dark. Behind it (probe, `logs/3-1-pieces-probe.txt`): 3-1 also lays 3-4 **spore clouds** a roll
(zone:spore, no bot and no channel on the table) and its dark holds 3-4 lights **on a clock** (a puff's glow). Three things to price, not one.

## What changed (4 files; no layout, generator, engine or src file; the gate and the known list untouched)
| file | change |
|---|---|
| `tools/difficulty/score.ts:743` `darkOpen`, `:759` `darkChallenges` | THE DARK, rim by rim. A stop at a rim whose glowworm sleeps (beats.ts 'dark rims') = `deadlineBits(open)`: open = dark.ts's own reaction (`DARK_LAND_REACT`, 0.3 s Normal, 0.48 s Easy) + the room past its stopping distance (`darkStop`) at a run, on the room the route had on that ledge. A rim lit on a clock = `windowBits(period, lit - DARK_AHEAD)`, the rule's go window. A miss costs what a fall there costs (`costAt`). REFUSED, never 0: a dark with no glowworms (Worlds 6 and 8's fireflies), a glowworm dark gen2 did not lay, a stop no rim owns. |
| `score.ts:828` `sporeChallenges` | THE SPORE CLOUD: a timed crossing on its own clock, the falling pod's form (`podCrossing`) on zones.ts `sporeClearTime`, less the time the route is in its box. No heart (the cloud only slows him). |
| `score.ts:1262-1264`, `:1302-1303` | the zone's own beats are skipped in the 'Z' loop (priced by the two channels, not twice). |
| `reference/design/meter-coverage.json` | rows: zone:dark and beat:dark rims (bot `FirstTimerRun.glowWait`, channel `darkChallenges`), zone:spore (bot `FirstTimerRun.glowRimsOf`, channel `sporeChallenges`), move:creep (bot `FirstTimerRun.rootPlan`, channel null: no built stage uses it). |
| `tools/difficulty/darkChannel.test.ts` (new, 11 tests), `.github/workflows/gates.yml:157` | the channel's test, and its name added to the list CI runs (ciTests fails on a test file no workflow runs). |
No new number anywhere: every price is built from dark.ts, zones.ts, physics.ts and the route.

## The bar
| item | counts line | log |
|---|---|---|
| coveragecheck, base bcc1e31dc | `coveragecheck: FAIL (10)`, 32 pieces used (CI's ten lines) | coveragecheck-base-bcc1e31dc.txt |
| coveragecheck, head 5547b346c | `meter coverage: 19 built stages (1-1 ... 2-9 3-1), 34 pieces used, 5 known gaps` / `coveragecheck: PASS` (the same on b3cf23859) | coveragecheck-5547b346c.txt |
| tsc | exit 0 on b3cf23859 and 5547b346c | tsc.txt |
| new test, red first | on the base it could not load (no channel); 11 of 11 now | gate-tests-5547b346c.txt |
| planted, throwaway worktree | the 'Z' skip removed: CI's own line `unpriced piece zone:dark (3-1 x 140)`, 1 fail; a flat price for the room: 2 fails | plant1-, plant2- |
| the meter's nine test files (dark, coveragecheck, score, cage, snap, wheel, liana, line, ride) | `# tests 68 # pass 68 # fail 0` (b3cf23859); dark + coveragecheck again on 5547b346c: `# tests 19 # pass 19 # fail 0` | meter-tests-, gate-tests- |
| the other importers of the meter (rowWheels, w1Arc16) and ciTests | `# tests 17 # pass 17 # fail 0` | other-importers- |
| score.ts --check; knowncheck; generalitycheck | `check: 14 planted cases pass`; `PASS`; `75 engine files ... 26 literals, 26 known` `PASS` | score-check, knowncheck, generality |
| NOTHING ELSE MOVED | every other built stage (18) x 2 settings x seeds 1-3 = 108 readings, base against b3cf23859: byte-identical (`cmp`) | scores-18-stages-*.txt |
| nothing hides behind them | 3-1, seeds 1-3, both settings: all six scored; every piece 3-1 uses has its bot and channel | 3-1-pieces-probe.txt, 3-1-reading-5547b346c.txt |
5547b346c differs from b3cf23859 only in one row's bot name and note (meter-coverage.json); the gate and its two tests were run again on it.
**The base branch moved while I worked:** t-eng-31fix went bcc1e31dc -> 73facf419 (one commit: pipeline.ts, types.ts, w3.ts; none of my files).
A trial merge of my head with it, local only, never pushed: `coveragecheck: PASS` (19 built stages, 34 pieces used, 5 known gaps), the dark test
`# tests 11 # pass 11 # fail 0`, tsc exit 0 (coveragecheck-trial-merge-73facf419.txt). timecheck over my commits: `PASS`. roadmapcheck could not
run here (`FAIL (13)`: it needs every branch's history, which this clone does not hold): not run, not mine; the release head runs it.

## What 3-1 reads now (seeds 1, 2, 3)
Normal: points 26.3 / 45.8 / 23.0; 19-23 dark stops at 0.65-2.12 bits; 3-4 clouds at about 1.45 bits. Easy: points 24.4 / 32.1 / 19.3;
19-22 stops at 0.44-1.62 bits; 4-6 clouds; one wait at a puff-lit rim, 2.32 bits. A challenge under 1 bit scores no points (the meter's FREE_BITS).

## Found, not mine (for the lead's ruling, not tonight)
1. **move:creep has a row but no channel; the gate will refuse it the day 3-2's draft is listed or World 3 joins shippedWorlds.**
   CHECKED on the 3-2 draft (read-only probe, run before the lead's "do not" reached me; nothing changed by it): the gate would refuse
   exactly two pieces there, move:creep (5 a roll) and creature:ocelot (5-8 a roll; the table has no bot and no channel for it).
2. **The spore's bot is thin.** The bots read the puff's clock where it lights a rim, and fly their jumps drowsed, but no tier WAITS a
   plain cloud out before walking through. They prove a cloud never stops him, not the timed crossing's price. Said in the row's note.
3. **Easy reads harder than Normal at a puff-lit rim** (2.32 against 1.97 bits on the same clock): the dark rule gives Easy a 1.6 s read
   before he may go (DARK_AHEAD), which leaves the shorter go window. The rule's number, not tuned here.
4. Not priced, said in the code: a landing already lit asks nothing extra (its jump is priced as any jump); a jump taken drowsy is
   priced awake (the lay keeps it in reach); METER-COVERAGE row 28's sight radius for the bots is still open (they see the whole stage).

## Learned
- The meter throws at the first piece it cannot price, so a coveragecheck red can hide more. Before pricing, list every piece the stage
  uses against the table (`probes/pieces.mts <stage>`): one minute, and the whole job is known.
- A channel that skips a beat in the 'Z' loop must refuse what it cannot read, or the skip becomes the silent 0 the gate exists to stop.

## Hours and cost
One session, started 2:33 PM ET, the bar green at 2:49 PM, proofs done 2:54 PM: about 25 minutes against a 2 h 15 min budget. get_session
gives no dollar figure; the lead has the billing view.
