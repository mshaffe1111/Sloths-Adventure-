# REL-1213: which local results on 7e4cb3b59 could carry to the fixed head (for the lead's ruling)

Written 2:56 PM ET 12-14 (from `date`). The lead's set E (12-14 2:50 PM): `src/game/direct/level39.ts`, `src/game/stageSheets.ts`,
`src/game/dotLinesData.ts`, and every test or tool file. The fixes seen so far (fetched 2:54 PM; CHECKED by `git diff --name-only`):
- t-direct-39 7d034fe98..b2aa15360: `src/game/direct/level39.ts`, `src/game/directLevel39.test.ts`, `src/game/groundwork.test.ts`,
  `src/game/thread.test.ts` (and reference/ only). stageSheets.ts (#10) and ringKillsCounted (#6) not yet in it.
- t-eng-route39 7d034fe98..76bb75341: `src/game/wantTime.ts` (NEW; imported ONLY by `tools/inspect/eraRoll.ts` and its own test:
  `git grep -l wantTime origin/t-eng-route39 -- src tools`), `src/game/wantTime.test.ts`, `tools/inspect/eraRoll.ts` (one term added to
  `variantRoute`'s `time`: `+ wantFloor(...)`; RULES, isClimb and buildRoll untouched). The ENG-CAM39 11b coverage row is in reference/.

## Strictly, none
Every local check that builds or draws a stage loads the whole game: the direct registry (so level39.ts), Dot's lines (dotLinesData.ts)
and, on a page, the preload table (stageSheets.ts). So no result depends ONLY on files outside E. The carry candidates below never build
3-9 and read only OTHER stages' rows of those files; each carries if (a) the final diff of level39.ts / stageSheets.ts / dotLinesData.ts
touches only 3-9's rows (a hunk check), (b) the lock on the new head is 101/102 with only 3-9 moving, (c) no other non-reference file changes.

| Result on 7e4cb3b59 | Reads from E | Candidate? |
|---|---|---|
| drawcheck, the gate's 24 scenarios x 2 = "played 48 of 48", PASS (1000 s) | the built page (all three files bundled); 3-9 is NOT in limits.json's 24 scenarios | YES, under (a)-(c) |
| castBots 2-1 s1-12 + 2-7 s1-12 both, 216/216 shrine, 0 rescues | castBots.ts (RULES, isClimb from eraRoll), firsttimer.ts (buildRoll from eraRoll): the parts read are unchanged; wantFloor is 0 with no wants | YES, under (a)-(c) |
| validate + world1, 41/50 = the known 9 | tools/validate/core.ts pickRoute -> variantRoute (its `time` gains wantFloor: 0 on World 1, no wants) | YES, under (a)-(c) |
| clipcheck, "PASS (83 known)" | the built menus (stage names, What's New); no 3-9 row text changes in the fixes so far | YES, under (a)-(c), plus no stage name or menu text changes |
| drawcheck 3-9 (2 of 2) | draws 3-9 | NO: re-run |
| castBots 3-9 s1-40 both | plays 3-9 | NO: re-run |
| page plays x4 + lines traces + stills | play 3-9 | NO: re-run |
| test link build + smoke | built from the head | NO: re-run (seconds) |
| BASE_PATH vite build + chunkcheck; build:store | the bundle's bytes | NO: re-run (seconds) |
| registrycheck; lock vs main; directLevel39.test | read 3-9's row / sheet | NO: re-run |
| sayspage 3-9 (+ all) | cannot run (no closing giant) | n/a: CANNOT RUN either way |
