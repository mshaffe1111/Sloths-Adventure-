# ENG-WALL31-g: R-165.684's finish probe by cause read and judged, the flights judged one by one, the probe's stand-off from the engine, the L64 Easy retake

Branch t-eng-wall31-g from origin/t-eng-wall31-f (a9ce84e78, then f's log pushes 23aa10a4a, fef7b4692, 039e2c6e4 merged: logs only).
**No edit to src/ or tools/** (only this folder: qa-reports probes, logs and stills), so D168 is not owed and the lock is f's (below).
Every run read a clean, frozen worktree (`chattr -R +i` on src and tools), never the tree I edit; each background run's cwd listed from
/proc/<pid>/cwd before its result was read (f's D115 miss).

The two scratch trees (never pushed; rebuilt, f's were in f's container):
- **mine 556831bf5** = kit 708789804 + 0704b0021 (clean merge; tower.ts blob 8f009cc59 = 2d0fa7435's) = f's 796e10c9e.
- **fix 3fbbdc2bc** = kit 708789804 + d4497a5dd (the final); seedlist.ts = f's resolution b244e599a (its diff file applied to the kit's
  seedlist.ts) + d4497a5dd's verdicts line, nothing else: `git diff 708789804 3fbbdc2bc -- tools/engine/seedlist.ts` against f's diff file
  differs by exactly that one line (logs/scratch-3fbbdc2bc-seedlist-vs-kit.diff.txt); no conflict markers (grep 0); tower.ts blob 315a6f040
  = d581d2576's. src/ = b244e599a's src (7b23fee56 -> d4497a5dd changes only seedlist.ts and its test).
- My bycause re-runs on these trees reproduce f's logs byte for byte (fix: the whole log, EXIT 0; mine: through seed 199 when killed
  on R-165.694; `diff` empty), so the trees are f's.

## EXACT NEXT STEP

(stamped Thu Dec  3 17:11:02 EST 2026 by `TZ=America/New_York date`)

**STOPPED on the lead's ruling R-165.694:** d581d2576 (the band trim) is HELD out of the 12-04 batch, and the band work ends here. With
d581d2576 the game cannot build listed 3-1 seeds 4 and 7 on fresh Normal; without it (mine) both build (proof in A below). Nothing is
running: the long-stack 3-1 --check and the mine bycause re-run were killed by PID on the ruling (logs/superseded/*-KILLED-by-pid-lead-
stop-R-165.694*.txt, EXIT 143, no verdict taken). The FIX bycause re-run had already ended: identical to f's whole log, header aside,
`COUNTS seeds 1-200: easy OK 142, easy refused 55, normal refused 3`, EXIT 0 (logs/bycause-3-1-FIX-3fbbdc2bc.txt). The mine re-run
matched f's line for line through seed 199 when it was killed.

**The next job is R-165.695 (the lead filed it: a separate engine job of about 1 h, NOT started here).** It is about the seedlist --check
gate, not the band. The plan, in my words, in order, test first:
 1. **A planted test (seedlist.test.ts):** a listed roll whose listed plan's REPLAY throws on one setting while its SEARCH from the seed
    builds (3-1 seed 4 on Normal is the real case with d581d2576). It must come out REFUSED by name on that setting, be counted in
    `refused N of M listed`, and be left out of `kept`. RED on d4497a5dd: today it is the line "its list pass threw, but neither
    setting's build alone did", it is not counted, and it stays in `kept` (logs/listedone-3-1-seed4-fix.txt shows exactly that).
    GREEN on the fix.
 2. **The fix in listRules.ts listedBreaches:** the naming build at listRules.ts:227 replays the listed plan
    (`replay: unpackPlan(plans.plans[i], plans.dict)` when `plans` is given), the same build seedListBreaches made when it threw
    (seedList.ts:285). The search build stays only as a second try for the "neither setting's build alone did" line.
 3. **The kit's finishLines (seedlist.ts, R-165.662, from t-kit-w3a) catches a throw from finishVerdict** and refuses that roll by name
    on its setting (law 22: a breach line, never a pass, never a crash), with its own planted test: a kept roll whose finish build
    throws. This is the pass that crashed the 3-1 check.
 4. **Proof:** both tests RED on the base and GREEN on the fix, each test file run alone. 1-1 and 2-2 --check byte-identical to the base
    (the success path). A plant like f's (a list whose only bad roll is a replay-only throw) FAILS, EXIT 1, with listed = kept + refused
    on their lines. If d581d2576 or another lay that refuses listed rolls is still in reach, the 3-1 --check on it: every refused roll
    named, the finish line covering every kept seed, EXIT 1, never a throw.
 5. **Method:** gates.md (the seedlist --check gate): every pass that builds a listed roll rebuilds the SAME build that threw and refuses
    it by name; a run whose verdict may be a throw starts with NODE_OPTIONS=--stack-trace-limit=100.

 **A. A LANDING BLOCKER, PROVEN (the proof the ruling rests on): with d581d2576 the GAME's engine cannot build listed 3-1 seeds 4 and 7 on fresh Normal; that is
    why the 12-04 batch's 3-1 --check dies on a throw (the lead's note (4) NOT met; sent to '@parent').** f's run on b244e599a names
    `refused 8 of 100 listed` (all Easy), then throws an uncaught TowerRefusal, EXIT 1, with no finish-probe or FAIL line. **The pass:** the
    kit's finish probe (seedlist.ts finishLines -> finishProbe.ts finishVerdict, no catch). **The cause:** probe/finishone.mts calls
    finishVerdict exactly as finishLines does, with --stack-trace-limit=100 (logs/finishone-3-1-seed4-7-fix.txt, EXIT 0):
    `3-1 seed 4 normal: THROWS TowerRefusal: ... a run end in the wrong-OPEN band: the end x 725 @2407 (left) has the wood at x 597-682
    @2390 (24 px) 43 px off it ...` at buildPlayStage (seedList.ts:248, the listed plan's REPLAY) <- new GameEngine (engine.ts:1112, after
    applySetting) <- new RealPlay (realPlay.ts:156) <- finishProbe (finishProbe.ts:86) <- finishVerdict (finishProbe.ts:327); seed 7 Normal
    the same (`end x 915 @7080 ... 43 px off`); Easy on both refuse 0; seed 1 clean on both (logs/finishone-3-1-seed1-fix.txt).
    **On mine 556831bf5 the same calls: threw 0, refuse 0 on both settings** (logs/finishone-3-1-seed4-7-mine.txt, EXIT 0). Seed 4 is list
    position 2, which is e's "L1 N" (layouts are 0-based: RealPlay('3-1', 1) throws the same line, logs/seeds-and-realplay-L1.txt).
    **WHY THE CHECK MISSES IT, PROVEN: R-165.690's own naming step (f's listedBreaches) builds the wrong roll.** probe/listedone.mts on
    seed 4 alone, as --check calls it (logs/listedone-3-1-seed4-fix.txt, EXIT 0): `seedListBreaches THROWS ... wrong-OPEN band ... end x 725
    @2407`; `search normal: builds`, **`replay normal: THROWS`** (the band), `search easy: builds`, `replay easy: builds`; and
    `listedBreaches(3-1 [4]): refused 0; lines 1: 3-1 seed 4: its list pass threw, but neither setting's build alone did`. The naming
    build at **tools/engine/listRules.ts:227 is the SEARCH** (`buildGen2Stage({ config, kit, seed, difficulty, also })`, no `replay`), but
    what threw was the listed plan's REPLAY (seedList.ts:285, `replay: unpackPlan(plans.plans[i], plans.dict)`). The search re-rolls past
    the band, so the roll is not counted as refused (`refused 8 of 100` undercounts), stays in `kept`, and the finish probe (no catch)
    replays it and throws. buildPlayStage outside the engine throws the same on Normal (logs/playbuild-3-1-seed4-fix.txt), so the GAME's
    build of listed seed 4 on fresh Normal throws on the fix (seedList.ts:248 has no catch and no fallback for a throw); not the engine's
    dials (settingDials.ts applySetting sets only the swing, and builds use withSetting) and not `unlocked`.
    **So the band's refusals ARE in the 3-1 list** (seeds 4 and 7 proven; e's 9 expected), each misfiled as "neither setting's build alone
    did" behind the throw.
 **B. The fix-only Easy refusals (the lead's note (1), sent to '@parent'):** 12 rolls refused on the fix and OK on mine, 0 the other way
    (f's logs/bycause-3-1-MINE-vs-FIX-by-seed.txt, EXIT 0): Normal band throw seed 24; Easy blind walk-off / drop at 22, 32, 65, 108,
    113, 124, 150, 177, 182, 196, 200. Seven of the eight listed refusals (32, 65, 108, 113, 177, 182, 200) are among them (272 is past bycause's 200; my
    first message to '@parent' said five, read from f's log at seed 178). The lead
    rules whether d581d2576 lands with them (they are R-165.668's kind, but on rolls mine keeps clean).

## (1) THE FINISH PROBE BY CAUSE (the lead's note (1)): seeds 1-200, no list, mine vs fix

ENG-EASY31-c's bycause.mts (each seed's Normal built, its plan replayed on Easy). The logs are f's, ended in f's container and pushed in
039e2c6e4 (each ends `EXIT 0`): reference/qa-reports/ENG-WALL31-f/logs/bycause-3-1-{MINE-796e10c9e,FIX-b244e599a}.txt and the by-seed
comparison bycause-3-1-MINE-vs-FIX-by-seed.txt.

| | mine 796e10c9e | fix b244e599a |
|---|---|---|
| COUNTS seeds 1-200 | easy OK 154, easy refused 44, normal refused 2, R-165.668 cause 35 | easy OK 142, easy refused 55, normal refused 3, R-165.668 cause 45 |
| blind running walk-off within catchW of the side (R-165.668) | 29 | 37 |
| blind drop within catchW of the side (R-165.668) | 6 | 8 |
| blind running walk-off mid-tower (R-165.683) | 4 | 4 |
| blind drop mid-tower (R-165.683) | 3 | 4 |
| dark-rim error (Easy) | 1 (seed 51) | 1 (seed 51, the SAME line) |
| "a catch passes its storey" (Easy) | 1 | 1 |
| Normal throws | 72, 119 (blind walk-off) | 24 (wrong-OPEN band), 72, 119 |

**By roll:** refused on the fix and OK on mine: **12** (seed 24 Normal band; Easy walk-off 22, 32, 65, 108, 150, 182, 196, 200; Easy drop
113, 124, 177); refused on mine and OK on the fix: **0**; refused on both with a different line: **0**.

**Against the lead's expectation:** (a) the band's refusals: ONE on Normal in seeds 1-200 (seed 24); the band's 9 by name (L1 N, L2 N, ...)
are e's RealPlay layouts (the game's own build of layout L), not bycause's raw seeds 1-200; RealPlay('3-1', 1) on the fix throws L1 N's
line. How layouts map to listed seeds and why the list pass keeps them is not proven yet (EXACT NEXT STEP 1). (b) Blind walk-off / drop on Easy on BOTH trees: yes (mine 42, fix 53).
(c) **Another cause on the fix that mine does not have: NO new KIND. f's "one Easy dark-rim error" is on mine too, at the same seed, same
line (seed 51). But by ROLL the fix adds 11 Easy blind walk-off / drop refusals mine does not have** (named in the table above; full lines
sent to '@parent' before the flights' results). Not explained away: on mine these rolls are Easy-clean.

## (4) THE 3-1 --check ON THE KIT MERGE (f's b244e599a, ended; my long-stack re-run killed on R-165.694, its pass named by A instead)

f's log, ended (reference/qa-reports/ENG-WALL31-f/logs/seedlist-3-1-check-kitfix-b244e599a.txt):
`seedlist 3-1: refused 8 of 100 listed: unmendable miss: tower: a blind running walk-off off the piece x 6, unmendable miss: tower: a blind
drop off the piece x 2`, then one line per roll: seed 32, 65, 108, 182, 200, 272 (walk-off), 113, 177 (drop), **all `easy`** (list
positions 13, 25, 41, 43, 61, 63, 70, 97 of seeds 1, 4, 7, 8, 9, 11, ...; logs/seeds-and-realplay-L1.txt). So **listed 100 = kept 92 +
refused 8**. **Then the process THROWS** (uncaught TowerRefusal, the band, `end x 725 @2407`), `EXIT 1`: no verdicts line, no finish-probe
line, no FAIL line. **The lead's (4) is NOT met**: EXIT 1 yes, every refused roll named yes, but the finish lines do NOT cover the kept
seeds (never printed) and the check ends on a throw: the kit's finish probe, when the game's engine builds kept seed 4 on Normal; seed 4
is kept because R-165.690's naming step builds the search, not the replay that threw (PROVEN, EXACT NEXT STEP 1).

## (2) THE FLIGHTS, ONE BY ONE, WITH THE PROBE'S STAND-OFF FROM THE ENGINE

**The probe fix** (probe/flymany.mts, from e's): e's search took the landed piece within a FIXED 12 px of his middle. The engine stands him
while his middle hangs past an end by `p.width * (STAND_SIDE + ASSIST.landSide * assist)` (engine.ts:2951 on the kit merge, 2942 on this
branch; physics.ts:77 STAND_SIDE 0.26, physics.ts:84 ASSIST.landSide 0.1; assist = the engine's own assistNow()): **11.4 px fresh Normal
with no help, 12.2 px on 3-1 fresh Normal (its stage help 1/6), 15.8 px with the full help (Easy, after Easy) = tower.ts:286 HANG.off**. The
probe now reads that value from the engine at run time, classifies each landing by the ENGINE's `standingOnId` (the piece whose top the
landing set p.y to: engine.ts:2985 on the kit merge, 2976 on this branch) and cross-checks the stand-off search against it, then SETTLES
each landing by physics (+15 frames, no input) and dumps feet y (= player.y), grounded, the piece's top, |feet - top|, his middle against its
ends, the stand-off, and after +15 frames feet y, grounded and the piece then.

**Its own case, the L64 Easy trace** (e's logs/fly-L64-easy-trace-fix.txt: grounded at frame 17, 14.8 px past a block's end):

| run (fix 3fbbdc2bc, Easy, `--only L64`) | result | log |
|---|---|---|
| `--old` (e's fixed 12 px) | **RED**: L64 end 788 `OPEN: not landed (by the search; grounded) x 741.8 y 10260.0`; the engine's piece: solid id 59 x 512-727 top 10260.0, middle 14.8 px past its right end, stand-off 15.8; summary `not landed 1` | logs/fly-L64-easy-old.txt |
| the fix | **GREEN**: `lands frame 17 x 742 on solid x 512-727 top 10260`, search AGREES with the engine, |feet - top| 0.0, +15 frames feet 10260.0 grounded x 734.2 SETTLED; summary `not landed 0, disagree 0, not settled 0` | logs/fly-L64-easy-new.txt |

**All three settings re-flown** (fix 3fbbdc2bc, e's moved ends logs/trims-3-1-MINE-vs-FIX-from-ENG-WALL31-e.txt), each `EXIT 0`:

| setting | ends | on the judged piece | another piece | walled | not landed | search vs engine disagree | not settled | e's (12 px) |
|---|---|---|---|---|---|---|---|---|
| normal (help 1/6) | 31 | 12 | 19 (3 flush with the judged) | 0 | 0 | 1 (L22, a flush neighbour) | 0 | 13 / 18 / 0 / 0 |
| easy | 20 | 13 | 7 | 0 | 0 | 0 | 0 | 13 / 5 / 0 / **2** |
| after easy | 31 | 12 | 19 (3 flush) | 0 | 0 | 1 (L22) | 0 | 13 / 18 / 0 / 0 |

In EVERY flight dump: |feet - top| 0.0 px, grounded true, SETTLED after +15 frames (31 + 20 + 31 = 82 of 82 landings). Fresh Normal
and after Easy land the same, line for line (`diff` of their judged lines: empty but the summary's column). Logs:
logs/flymany-3-1-{normal,easy,after-easy}-fix.txt.

**Judged one by one** (logs/flights-judged-one-by-one.txt, one line per "another piece" landing, `EXIT 0`):
- **NEIGHBOUR, Normal 15, after Easy 15 (the same 15 ends), Easy 6:** he walks off the trimmed end and carries across the 51-61 px gap
  onto the near-level next slab 13-20 px lower, at frame 17-18, middle 5.7-6.0 px past its near end (Normal) or 14.8 px (Easy L64, L68),
  inside the stand-off, and settles on it. The probe's "judged piece" (the first top under HANG.fall past the end, 120-170 px down) is
  the walk-off model's catch; at his walk (285 px/s) he crosses the gap in the 3 frames of a 15 px drop. **Same landing on fresh Normal
  and after Easy at every one of the 15**: the setting does not decide (the band's point). On the route, on wood, never a pit. Named, as e
  named L64 Normal ("he lands HIGHER, on the route"): the judge's walk-off catch and the real body disagree at these 21 ends.
- **FLUSH, 3 (L60, L22, L19, Normal and after Easy):** the engine's piece abuts the judged one at the same top (L22: 402-599 and
  599-1197 @2460): the same floor in two pieces; counted as "another piece" by id, never hidden. L22 is the one search/engine disagreement
  (the search took 402-599 by order, the engine's pickFloor the piece under his middle).
- **SAME HEIGHT, OTHER SIDE, 1 (L72, Normal and after Easy):** walks left off 730 @2411, carries 146 px over a 262 px drop onto 352-584
  @2673; the judged 672-872 is at the same top 2673 across the gap. Lands on wood at the judged depth.
- **LOWER, 1 (Easy L88):** off 640 @2403 left, lands on 377-557 @2563 (160 px down) where the judged 524-773 is @2671 (268 px):
  caught HIGHER, on wood.
- **e's 2 Easy "not landed" (L64, L68) were the probe's 12 px, not the engine:** both land, settled, 14.8 px past a block's end inside
  Easy's 15.8 px stand-off.

## (3) L64 EASY, RETAKEN WITH THE CAMERA SETTLED

probe/settleshot.mjs (from e's): the dev build of fix 3fbbdc2bc (logs/devbuild-fix-3fbbdc2bc.txt, EXIT 0), served statically, a fresh
load per still; Pokey set down 6 px over the slab at rest, the engine's own update 45 frames, then ON until the camera has not moved
0.25 px for 10 frames running (cap 600); the camera is never set by hand. Dump (logs/settleshot-L64-easy-cam-settled-fix.txt, EXIT 0):

| still | dump |
|---|---|
| stills/3-1-L64-easy-end788-upright-AFTER-fix-cam-settled.jpg (390 x 844 @2x) | seed 227269, easy; feet y 10245 (= player.y), grounded, SETTLED; the engine's piece id 154 x 788-909 top 10245, \|feet - top\| 0; camera rested after 10 more frames; view x 416-856, y 9748-10700; in frame: the trimmed end 788 YES, Pokey YES, the slab's other end 909 NO; the gap's pieces 512-727 @10260 and the floor 736-955 @10389 in frame |
| stills/3-1-L64-easy-end788-sideways-AFTER-fix-cam-settled.jpg (844 x 390 @2x) | the same feet, piece and settle; view x 155-1324, y 9830-10370; both slab ends in frame, the lower block 512-727 @10260 in frame, the floor @10389 below the frame |

**Finding (corrects e's reading):** the camera was ALREADY at rest after the 45 frames (it moved < 0.25 px in each of the next 10). e's
upright framing (Pokey at the right, the slab's right end cut off) is not "the camera after a placed start": it is the camera at rest,
leading toward his facing (dir -1, left: view x 416 against his middle 812, 176 px left of centre). With him facing the trimmed end the
upright frame shows that end, the gap and the 15 px lower block he walks onto; the slab's far end is behind him, out of frame.

## THE LOCK

f's `lockall.ts --layouts 16 --check <ENG-WALL31-a logs/lock-base-1451a3bfa.json>` on frozen 815ea5453 ended: **`lock: 102/102 stages
unchanged`**, EXIT 0 (reference/qa-reports/ENG-WALL31-f/logs/lock-fix-815ea5453.txt). This branch's head adds only
reference/qa-reports/ENG-WALL31-g/ (`git diff 815ea5453 HEAD -- src tools`: tools/engine/seedlist.ts's verdicts line from d4497a5dd, which
lockall never imports), so no stage moves on it; no shipped stage moved, no seedlist/castBots owed.

## Polish check (each still looked at the way Matt will on a phone, upright and sideways)

- **3-1-L64-easy-end788-upright-AFTER-fix-cam-settled.jpg:** Pokey stands on his short slab at the right of the frame, feet on its top (no
  float, no sink), the slab's trimmed left end a clean stone cap; to its left the gap (a glowworm hangs in it) and the big block 15 px
  lower he walks onto; the floor further down in view. Reads as "step off left onto the next block". **Rough, named:** he sits at about
  90% across the upright frame with the slab's right end cut off. That is the engine's camera at rest leading toward his facing, not this
  change; I left the camera alone (never pinned). Whether the look-ahead should give him more room on the facing-away side upright is a
  camera call for the lead, not part of this trim.
- **3-1-L64-easy-end788-sideways-AFTER-fix-cam-settled.jpg:** the whole slab, both clean caps, Pokey settled on it, the gap and the lower
  block to the left, glowworms and the rim lights as on the shipped look. Reads cleanly. The floor @10389 is just below the frame sideways.
- No other screen changes: the rest of this box is gate tools and probes.

## Learned

- A probe's tolerance is a claim about the engine: e's fixed 12 px was below Easy's stand-off (15.8 px), so two landings read as "not
  landed". Read the tolerance from the engine (or better, the engine's own answer: standingOnId), and print both when they disagree.
- "The camera had not caught up" is checkable: run the engine on and measure the camera. Here it was already at rest; the framing was the
  look-ahead. Check the cause before naming it in a REPORT.
- A naming step must rebuild the SAME roll that threw (here the listed plan's replay), never a near one (the search): R-165.690's
  plant threw in the judge, which both builds share, so its test could not see it. A plant per build path.
- A tool that refuses by name in one pass is only safe if every later pass catches too: R-165.690 caught the list pass, and a later pass
  (one that builds the roll again) still throws on the kit merge. And a gate whose build differs from the game's (here, maybe the
  engine's applySetting dials) can pass a roll the game cannot build: the finish probe, the only pass through the real engine, caught it. **Proposed for gates.md (seedlist --check):** every pass after
  the list pass that builds a roll catches and refuses by name; a planted test per pass.
- Node cuts a stack at 10 frames: a run whose verdict may be a throw is started with `NODE_OPTIONS=--stack-trace-limit=100`, so the
  throwing pass is named the first time.
- Lessons applied: D115/D131 (frozen chattr'd worktrees; each run's /proc cwd listed), D153/CI #93 (counts lines, EXIT on every log),
  CI #124 (expected counts name their base files), CI #127/#131 (every dump: feet = player.y, grounded, the piece's top within 2 px,
  settled by physics), D59 (runs already started finish here), law 22 (nothing loosened: the probe fix reads a stricter-or-equal engine
  value and cross-checks it), D167 (git diff before every "same" claim: the scratch resolution and the probe copies). LAWS.md and
  LESSONS.md headlines read at start (the hook's short form); the full files were not re-read this box: named.

## Method update (proposed)

- gates.md, the seedlist --check gate: "every pass that builds a listed roll refuses a throw by name (never ends the check); started with
  --stack-trace-limit=100 when a throw is possible".
- dispatch-packet.md: a probe that names a landed piece reads it from the engine (standingOnId) and its stand-off from engine.ts's own
  formula, never a fixed px.
