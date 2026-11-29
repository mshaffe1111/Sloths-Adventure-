# ENG-TIME-b: land R-165.615 (glow stops in the time model). Stamped Sat 11/28 7:19 PM ET (`TZ=America/New_York date`)

## Status: NOT LANDED (blocker: a dark plant stops biting); t-eng-w3 untouched at 68bd86b2
FROZEN 4443b8430 = ac8bbefb0 + t-eng-w3 4c7712a9d by hash, clean; vs that tip only src/game/gen2/pipeline.ts + glowStops.test.ts.
LANDING merge e2755f66d (local, NOT pushed: it is red) = 4443b8430 + t-eng-w3 68bd86b2 (the glow marker) by hash, clean; vs 68bd86b2
the same two files only. Rebuild it: `git merge --no-ff 68bd86b2068b6b1decda9b6dbc45890cf1bd5286` on 4443b8430.

## THE BLOCKER
darkBots.test.ts:323 'no end picked under that run (noOpenEnd, the plant): the expert stands over the shrine by roll 15's right wall
until stranded (RED)' (noopen-*.txt): tip 68bd86b2 pass 1 / fail 0; freeze 4443b8430 pass 0 / fail 1; landing e2755f66d pass 0 /
fail 1 ('stranded by the wall (shrine at 138.2)'). Its green pair (ok 38) passes: roll 15 moved to where the plant cannot fail. Cause:
gen2Model + glowStops moves the DARK TOY's rolls (darkHarness.ts: 3-1's draft row, manifest frozen, the clock NOT frozen). Law 22: no
test changed. Ruling asked of the lead: (a) the dark lane re-finds the stranding roll on the new clock, then land; (b) the toy freezes its
plan against the clock.

## Counts on the frozen hash 4443b8430
- tsc EXIT 0; generalitycheck PASS (68 engine files, 26 literals, 26 known).
- Lock (base `lockall --layouts 16 --out` on 4c7712a9d: 3264 builds of 102 stages, EXIT 0; `--check` on the frozen tree, chattr +i
  src tools): RUNNING at the line (late counts to t-eng-time-late)
- D168 set (every test file importing pipeline.ts + glowStops.test.ts, 135 files, an unfrozen copy): RUNNING at the line, 0 not ok so far (late counts to t-eng-time-late)
- CI 'rolled' line (CI=1 FORCE_COLOR=1, pipefail; ciline.txt): tools tests 111 / pass 110 / fail 0 / todo 1 (the chase-bot todo,
  'measured 1 of 3 (ENG-B4)'); tipwalk PASS; registrycheck PASS (14 stages, 14 lists); tierBots 9 / 9 / 0; buildcheck FAIL (1-1 p95
  238 ms Normal, 156 ms Easy vs 150) at load ~10 on 4 CPUs; re-run alone: PENDING (needs the machine idle; late counts to t-eng-time-late). glowStops returns 0 on 1-1 after one zones scan.

## Counts on the landing merge e2755f66d (land-recheck.txt)
- tsc EXIT 0; generalitycheck PASS. glowStops.test + dark.test + darkBots.test: tests 66 / pass 65 / fail 1 (the blocker only).
- 3-1's row (t-kit-w3a 0288a6496, ENG-TIME's row, merged over it in a scratch tree; GEN2_DRAFT=3-1, ENG-TIME's probe/*.mts):
  n13 laid 7/5/5/5 Normal and Easy, grew 6/4/4/4: UNCHANGED. glowStops typical/fast, before -> after: Normal and Easy seeds 1, 3
  unchanged; Easy seed 2 15.7/15.9 -> 14.7/15.0, seed 4 19.6/19.9 -> 18.7/19.0 (range 14.7-20.4 s typical). Modelled: Easy s2
  174.7/150.6 -> 173.8/149.7, s4 178/153.5 -> 177.1/152.6; all else identical. On 4443b8430 (no marker) the same 8/8 rows: the marker
  adds 0; the 0.9 s comes from 4c7712a9d's darkRims (R-165.601), as ENG-TIME predicted.

## Lessons applied
D59, D153 (lock base --out / --check with counts), D159 (lock base by hash), D168, CI #93, D138 (no new work past the line), release.md
4c (CI line beside the shards), README (timing gate re-run alone before red), law 22 (no test changed to pass).

## Learned (proposed rule)
- D168's import grep is DIRECT only: pipeline.ts feeds every built stage, but darkBots.test reaches it through libstage/draft, so the
  135-file set missed the one red. For a change to a file every build passes through (pipeline.ts, kit, physics), the pre-freeze set is
  every test that builds a stage (or the full suite), not the importer grep. A gate first: R-165.579's tool should follow imports
  transitively.
- A toy row freezes its pieces but not the clock: any time-model change re-rolls the toy and can silence a plant. darkHarness's note
  should say so (the dark lane's file).
- Five gates at once on 4 CPUs push a timing gate (buildcheck) over budget; run timing gates alone.
