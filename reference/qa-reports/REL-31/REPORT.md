# REL-31: release 0.10.6 candidate (3-1 level maker + 3-2 by hand), steps 0-4

**EXACT NEXT STEP:** the freeze run on GitHub (candidate.yml) is the record. Its results go to the lead by message, and the lead
commits them as `reference/qa-reports/REL-31/FINAL.md` (the lead's plan A). This page covers steps 0-3 and what was found before the freeze.
Every claim is CHECKED (by REL-31, how) or REPORTED (by whom). Logs are in `logs/` (.txt), locks in `locks/`, probes in `probes/`.

## The candidate
- Branch `release-0.10.6`, base 0721eec5e. Merges, all `--no-ff` by hash, none rebased:
  - t-eng-31fix at bcc1e31dc (c5018680a);
  - t-eng-cov31 at b3cf23859 (4a381dc66), then at its tip 2272fbece (3b50b39aa);
  - t-eng-31fix at d9edd9857 (3634a81cb): D's leave-one-out draw on kitLib31's manifest alone; finishProbe.test's green roll found by
    property;
  - t-eng-draw31 at 86b251d3a (4e20f5fa6): ENG-DRAW31's draw-budget fix (the ground ring, glow copies picked by drawn size).
- Each merge is clean (no conflicts), with `npx tsc --noEmit -p .` EXIT 0 after it (logs/tsc*.txt).
- On 3634a81cb (CHECKED in a worktree):
  - `seedlist.ts 1-1 --check` 'PASS (161 seeds...)';
  - w3Level.test + finishProbe.test 14/14;
  - `npm run build:store` 'Store build check passed' (early read).
- The freeze head is the commit that carries this page. The lead's message log holds its hash and run id.
- REL-31's own commits:
  - 72ae98672 and b211cd62f: candidate.yml (below);
  - fbb69af83: timecheck;
  - b9cc3764c: paintcheck known ids;
  - f4a37da38 and ad6eb94ca: gates.yml `!cancelled()`;
  - 4ca290147: What's New;
  - b70136cd8: logs.

## Step 0: candidate.yml (CHECKED)
- deploy.yml's test job steps, copied byte for byte (a `diff` of the 10 lines); `fail-fast: false`; gates via `uses: ./.github/workflows/gates.yml`; no publish job.
- Trigger: `branches: ['release-*', 't-*']` (the lead's 12-05 widening).
- ciTests.test.ts: 4/4 EXIT 0 on each version.
- The first run, 47558867538 on c5018680a, was the early read (results below).

## Step 1 (CHECKED)
- `npx tsx tools/engine/registrycheck.ts`: PASS (18 stages incl. 3-1, 18 lists in CI; 218 s). Log: registry.txt.
- `npx tsc --noEmit -p .`: EXIT 0 on c5018680a (tsc.txt) and on 4a381dc66 (tsc-m2.txt).

## Step 2: lists and lock (CHECKED)
- `lockall.ts --layouts 16 --out`, run three times:
  - on main d64312fb2: 3264 builds, 102 stages (locks/lockall-main-d64312fb2.json);
  - on the merged code (c5018680a's src; built on fbb69af83, which differs only in two reports): locks/lockall-merged-c5018680a.json;
  - the 13 movers on 0721eec5e: locks/lockall-0721eec5e-13stages.json.
- The comparison uses lockall --check's own rule (probes/lockdiff.py). 89/102 stages are unchanged.
- The merge moved ONLY 3-1 and 3-2. Every other mover is release-0.10.6's own, already on 0721eec5e, and was accepted by the lead 12-05:

| Stage | main -> 0721eec5e (release-0.10.6's own) | 0721eec5e -> merged | Why / ruling |
|---|---|---|---|
| 3-1 | 32/32 | 32/32, every part | the level (expected) |
| 3-2 | 32/32 (proto.hints, zones) | 32/32, every part incl. direct, kit | the hand-made level (expected) |
| 1-4 | 25/32 (collectibles, gen2, platforms, vines) | 0 | catches re-laid as one run-on piece (ENG-ROOF 70a480dbf); expected |
| 1-8 | 32/32 (gen2 only) | 0 | metadata only (ENG-LINE31-a 745e8764c); expected |
| 2-7, 2-9 | 32/32 each (gen2 only) | 0 | metadata only (745e8764c); accepted |
| 2-6 | 32/32 (collectibles, gen2, platforms, proto.decor, proto.dress, vines) | 0 | a doubled plank drawn under a wider one, removed; stills 3179939c4 "no visible change", castBots 40/40 (ENG-LINE31-a); the lead opened the stills himself and accepted it |
| 3-3 (18), 3-5..3-7 (32), 3-8 (12), 3-9 (18) | zones only | 0 | the new `glow: true` marker on each dark zone (zones.ts:89, 1958d6e6e); 3-3 layout 1 Normal diffed: nothing else; accepted |

- lockall builds a LISTED stage with no list in memory (seedList.ts playSeedFor: the stand-in), so the lock does not see a change to a
  list's own rolls; `seedlist.ts <id> --check` does.
- `seedlist.ts 3-1 --check`: started at about 2:29 PM ET on 4 loaded CPUs. See the final table for its result.

## Step 3: What's New (CHECKED; approved by the lead 12-05)
- 0.10.6, '2026-12-05', 'Down into the dark', 8 lines, the longest 81 characters.
- whatsNew.test + playerText.test: 86/86 on the draft and 86/86 on the base (the same count).
- Every claim, by file and line, is in the lead's message log. The one he flagged: "Dot shows me how to climb down a tree" is still met.
  - The tip fires at any trunk whose top is a floor (lessons.ts:446, vinePair.ts:35).
  - probes/downTrunks31.mts, over all 100 listed layouts x both settings: 20-24 such trunks each, none with zero.
  - climbDownLesson.test.ts: 2/2.
- The spore puffs line: every listed layout has 3-4 spore zones (probes/spores31.mts).

## Reds found before the freeze, and what was done
| Check | Red | Owner / done |
|---|---|---|
| timecheck | 2 stamps from t-eng-31fix: ENG-DROP-a REPORT.md:3 and READY-31-a REPORT.md:1 wrote the 10:30 PM 12-03 team stop like a stamp (commits made at 10:19 and 9:52 PM) | REL-31, fbb69af83: each now names it 'cutoff 10:30 PM ET'; timecheck PASS. The lead accepted it |
| paintcheck parts 0 and 2 (GitHub) | 5 ids 'FIXED, still listed' | REL-31, b9cc3764c, 383 -> 378 ids. 3-2's was fixed by 8ebc97e0b (DIRECT-32). The four 3-1 ids were already gone on 0721eec5e (`paintcheck --stages 3-1,3-2 --known` there: 1 known id seen, 3-2's; main: all 5); first 3-1 kit commit c9df31ba7, not bisected. Local part 0/3 PASS EXIT 0 |
| coveragecheck (GitHub + local) | FAIL (10): 8 on 0721eec5e already (zone:dark on 3-1 without a bot or channel, 6 unpriced) + 2 from 31FIX (beat:dark rims, move:creep) | ENG-COV31, merged at 2272fbece: coveragecheck PASS (34 pieces) |
| seedlists (1) (GitHub) | `seedlist.ts 1-1 --check`: 'gen2 1-1: no section fits node n8 (ketsu): the pool is spent' | ENG-31FIX (D's draw moved to kitLib31 alone) |
| test (5) (GitHub) | w3Level.test.ts:146 "3-2's C beat": 'seed 1 normal: ocelots on the bricks' sockets 1 !== 2'. 2/2 on 0721eec5e, 1 fail on the merged code | ENG-31FIX (same fix) |
| rolled (GitHub) | finishProbe.test.ts: 3 fails on 3-1 seed 7 (:103, :113, :121). 7/7 on 0721eec5e | ENG-31FIX (re-pinned by property, b5b2770dc) |
| gates job and rolled (GitHub) | a red step SKIPPED every check after it (gates: roadmapcheck, timecheck, clipcheck, kbdcheck; rolled: tipwalk, storyTipScan, teachFirstScan, registrycheck, tierBots, buildcheck) | REL-31, the lead's ruling: `if: ${{ !cancelled() }}` on all 18 steps after the first check (f4a37da38, ad6eb94ca); ciTests + chunkGate 8/8 |

## Run 47558867538 (c5018680a, the early read; CHECKED from its job logs)
- Test shards: 1 '644/643/0 fail, 1 todo'; 2 '893/892/0, 1 todo'; 3 '857/856/0, 1 todo'; 4 '733/733/0'; 5 '820/819/1 fail'; 6 '808/808/0'.
  Total: 4,755 tests.
- Jobs:
  - drawcheck: success;
  - paintcheck 1: success;
  - seedplan: success;
  - seedlists 2, 3 and 4: success;
  - gates: failure (coveragecheck);
  - paintcheck 0 and 2: failure;
  - seedlists 1: failure;
  - rolled: failure;
  - seedlists 5 (1-4, 1-8, 2-4, 3-1): see the final table.

## CI time limit (step 4b; the lead's ruling 12-05, (a)+(b))
- Run 47558867538's 'gates / seedlists (5)' was CANCELLED at its 45-min cap, so it is a time cut, not a result. From its log timestamps:
  - 1-4 PASS in 1.8 min;
  - 1-8 PASS in 0.6 min;
  - 2-4 PASS in 6.8 min;
  - then `seedlist.ts 3-1 --check` ran from 2:30:06 to 3:05:26 PM ET (35.3 min) and was still not done.
- (b) tools/engine/registrycheck.ts weighs each list by its measured CI minutes (CI_LIST_MINUTES, from that run; 1-1, 2-1 and 2-6
  from main's deploy run 46190342997).
  - A list of 20+ minutes checks in a shard alone (LONE_LIST_MINUTES).
  - shardCount counts those shards, and the split stays deterministic.
  - `registrycheck.ts --shards --print`: 6 shards. 3-1 is alone (36 min, a floor); 1-6 is alone (13.9); the other four run 8.4-9.2 min.
  - registrycheck.test.ts has a new test: 3-1 is alone on the real index, plus planted cases (a slow list alone; with no room, it shares).
- (a) seedlists' timeout-minutes 45 -> 90, with the reason in gates.yml. It is a time cap: every listed seed is still checked.

## Step 7, early read on 3634a81cb (CHECKED; the record is taken on the freeze head)
- `python3 tools/testlink/build.py`: 417 files (limit 480).
- `node tools/testlink/smoke.mjs`: 'smoke: OK'.
- probes/stills.mjs on the built page, 3-1 and 3-2 x Normal/Easy x 390x844/844x390: 8 views, 0 errors (stills-early/).
- The 3-1 stills show World 3's opening story (a fresh save), so the record script taps its Skip first.

## Found (for after the release)
- 3-1's single list check takes 35+ min on a GitHub runner, and that is the real slowness. Splitting one list's seeds across shards is a
  named engine job for after the release (the lead, 12-05).

## Lessons applied (RULES.md)
- Truth (rule 1): every line here says CHECKED or REPORTED, and three message times I typed ahead of the clock were corrected the
  same hour.
- Fix the root, never loosen (rule 6): known ids came off a shrink-only list, a deadline was reworded as a deadline, and the CI
  steps were made stricter.
