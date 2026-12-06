# ENG-DROP-a: a judged stage credits a drop's extra air (branch t-eng-dropair, cut from 519b26859)

## EXACT NEXT STEP (stopped for the lead's team stop, cutoff 10:30 PM ET 12-03; nothing running)
Fix: 758e6caaf. Every run on a FROZEN worktree at 758e6caaf (`git worktree add --detach`, link node_modules, `chattr -R +i src tools`,
then `chattr -i src/game/gen2/proven` (the folder's own flag only: seedListChunk.test writes a temp folder there, D115)).
DONE (counts lines copied from logs):
- LOCK (bar c), 4 layouts, all 100 stages, 519b26859 vs 758e6caaf, PER BUILD: 'lockdiff: 400 builds of 50 stages: identical 400 ...
  CHANGED 0' (worlds 6-10, logs/lockdiff-B.txt) + 'lockdiff: 392 builds of 49 stages: identical 392 ... CHANGED 0' (worlds 1-5 without
  3-1, logs/lockdiff-A-no31.txt) + 'lockdiff 3-1: 8 builds: identical 4, threw-on-base-builds-now 0, threw-on-both 4, built-on-base-
  throws-now 0, CHANGED 0' (logs/lockdiff-3-1.txt; 3-1 by logs/lock1.mts.txt, lockall's own loop body, parity proven on 1-1 easy 1).
  = 800 builds: 796 identical, 4 threw on both, 0 changed. 3-1's Easy builds (its existing rolls) identical. 3-1 Normal 1-4 threw on
  base (the leap) and STILL throw: 'no seed of 24 ... builds cleanly (the first: verdict hazard.untaught (normal): a hurt drop at x
  588..678 within 1300 px of the spawn (x 140) ...)': a separate 3-1 content/list fault the leap's throw hid (not this fix).
- SUITE shard 1/6: '# tests 784 # pass 778 # fail 5 # todo 1' (logs/suite-758e6caaf-1of6.txt). All 5 INHERITED: w3Sig31.test PLANT
  (red on 0721eec5e with identical numbers, '# tests 4 # pass 3 # fail 1', logs/w3Sig31-alone-0721eec5e.txt; red on 519b26859 4/1/3);
  petals.test x2, river.test, stageManifest.test (every-stage tests hitting 3-1 Normal's search: red on 519b26859 alone, '# tests 16
  # pass 12 # fail 4', logs/base-3files-519b26859.txt).
CUT (not results): suite shard 2/6 at 285 results, 1 red (chasePiece.test 'chase piece: a stage that lays no chase ...', the same 3-1
  Normal every-stage family, not yet run on 519b26859); shard 3/6 at 124 results, 0 red; 3-1 yield (0 printed). Shards 4-6 NOT RUN.
NEXT, in order:
1. Suite shards 2-6 on 758e6caaf (`npx tsx --test --test-shard=i/6 src/audio/*.test.ts src/game/*.test.ts src/components/*.test.ts
   src/components/**/*.test.ts src/game/gen2/*.test.ts src/game/gen2/worlds/*.test.ts src/game/art/*.test.ts`), two at a time, each
   run_in_background with a 7200000 ms timeout and a wake every 8 minutes (the container is reclaimed after ~20 min with no turn).
   Shards are SLOW now (shard 1: 1 h 43 m; petals/stageManifest/chasePiece/dark/sporeBots ~1 h each): every test that builds every
   stage runs 3-1 Normal's 24-seed search to its end (on 519b26859 it threw at the first seed). Every red: run its FILE alone on
   519b26859; red there = inherited (name it), else mine.
2. 3-1 YIELD before and after: `npx tsx tools/engine/yield.ts 3-1 --from 1 --count 200 --par 2 --json y.json` on 758e6caaf and on
   519b26859 (about 30 s a seed on 758e6caaf; split --from/--count into halves in separate runs so a cut costs one half); the finish
   probe is its rule 'no way to the exit (the finish probe, R-165.662)'. Expect hazard.untaught to dominate Normal's refusals.
3. One report to the lead: the lock line above, the six shard lines with every red classed, the yield and finish-probe counts.

## Where things are (every hash from git)
- 758e6caaf (pushed, ls-remote equal): the fix, its tests, the flight tools, the flown table, the evidence logs.
- The lead's ruling (12-03, after checkpoint 1): bar a' (ONE flown table read by the builder's gapPx and the judge; gapFor's value
  untouched; no closed form in the verdict path), b, c (EVERY stage's lock identical, 3-1's existing rolls included; only rolls that
  threw may now build), d. Doubles down a drop stay on today's rule.

## What changed (file:line at 758e6caaf)
- src/game/gen2/reach.ts:161-180 `LEVEL_DROP` (20 px) and `dropArc(setting, drop)`: for a landing more than 20 px under its take-off,
  `flick` = the flown widest gap every flick lands down that drop's row, `ask` = max(the level band's top, flick - SPARE 5 px).
  Undefined within 20 px of level or past the table (300 px, TOWER.see): judged as before.
- src/game/gen2/dropArcs.data.ts (new, WRITTEN by tools/engine/droptable.ts, never by hand): per setting, a level row (0-20) and 14 rows
  (20-300 px, 20 px each). Each row's figure is the LEAST over every whole drop in it, both ends (the figure is a step in the drop: the
  fall crosses a frame), so a drop between whole px is covered.
- src/game/gen2/pipeline.ts:1495-1500 layLocal: a single `jump` (no block, no bounce cap, no glide) DOWN a drop on a judged stage may
  declare gapPx up to max(gapFor, dropArc.ask). gapFor itself, every share and every seam join (pipeline.ts:2952) are untouched.
- src/game/gen2/pipeline.ts judged11 (about :5070): a single-gap ask more than 20 px down carries its `drop`, unrounded (the builder and
  the judge pick the same row).
- src/game/gen2/verdicts.ts askVerdicts (about :93-105): a single gap down a drop is judged on dropArc: band.out against `ask`,
  arc.single-gap-over against max(the flick link, `flick`); the line says "N px down". verdicts.types.ts: the ask row's `drop?`.
- tools/engine/dropFlights.ts (new): the flight (flight.ts's `dist` with the far top N px DOWN; InputEngine flick; every press from the
  band's take-off spot, 70 px Easy / 55 Normal, to the lip, every 0.5 px run-up phase; 30 AND 25 fps; Normal on the first stage with
  no early-stage help, computed, never named; Easy keeps full help on every stage, engine.ts:7624).
- tools/engine/droptable.ts (new): `--json` / `--render` / `--write` / `--check` (re-flies every drop and compares).
- src/game/gen2/judgedDrop.test.ts (new): see the proof table.

## Proof table (each line copied from its log)
| Bar | Head | Counts line | Log |
|---|---|---|---|
| d RED: judgedDrop tests 1-2 | 519b26859 | # tests 2 # pass 0 # fail 2 (24 of 48 lays threw, all Easy; 36 band.out refusals) | logs/red-judgedDrop-519b26859.txt |
| d inherited red: w3Sig31w.test | 519b26859 | # tests 4 # pass 1 # fail 3 (the same throw) | logs/base-w3Sig31w.txt |
| d base: registrycheck --stage 3-1 | 519b26859 | 2 missing: drawcheck, sheets (listed seed 1/4/7 threw ... reach 114) EXIT 1 | logs/registry-3-1-base.txt |
| a tsc | 758e6caaf | EXIT 0 | logs/tsc-758e6caaf.txt |
| a generalitycheck | 758e6caaf | 26 literals, 26 known PASS | logs/generality-758e6caaf.txt |
| a/b/d judgedDrop + verdicts + w3Sig31w | 758e6caaf | # tests 45 # pass 45 # fail 0 # todo 0, EXIT 0 (w3Sig31w green; verdicts.test's ADR-001 boundary test unchanged and green) | logs/targeted-758e6caaf.txt |
| d registrycheck --stage 3-1 | 758e6caaf | registrycheck 3-1: 1 missing: drawcheck only (not mine); no sheets, no flown miss | logs/registry-3-1-758e6caaf.txt |
| c lock, 4 layouts, all stages, per build | 519b26859 vs 758e6caaf | 800 builds: identical 796, threw on both 4 (3-1 Normal), CHANGED 0, built-then-throws 0 | logs/lockdiff-B.txt, lockdiff-A-no31.txt, lockdiff-3-1.txt |
| suite shard 1/6 | 758e6caaf | # tests 784 # pass 778 # fail 5 # todo 1 (all 5 inherited) | logs/suite-758e6caaf-1of6.txt |
| suite shards 2-6 | 758e6caaf | CUT / NOT RUN (EXACT NEXT STEP) | logs/suite-758e6caaf-2of6.txt, -3of6.txt |

## The flights behind the rule (bar b; logs/droptable-*.txt, every whole drop 0-300 px)
- maxGap's credit (the brief's first bar a) was over what every flick lands on Normal at help 0 at almost every drop 0-240 px (by up to
  17 px: logs/sweep2px-normal-killed.txt), and on Easy at 2-4 px. Hence the flown table.
- Named by judgedDrop's bar-b test (provisional table, the same rows for 140-200 px): Easy 160 px down allows 151 (first fail 178),
  180 px allows 162 (first fail 168); Normal 160 allows 165 (first fail 185), 180 allows 177 (first fail 183). The final table (758e6caaf)
  names the same four (logs/targeted-758e6caaf.txt); every margin is over SPARE. The leap's 120 fits every row 140-200 px.

## Answer for the lead: is normal-w3's LEVEL band its own flight at help 0?
NO. It reuses 143. reach.ts:50 BANDS 'single-gap' { easy 114, normal 143 } is one row for every Normal scope; gapEnvelope (reach.ts:159)
and linkArcs' Normal single gap (reach.ts:141) both read it, never the scope. normal-w3's own flown single-flick (flownArcs.ts:254) is
from70 123 / lastGround 206 / any 233. Flown at help 0, every flick from 55 px before the lip lands a LEVEL gap only to 139 at 30 fps and
129 at 25 fps (0 px), and 126 at its least over 0-20 px (dropArcs.data.ts normal level row, at 1 px). So 143 leans on 1-1's help on every
World 3 stage (and every Normal stage past the help ramp). Not fixed here (the lead's ruling).

## 3-1's numbers with the fix (checkpoint 3)
Lock: done (800 builds, 796 identical, 4 threw on both, 0 changed). Yield and finish probe: CUT at 0 printed (EXACT NEXT STEP 2).

## Found, not mine
- World 3's Normal LEVEL band (for World 3's engine list, its own job): normal-w3 reuses 143 (reach.ts:50 BANDS 'single-gap', read by
  gapEnvelope reach.ts:159 and linkArcs reach.ts:141, never the scope); normal-w3's own single-flick 123/206/233 (flownArcs.ts:254); at
  help 0 every flick from 55 px lands a level gap only to 139 (30 fps) / 129 (25 fps), least 126 over 0-20 px (dropArcs.data.ts).
- 3-1 Normal, unmasked by this fix: every layout's 24-seed search is refused first by verdict hazard.untaught (a hurt drop within 1300 px
  of the spawn, untaught): logs/lockdiff-3-1.txt. The release box's list rebuild will meet it.
- Suite time: every test that builds every stage now runs 3-1 Normal's search to its end (shard 1: 1 h 43 m here); CI's deploy shards
  may pass their time limits until 3-1's list is rebuilt (D99's shape).
- Normal's level band 143 at help 0 (above): every World 3 Normal level gap may ask up to 4 px (30 fps) / 17 px (least, 25 fps) past
  what every flick from the take-off spot lands.
- Easy's level band 114: every flick from 70 px lands only 112 at a 1-4 px drop at 25 fps (dropArcs.data.ts easy level row, at 1 px).
- Doubles down a drop keep today's rule (the lead's ruling): crediting them needs a flight of the LESSER move down the drop too (a
  double-test-gap is a block: one jump must still fail it with SPARE, and one jump also reaches further down a drop), i.e. dropFlights'
  `everyTime` for the single at its BEST timing (hold, any press, coyote) down each row, beside the double flick's every-time figure.
- CI does not run `droptable.ts --check` (about 8 minutes a setting); judgedDrop.test re-flies each row's least drop only. Proposed:
  add it to gates.yml's tool line (not done: CI config is the lead's call).

## Learned
1. A builder's number is also the judge's number: a fix to the envelope (gapFor) without the verdict it feeds only moves the failure
   from a throw to a refusal. Grep the judge (verdicts.ts classify) before naming the shape.
2. gapFor's value has three readers (gapPx, shares, seam joins); read every caller before changing a shared figure.
3. A flown figure in the drop is a STEP (the frame grid), not a curve: sample every whole px and keep the least per row.

## Lessons applied
D7/D24 (read the code, not the summary: the judge and the seam joins), D115 (every run on a frozen tree), D113/D87 (background runs,
inbox read), D153/D159 (lock by hash, counts line), D168 (whole test files of the changed sources), D120 (kept working while the ruling
was out), D143 (20-minute rule named).

## Method update
engine method: before changing a shared figure, list its callers (`grep -n "gapFor("`) and the verdict that judges its output, and run
a read-only scan of the listed kits for the pieces it moves (logs/dropscan.mts.txt is the template).
