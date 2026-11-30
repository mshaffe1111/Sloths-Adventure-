# KIT-W3-SHARED-b: World 3's shared candidate, box 2 (t-kit-w3-shared). Hand-over written 11:41 AM ET Mon 11-30 (by `TZ=America/New_York date`)

## EXACT NEXT STEP
NOT FROZEN YET, NOT LANDED. Code head **t-kit-w3-shared 673cd050f** (pushed, ls-remote equal); this REPORT commit sits on top (docs only).
:142 is GREEN (the lead's ruling B). Every gate of step 5 was STARTED on clean copies before the line and runs on; nothing new starts.
1. **Read the gate files** in `gates/` (each ends with an `exit N` line; a file without it is NOT RUN / still running). If this box's
   counts arrived late they are on `t-kit-w3-shared-late` (never on this branch) and in a message to '@parent'.
   - head 673cd050f: `suite1of3-673cd050f.txt`, `suite2of3-…`, `suite3of3-…` (CI's glob, `--test-shard=i/3`), `ciline-673cd050f.txt`
     (gates.yml:157), `lockall-check-673cd050f.txt` (`--layouts 16 --check base.json`), `known16-673cd050f.txt` (the 16
     ciTests.known.json files, same 16 on both trees), `drawcheck-673cd050f.txt`;
   - base 0060fbd26: `lockall-out-base-0060fbd26.txt` (`--layouts 16 --out base.json`), `known16-base-0060fbd26.txt`.
   The bar: 0 fail except the reds inherited from the base, each named by file:line from the SAME run on both trees (known16 is the
   one gate run on both). Lock: shipped stages byte-identical; World 3 draft stages moving is expected (the bricks), each named.
   At 11:41: shard 1/3 366 ok / 0 not ok, shard 2/3 327 / 0 (partial).
   **DONE on the base 0060fbd26 (11:47):** lock recorded, 'lock: wrote 3264 builds of 102 stages', exit 0 (base.json lives in this
   box's scratchpad: if the container is gone, re-record it on 0060fbd26 by hash with the same `--layouts 16`); the 16 known files
   **114 tests, 100 pass, 14 fail** (LANDER-e's freeze line on 0060fbd26 reads the same 100/14: the inherited reds; name each by
   file:line against the head's run, `known16-base-0060fbd26.txt`).
   **DONE on the head 673cd050f (11:54): the lock, 'lock: 102/102 stages unchanged', exit 0** vs 0060fbd26's base.json, same
   `--layouts 16` (`lockall-check-673cd050f.txt`; its 'gained verdicts and drops (not hashed)' line names 37 stages, a note, not a move).
   At the line (11:55): shard 1/3 754 ok / 0 not ok, shard 2/3 464 / 0, both still running; shard 3/3, the CI line, known16 on the head
   and drawcheck queued behind them in this session (results -> t-kit-w3-shared-late + '@parent').
2. If all green: **FREEZE -> '@parent'** with every counts line; land only on 'your turn' (after the moonlight stair and the thorn shelves).
3. **Step 4, the stills: CUT from this box, NOT SHOT** (my call at 11:40: no listed row lays the bricks; 3-2..3-9 are drafts, so it
   needs a draft harness, not shoot.mjs). The plan: ENG-LURE's pattern (commit 6a3b68110, `reference/qa-reports/ENG-LURE/stills/toyshoot.mjs.txt`
   + `prep.mts.txt`): `__GEN2_DRAFT='3-2'` + tools/engine/draftBoot.ts, `LISTED['3-2'].kit` swapped for a kit whose pool is W3_LEVEL
   (the probe's kit in `probe/cbeat32.mts` with CODE_32 lays most of them: rise-climb(-over), fall-climb(-hollow), prowl, shelves, lit
   and dark), seed planted with `plantSeedList` from `keptFoes`; Pokey pinned on each brick's floor from `st.gen2.sections` (template,
   x0); upright 390x844 and sideways 844x390, Normal and Easy, cropped to the brick at Pokey's scale. The bounce bricks (w3-bounce-up,
   w3-bounce-pair, lit/dark) need a code with a 'b' node (3-9's 'Pb1&<:&ocelot*2'). 14 bricks: the 12 of w3LevelBricks + w3-shelves(-dark).
   Run it AFTER the gates finish (4 CPUs; the gates hold them now).
   **Tried once at 11:43 anyway, with the CPUs on the gates: `stills/brickshoot.mjs` (this harness, committed) reached 'planted'
   (seed 3 Normal lays 6 of the 14: w3-rise-climb-over-dark, w3-rise-climb-dark, w3-fall-climb-dark, w3-fall-climb-hollow,
   w3-shelves-dark, w3-shelves) and then 'TIMEOUT engine': `__engine()` had no currentStage + player 240 s after `__play('3-2', 1)`,
   no pageerror (`stills/run1-seed3-normal.log`). NO STILLS. Next: re-run on idle CPUs; if it times out again, read the page console
   (a build that threw inside launchEngine) before raising the wait. Other seeds/codes for the other 8 (the bounce pair needs a 'b' node).**

## What this box did (every count ALONE, one file per process; files in this folder)
- **Step 2, :142 ('seed 3 easy: 0 on Easy')**: ROOT CAUSE traced (`probe/cut-s3e.txt`, a temporary log in pipeline.ts, reverted before
  the commit): Easy's count cut, **pipeline.ts:3930-3938** ('the first of a kind stays, then 60% of the rest', in stage order), takes
  animals a node ASKS for (':&ocelot*n'), and the ask's top-up (pipeline.ts:3961-3973) stands each one again OFF its socket. So the cut
  never lowers an asked count; it moves animals off designed sockets, and which beat loses its socket animal turns on how many same-kind
  socket animals stand before it. 3-2 seed 3 Easy: k0 X(c) 13999 kept, k1 W shelves 20455 CUT (re-topped @20524), k2 P(c) 24458 kept,
  k3 C 27557 CUT (C's two re-topped). The shelves' socket only shifted the parity. **ENGINE-WORTHY, sent to '@parent' before any change.**
- **The lead's ruling: BOTH.** (1) the cut itself -> ENG-PLACE-a, **R-165.640** (moves shipped 1-9 / 2-5 Easy: lockall + castBots there).
  (2) **B here**: the shelves' ocelot socket `easy: 'stay'` (w3.ts, the shelves() socket; types.ts:455 'the animal a piece is built
  round'); count unchanged (W asks 1, Easy lays 1). Box 1's w3.ts comment that tied chance 0 to the C beat was wrong; corrected.
  - w3Level **7/0** (`w3Level-stay.txt`, `w3Level-stay2.txt`), w3Shelves **2/0** (`w3Shelves-stay.txt`).
  - New invariant in w3Level.test's floating block: 'its ocelot stays on Easy'. **PLANT** (stay taken out): w3Level **5/2**, the new
    line and ':142 seed 3 easy: 0 on Easy' both red by name (`w3Level-plant-nostay.txt`); restored.
  - **The parity hazard is LIVE until R-165.640 lands**: any later ocelot brick laid before C can turn :142 red again; noted at the test
    (never loosen it: fix the cut).
  - tsc 0 (after `npm install`: the fresh container had no node_modules, so a first tsc failed on vite/client types); generalitycheck
    PASS (68 engine files, 26 literals, 26 known).
- **Step 3, lureRow's plant RED side** on 39168e0ed's old ids-based toyRowHarness.ts (swapped in, run, restored): **0/1**,
  `lureRow.test.ts:61` "the toy's w3-ledge took the live socket change" (`lureRow-oldHarness-39168e0ed.txt`). The plant bites.
- **Step 5**: all started (above), not finished by the line.

## Polish check
- NOT DONE this box: no stills (step 4 cut, plan above). The one change is Easy-only: the shelves' ocelot now stands on its own cave
  floor (patch 0.25-0.6 of the floor) instead of a top-up spot elsewhere in the W node; softened as before (easy 'soften' and 'stay'
  both soften, pipeline.ts:3843). It must be seen in the next box's Easy stills of the shelves, upright and sideways.

## Learned (for the next builder)
- On Easy, a brick's asked socket can be emptied by the count cut and its animal re-stood by the ask's top-up somewhere else; read the
  fills with the cut's order (a log at pipeline.ts:3937) before blaming the brick. Until R-165.640, a brick built round its animal says
  easy 'stay'.
- A fresh container has no node_modules: `npm install --no-audit --no-fund --legacy-peer-deps` first; `npx tsc` without it prints
  vite/client errors and `| tail` hides the exit code (run it with its exit judged).

## Method update
- level.md (proposed, the lead decides): a brick whose content is built round one animal (a floating cave floor, a trap's own snake)
  gives that socket easy 'stay', with a test line on it, until R-165.640 makes asked sockets pass the cut.

## Lessons applied
D143 (no wait on the ruling: steps 3/5 went on), D153 (lock spelled out: --out on the base by hash, --check on the head), D159 (base by
hash), D168 (gates on whole files), law 22 (:142 untouched; the brick fixed under a ruling, the engine cause filed), level.md rule 26
(ENGINE-WORTHY reported before any change).
