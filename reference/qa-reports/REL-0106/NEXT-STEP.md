# REL-0106: EXACT NEXT STEP (the full recipe; REPORT.md has the summary)

RULED (the lead, 12-03, after the hand-over question): OPTION (2), the ENGINE fix, now, BEFORE any list rebuild. Start from
t-rel-0106-w3scope 519b26859 (= release-0.10.6 0721eec5e + normal-w3 + 3-1 judged). The bar, test first:
 a. pipeline.ts gapFor (:186-190) on a JUDGED stage credits a drop's extra air, from the same physics maxGap uses; no stage id, world
    number or brick name in code (generalitycheck clean).
 b. Never more than he can do: prove the widest gap it now allows on EASY at 3-1's drop (120 px over a 160-180 px drop) and one step
    past the new limit with REAL flights (InputEngine, as reference/specs/sims/flight.ts flies): lands every time at the limit; the test
    names the first width that fails.
 c. Every SHIPPED stage's lock IDENTICAL (1-1..2-9 are judged and have small drops). If any moves: STOP, tell the lead the stage and the
    part; the fallback the lead named is to gate the credit on what the scope has flown (a scope with no drop rows behaves as today).
 d. A test RED on 519b26859 (w3-31-sig-ledge-leap unlayable on Easy) and green after; registrycheck's 3-1 'sheets' clean.
 Then lock + yield on 3-1 to the lead, then the ONE rebuild below. JOB 2's probe may run alongside; drawcheck itself runs ALONE.
 If not proven by 9 AM ET tomorrow, the lead re-decides.
ALSO RED, the kit line's (found by the trial suite on 7decd298b, logs/trial-suite-7decd298b.txt, STOPPED at 1545 results, so the rest of
the suite is UNKNOWN): src/game/gen2/darkBots.test.ts (tests 1354-1393, about 38) and darkHarness.test.ts:36 throw 'draft: 3-1 has no
draft row (src/game/gen2/worlds/stageTable.ts DRAFT_TABLE)': they still lay 3-1 as a DRAFT after the kit listed it (D114's shape). Each
must lay the LISTED 3-1 (listedStage) and re-pin by property (D151), never loosened. Run the FULL suite on the box's base first (6 shards).

JOB 1 (flown) waits on ONE lead ruling, sent 12-03: with 'normal-w3', w3-31-sig-ledge-leap's piece d (a jump DOWN 160-180 px, gapPx
[104,120], w3Sig31Ledge.ts) throws on Easy: pipeline.ts:186-190 gapFor on a judged stage returns the band for any rise <= 20 (reach.ts:156
gapEnvelope = bandHi('single-gap'): Normal 143, Easy 114; logs from tools/env31.mts) and never credits a drop's extra air, so 120 > 114
(pipeline.ts:1497). registrycheck 519b26859: 'flown' miss GONE (8 moves in normal-w3, the same 8 Easy flies); new '3-1 sheets: listed seed
1/4/7 threw: ... w3-31-sig-ledge-leap ... reach 114'. Options sent: (1) content: the brick's gapPx to fit Easy's band; (2) engine: gapFor
credits a drop on judged stages, test-first, every judged stage's lock; (3) the brick off Easy. THEN, on t-rel-0106-w3scope + the fix:
 1. frozen worktree; tsc; registrycheck (only 3-1 drawcheck may remain until JOB 2); judgedTable/flown12/builtOnArcs/reach tests;
 2. lock: `npx tsx tools/engine/lockall.ts --layouts 4 --check logs-dir/lock-bea1966b8.json --intended 3-1` (lock-bea1966b8.json is in
    the scratch of this session: re-record it on 0721eec5e with --out first) and a yield sample (`seedlist.ts 3-1 --count 8 --worker 0/1
    --from 1 --to 400 --part x.json`): send both to the lead (its ask (b)) BEFORE the rebuild;
 3. rebuild once: `for i in 0 1 2 3; do npx tsx tools/engine/seedlist.ts 3-1 --count 100 --worker $i/4 --from 1 --to 90000 --part p$i.json & done`
    (about 45 min at 4 cores, alone), then tools/mkparts.py <dir>, 4 x `--merge cI.json --in-order --part qI.json`, `--combine
    q0..q3,order.json`, `--check` (PASS 100, finish probe 0 refused, climb-down counts both settings); stand-in: standIn31.ts must still
    match (re-pick with reference/qa-reports/KIT-W3a/boxaj/run/pickStandIn.mts if not); release.md step 6's widened pin grep; name every
    seed that left and joined (old list dd6455a52 / version d9430556).
JOB 2 (drawcheck, R-165.649): not started beyond reading. ENG-W3LOOK-f/skydraw/judge.txt: upright with the sky 109.10 shrunk>2.5x
(limit 32): protoArt.ts:1055 drawBranchArt 21.35/frame, w3Art.ts:171 drawGlowworm 13.35, bounceArt.ts:134 drawBounce 11.85,
envPlants.ts:57 glowDot 10.00, scenery.ts:3457 renderWeather 8.85 (sideways 78.00, same five). These are SHARED art (every world's
branches, bounce caps, weather), so a resize moves every stage's look: before/after stills at phone size first (the lead's ask), drawcheck
ALONE after, artcheck, then add '3-1' to tools/perf/limits.json scenarios. Probe: reference/qa-reports/ENG-W3LOOK-e/skydraw.mjs (vite dev).
THEN the full gate on the final candidate (tools/lane*.sh: A, P, B, S, L; registrycheck first), PLAY-STORE §6, 4b (3-1 goes in seedlists
shard 5 with 1-4 2.33 + 1-8 0.71 + 2-4 8.51 min (logs/ci-list-minutes-d64312fb2.txt) + 3-1's own --check time: about 25 of 45 min).

