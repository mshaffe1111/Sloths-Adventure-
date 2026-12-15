# ENG-ROUTE PLAN: the route takes only the ways the game allows (validate.test.ts 40-43)
**NEXT (the lead):** rule on (1) test 41's wording, (2) test 42, and (3) the listed seeds that move (1-1: 22 of 161; 1-6: 4 of 100).
Then section 3's build job runs.
Base 0597afad6 (read and measured there). 4-1 was measured on release-0.10.12 2e68dc509, 4-2 on t-direct-42 eae915094. Nothing under
src/ or tools/ changes on this branch. The trial (`trial-diff.txt`: route.ts + beats.ts behind ROUTE_TRIAL, so each probe reads base
and trial on the same built stage) and its probes (`probes-source.txt`) lived in scratch worktrees. Every number below is CHECKED by me,
with its log in this folder, unless it says REPORTED.

## 1. The four rules
| test | where it breaks today | the smallest generic change | the game's own rule | trial |
|---|---|---|---|---|
| 40 drop through his own branch | route.ts:649: a link down onto a piece under A drops where he stands, through A. The walk-off fix (652-666, the sweep 141-245) only runs when FALLS is filled, and FALLS is filled only for towers going down (295-296) | fill FALLS on every stage; the way-down clock (capped fall, a hop's extra fall) stays on laid towers only | engine.ts:3211-3233 onFloor: every unbroken piece catches his feet when they cross its top; only climbing down a trunk passes (3216) | GREEN |
| 41 ground in between | route.ts:647-648: a side move lands at B's near end; nothing asks what lies under the path | hold a side move's landing to the sweep's zone off that end; a landing held only by the footing (HANG.fall) is a step-off | same onFloor. FLOWN (flight41.txt, InputEngine, Normal and Easy): a held jump from the last 60 px clears the middle ledge and lands at 825-880; a walk-off lands on it (705) | RED: lands at 771, past the ledge |
| 42 fall zone | the fixture sets `stage.fallZones`; no game code reads it (only mixer/catalog.ts:131, a retired helper list) | none: there is nothing to read | no fall depth by place. deepFall is stage-wide (w4Play.ts:256-258; levelCheck.ts:725 already refuses those drops); heartFalls are pits; past levelHeight+120 is a fall (engine.ts:3380) | RED |
| 43 rotten wood | beats.ts:157-159 counts crumbling wood only on a move that is not a walk; route.ts:679 makes a level step onto it a walk | beats.ts: walked onto fragile wood whose hold < width / PHYS.maxRun gets one 'h' hop over it | engine.ts:3272 holds crumbleAfter ?? creak ?? 1.1 s from his first frame on it and breaks it at 3411; maxRun is 285 (physics.ts:17) | GREEN |

**RULINGS (yours):**
- **41's assertion** ("lands on that ground first") is stricter than the game. I propose: "never lands under ground in between: on it,
  or past its far end". The trial passes that.
- **42 tests a rule the game does not have.** Retire it, or restate it on deepFall as a guard (the route already obeys deepFall
  through the check's graph).
- I change neither test without your word.

## 2. What it moves (base -> trial on the same build)
**LIVE: the 18 seed lists.** List = `seedlist <id> --check` with the trial, on every listed seed. The other columns come from the probe
(layouts 1-8, both settings): the inspector's quick route (what the validator, the quiet line and rollGuard read), the meter (score.ts)
and the bots' route (firsttimer.ts:2501).
| stage | list --check, trial | quick s, trial - base | worst quiet N | meter N, mean | bots' route s | moves changed |
|---|---|---|---|---|---|---|
| 1-1 | FAIL 22 of 161 (base PASS 161) | +0.0..+0.1 | 4.0 -> 5.0 | +0.0% | +0.0..+0.1 | 16/16 |
| 1-2 | PASS 100 | +0.3..+3.3 | 3.7 -> 3.6 | +0.0% | +0.0..+0.1 | 16/16 |
| 1-3 | PASS 100 | +0.0 | 3.6 -> 3.6 | +0.0% | +0.0 | 16/16 |
| 1-4 | PASS 100 | +0.0 | 0.0 -> 0.0 | +0.0% | +0.0 | 0/16 (route 'failed' on base too) |
| 1-5 | PASS 150 | -2.0..-1.5 | 4.0 -> 4.0 | +0.0% | +0.0..+0.1 | 16/16 |
| 1-6 | FAIL 4 of 100 (base: running) | +0.0..+0.4 | 3.9 -> 3.9 | -0.4% | +0.0..+0.4 | 16/16 |
| 1-7 | running | +0.0..+0.5 | 3.8 -> 3.8 | -0.3% | +0.0..+0.5 | 16/16 |
| 1-8 | running | +0.0 | 3.4 -> 3.4 | +0.0% | +0.0 | 16/16 |
| 1-9 | running | +0.0 | 2.7 -> 2.7 | +0.0% | +0.0 | 16/16 |
| 2-1 | PASS 100 | -0.1..+0.5 | 3.8 -> 3.8 | -4.9% | -0.1..+0.5 | 16/16 |
| 2-2 | PASS 100 | +0.0..+0.1 | 3.9 -> 3.9 | -5.0% | +0.0 | 16/16 |
| 2-3 | PASS 100 | +0.0 | 3.6 -> 3.6 | +0.0% | +0.0 | 16/16 |
| 2-4 | PASS 100 | +0.0 | 3.4 -> 3.4 | +0.0% | +0.0 | 16/16 |
| 2-5 | PASS 100 | +0.0 | 3.7 -> 3.7 | +0.0% | +0.0 | 16/16 |
| 2-6 | PASS 100 | +0.0 | 2.5 -> 2.5 | +0.0% | +0.0 | 0/16 |
| 2-7 | PASS 100 | +2.2..+3.1 | 1.1 -> 1.1 | -0.3% | +1.7..+3.1 | 16/16 |
| 2-9 | PASS 100 | +0.0..+0.5 | 3.9 -> 3.9 | +0.0% | +0.0..+0.5 | 16/16 |
| 3-1 | running | -1.0..+2.0 | 3.8 -> 3.8 | +0.1% | -1.1..+2.0 | 15/16 |

- **Two lists move so far: 1-1 and 1-6** (1-7, 1-8, 1-9 and 3-1 are still running).
- **1-1:**
  - 6 seeds go over the quiet line once the moves the game cannot make are gone: 5088 5.0 s, 10469 4.8, 9800 4.7, 73168 4.7,
    49245 4.2, 28729 4.1.
  - Traced on layout 4 (quietDiff): the base route crossed x 25359 with a jump up THROUGH a bough (25488-25948 at y 745). That jump was
    the beat that cut the quiet stretch. The trial steps down the stair instead, and drops are not beats: 5.0 s.
  - 16 more are clean layouts whose search, judged on the honest route, now builds something else ("its replay differs from its
    search").
  - Dropping all 22 leaves 139 seeds, above SEED_LIST_MIN 100, and changes no remaining layout. A relist means new layouts (a level job).
- **1-6:** seeds 19, 35, 38 and 40 no longer replay to their search; none is over the quiet line. The list holds exactly 100, the
  minimum, so dropping them means 4 new seeds: new layouts, a level job.
- **The meter** moves under 1% everywhere except 2-1 (-4.9%) and 2-2 (-5.0%).
  - 2-1 is a near-tie flip: two ways were 0.02 s apart, and each step-off now costs 0.04 s more, so the route takes the let-go onto a
    log instead of the swing to the bank.
  - 2-2 is a fault the trial exposed (see "Found").
- **tierBots (1-1's 200 calibration runs): 27 of 200 runs move** ("re-run the calibration and recommit calibration-main.jsonl").
  Base: 9/9 pass.
- **Bots in real play:**
  - castBots 1-2 (seeds 1-3, kid and expert, Normal): medians 129.3 -> 128.5 s and 143.6 -> 144.1 s; all pass.
  - The bots' route time moves by 0.5 s or less (2-7: +1.7..+3.1).

**LIVE: direct and old levels** (2-8, 3-2..3-9, 4-3..4-10; layouts 1-3, both settings):
- Quick route time moves only on 4-4 (+0.2..+1.0 s), 4-8 (+0..+0.3), 4-5 (+0..+0.1) and 3-9 (-0.1).
- The meter refuses these stages on base (unpriced pieces: creep, ...), so it has nothing to move.
- **4-6: the trial CRASHED** (stack overflow at route.ts:165 `push(...zone)`). The sweep never merges spans that come to overlap, so on a
  tall climb the list doubles storey by storey. That is a latent fault in today's tower sweep too. With a merge (trial-b), 4-6's quick
  route is 199.6 s on base and trial alike.

**IN FLIGHT** (the trial on their own heads):
- **4-1 (2e68dc509):**
  - Quick route 163.0 = 163.0 s on Normal and 153.9 = 153.9 on Easy.
  - Two 40 px step-downs land 11 px further out.
  - directLevel41.test passes 11/11.
  - castBots (kid and middle on both settings, expert on Normal; seeds 1-3): every median is the same; one expert minimum moves
    132.9 -> 134.3 s.
- **4-2 (eae915094):**
  - Quick route 167.1 = 167.1 s.
  - castBots (seeds 1-6; kid, adult, child and middle on both settings, expert on Normal) is byte-identical to base (54 rows).
  - directLevel42.test passes 17/17.
- On both, the meter fails on base and trial alike (unpriced: falling rocks; draft).

**rollGuard** (Worlds 1-2, 10 rolls each): no row crosses its floor; quick times move -2.0..+4.1 s. Worlds 3-4 run in rollGuard.test.ts
in the chunks: its 4-6 test FAILS with the trial ('Maximum call stack size exceeded', the crash above, CHECKED in trial-ci-chunk0.txt).
**The 142 CI files that read the route** (traced by import from every workflow line; the trial run in 3 chunks): still RUNNING at 10:54 AM ET. 574 tests passed and 1 failed so far (rollGuard 4-6, the crash).
  libstage, registrycheck and darkBots are not finished yet; I send the counts lines when they end.
**Found, not in 40-43: a side move straight through a body block.**
- The trial's 2-2 route glides 6230,611 -> 6490,614 through block 22, a log standing 560-750 high. engine.ts walls stop him at any
  piece 50 px or taller.
- The check links the two floors on reach, so the link exists on base too; the trial's cost shift picked it.
- The build adds the rule: a side move whose path crosses a body block at his height is no move.

## 3. How it lands (nothing of mine reaches 4-1 or 4-2 before they ship)
1. **Until 4-1 (0.10.12) and 4-2 are released, nothing lands.** It does not block them either: their level tests, route clocks and bot
   runs above do not move with the trial.
2. **You rule on the seeds that move.** I recommend dropping 1-1's 22 (no new layouts, and the list stays honest). 1-6's 4 cannot just
   go: the list would fall under 100. They need 4 new seeds, a level job, or its replay rule eased, which I would NOT do. This job
   never relists a live stage to make room (card rule 6).
3. **One engine job after both releases, on the release head** (xhigh; budget 3 h, hard stop 5 h):
   - (a) route.ts: the sweep on every stage, computed only for the ledges the search reaches (the trial's eager sweep makes findRoute x0.9-6.5
     slower under load, route-speed*.txt); the span merge; the side-move landing; the body-block rule.
   - (b) beats.ts: the rotten-wood hop (`fam: move:hop`).
   - (c) 41 and 42 as you rule. validate.test.ts 40-43 go RED on base, GREEN after; each new rule gets a planted fixture.
   - (d) Rebuilt ONCE in the same job: tierBots' calibration-main.jsonl (BOTS.md: the 200 runs re-recorded, and the tiers still match
     the testers); 1-1's list as ruled; the pin of every CI test the trial turns red.
   - (e) The full proof:
     - the 142 CI files that read the route;
     - all 18 seed lists --check;
     - tierBots;
     - castBots seeds 1-12, both settings, on 3-2..3-9, 4-1 and 4-2;
     - coveragecheck (PASS with the trial), registrycheck, teachFirstScan --check --seeds 20, funcheck, tsc, generality;
     - lockall against the base. route.ts reaches no game code (traced: main.tsx, engine.ts and lockall.ts do not import it), so
       0 stages may move.
   - Clock, measured here under load: the lists about 40 min on 2 streams; the CI files over 45 min on 3; castBots about 25 min at
     --par 2 (an estimate from today's 54 runs in about 3 min). About 1 h 15 split over two containers.
4. **Then validate.test.ts comes off src/game/ciTests.known.json** (shrink-only) and into the suite line of deploy.yml and candidate.yml,
   beside tools/inspect/routeWalls.test.ts. It runs in 15.6 s together with the three route test files. world1.test.ts stays listed:
   its reds are level findings and the padding reader.

## 4. Risks, and what I would NOT change
- **Not the level check** (levelCheck.ts). It answers "can he get there at all", and its roofed-drop rule (732-768) is right for that.
- **Not the fall's clock off towers.** That moves every stage's seconds; it belongs to section 5, against the bots.
- **Not 42's field, and no layout or list** to make room for the fix.
- **Risk: the sweep's near edge is generous.** 41's landing sits at 771, about 54 px nearer than any flown landing (825). The same 100 px
  slack is in today's towers. A flown band for jump-overs is a later piece.
- **Risk: near-ties.** The meter moves up to 30% on one layout when a 0.02 s tie flips (2-1 layout 7).
- **Risk: wide default wood.** Fragile wood with no creak holds 1.1 s, so a piece over 313 px gets a hop beat (the engine's own
  arithmetic).

## 5. The time model's calibration (stageTime.ts modelStage / playedRoute, ENG-43A job 3)
**Measured:** the model on 2e68dc509 (it carries job 3; 4-2 on eae915094 with the release's stageTime.ts) against the tier bots
(castBots middle and expert, Normal, today's route; seeds 1-3, and 1-6 for 4-2). Logs: timecal-*.jsonl, castlaid.txt, cast42-base.txt.
| laid level | model typical / fast (s) | bots middle / expert (s) | typical vs middle | fast vs expert |
|---|---|---|---|---|
| 3-2 | 173.0 / 154.4 | 158.2 / 145.9 | +9% | +6% |
| 3-3 | 160.2 / 152.4 | 201.8 / 191.1 | -21% | -20% |
| 3-4 | 201.3 / 181.5 | 177.5 / 167.9 | +13% | +8% |
| 3-5 | 172.6 / 137.6 | 320.8 / 314.8 | -46% | -56% |
| 3-6 | 212.9 / 177.8 | 205.9 / 180.0 | +3% | -1% |
| 3-7 | 214.5 / 197.5 | 171.4 / 156.1 | +25% | +27% |
| 3-8 | 151.9 / 123.4 | 187.6 / 176.7 | -19% | -30% |
| 3-9 | 139.2 / 112.3 | 217.2 / 191.9 | -36% | -41% |
| 4-1 | 137.1 / 116.0 | 151.0 / 134.3 | -9% | -14% |
| 4-2 | 130.7 / 111.8 | 200.4 / 173.3 | -35% | -35% |
4-3, 4-6 and 6-8 have no bot time: their bots fail (4-3 0/3; 4-6 1/3 at 952.6 s; 6-8 2/3).

**What it shows:** the model does not read laid levels uniformly high. It scatters from -56% to +27%, so no single constant can
calibrate it: a fitted constant would trade 3-7's high reading for 3-5's low one. The causes in the code:
- 3-7's 94 s of "special" counts every vine on the stage, on the route or not (modelStage's loop over stage.vines).
- 3-5 and 3-9 have waits the model has no term for.
- 4-2's playedRoute does not reach the exit (px null), so the old x span stands. ENG-43A's 254.8 s (REPORTED) was an older 4-2.
- playedRoute has route.ts:649's fault: a drop onto a piece under him counts 0 px, straight through.

**How it is calibrated:**
1. **The truth is the tier bots** (they match the testers on 1-1): middle against MODEL_TYPICAL, expert against MODEL_FAST. castBots
   seeds 1-12, both settings, on every laid level, plus 6 generator stages as a control.
2. **Each level's gap is split by cause, and each cause gets a term from the stage's data, never a stage id:**
   - specials only for what the played route uses;
   - playedRoute reaches every exit the bots reach;
   - the walk-off / first-wood rule shared with route.ts (the sweep moves into src/game, one module both read);
   - the scripted waits, priced as the meter's channels price them.
3. **Only then one pace per model, fitted on all laid levels.** The bar for each level: typical within ±15% of its middle median, and
   never more than 10% above it (a model that reads high cannot catch a short level).
4. **Pinned** as a per-level table of the bots' medians, with a test that holds each laid level in its band. A laid level that changes
   re-runs its row, as tierBots does for 1-1.

**Order:** after 4-1 and 4-2 ship (the model is part of their release checks: the 2-minute floor) and after section 3's job (step 2
reuses its sweep). It is its own engine job, ENG-TIME: about 4 h (bots about 30 min, the terms 2 h, the fit and the pin 1 h). 4-3, 4-6
and 6-8 get a row only once their bots pass.
