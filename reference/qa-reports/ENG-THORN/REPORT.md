# ENG-THORN (R-165.604): box 6 (ENG-THORN-f), at the line 5:41 PM Sat 11/28 by `date`; (a) candidate 3b1e4146a, (b) WIP t-eng-thorn-b 4957ff94a
**EXACT NEXT STEP (at the line):** (1) Box 5's runs died with its container, so all of (a)'s gates were RE-RUN from 5:23 PM on a frozen worktree
of 3b1e4146a (git status clean, HEAD checked): the 3 suite shards (RUNNING; 0 fail so far: 425 / 380 / 375 ok at 5:41), tierBots (RUNNING),
the lock: recorded on t-eng-w3 47b7953e (`--out lock-base.json`, RUNNING, slow: at 2-3) and on the head (`--out lock-head.json`, RUNNING, at
6-2). They are compared byte for byte (stronger than `--check`: any changed part changes a byte); any difference -> `--check lock-base.json`
on the head to name the stage and part. Wait for each; paste its counts line. (2) All green: FREEZE (a) = 3b1e4146a -> '@parent'. If
t-eng-w3 moved past 47b7953e (ls-remote first), merge the landed hash first and re-run the D168 set. (3) Land on the lead's relay. (4) (b): THE LEAD
RULED (i) at 5:43 PM (Pushback 1): ruling (a) holds for shelves; the builder lays thorn shelves across the shaft's JUMPS (a missed or wrong
jump lands on thorns). Next: the real-geometry toy (a thorn shelf across a real 3-1 jump, never under a storey), then the lock, the shards
and stills (Normal + Easy, upright + sideways); Unresolved. t-eng-thorn-b is cut from 3b1e4146a (if (a) changes, rebase it onto the frozen head).
## Box 6 done-items
1. **(a)'s gates, counted (0 fail so far):** tsc EXIT 0; generalitycheck PASS (68 engine files, 26 literals, 26 known); the CI tool line
   (gates.yml:157, CI=1 FORCE_COLOR=1, pipefail): `# tests 355 # pass 354 # fail 0 # todo 1` EXIT 0 (the todo: chaseBots.test.ts:110, the named
   one, "measured 1 of 3"). Shards, tierBots, lock: RUNNING (step 1). t-eng-w3 = 47b7953e at 5:22 PM (ls-remote), unmoved.
2. **(b) THE HURT SHELF, laid (t-eng-thorn-b 1f15b1e66):** the approved PlaceRule field, types.ts: `over` gains optional `hurt`, one comment
   line. pipeline.ts: an `over` piece marked hurt keeps its own shelf look and takes box 4's base shape (pit 'hurt', the bed's art where the
   world has no pit painter, Easy its 'easy' look, a HURT_BASE_LIP lip either side where nothing solid stands, the zone end to end with its top
   as the hurt line; Easy soft). No caller sets it, so no existing stage can move (the lock run on (b) still OWED). **Planted RED** on
   3b1e4146a, w3HurtShelf.test.ts: "normal 1: the toy's hurt shelf was laid with no bed or no zone at its top". **GREEN** 1/1 (50 s): Normal
   and Easy x seeds 1-3, bed + zone + art + lips, and on the real engine dropped onto it Normal takes exactly one heart, Easy sets him back with none.
   hurtFloor.test.ts:334's /thorn/i grep: pipeline.ts still 0 (my first comment said ENG-THORN; caught, renamed R-165.604 (b)).
3. **(b) the verdict (4957ff94a):** under the lead's ruling (a) (verdicts.ts:182: "coming down a storey is the route"): tower.ts towerDescents
   marks a descent whose first catch is a hurt piece (`hurt`); verdicts.ts mustTakeVerdicts refuses one no drop's record judges (a hollow's
   own lip stays the drop's to judge), both settings. **Planted RED** without the verdict: "drop.hurt-must-take: the planted roll is accepted";
   **GREEN** verdicts.test.ts `# tests 35 # pass 35 # fail 0`. It runs on 3-1: the tower pass calls mustTakeVerdicts on every down column
   (pipeline.ts:4864); st.gen2.verdicts lists it notJudged only because that record gates 1-1 (pipeline.ts:4828). Traced, not an (a) gap.
   tsc EXIT 0 on (b).
## Polish check
None yet, by rule 29: no stills until (b)'s head is green. Probe (scratch): on all 6 toy rolls the shelf sits UNDER a storey that covers its
whole x (e.g. Normal 1: bed 627..781 @1485 under 598..944 @1305), so no walk-off reaches it and the engine check reaches it only by `fly`. The
toy proves the laying and the engine, NOT a real wrong-drop layout. Not shown to anyone; fixed next box (Unresolved 1).
## Pushback
1. **"Must-take" for a shelf: RULED (i) by the lead 5:43 PM.** Under ruling (a) EVERY tower descent is the route, so the twin refuses any walk-off that lands
   on a hurt shelf: a thorn shelf can only be met by a JUMP (a wrong jump across the shaft), never by stepping off the wrong end. 3-1.md :30
   ("a thorn bed under a dark shelf", "a wrong drop") reads as a walk-off. Options: (i) keep (a)'s ruling for shelves (built now, provably
   no set-back loop); the 3-1 builder lays thorn shelves across the shaft's jumps; (ii) narrow must-take to the route's own descents, which
   needs the route order in the verdict and a loop proof (after the set-back, a safe way on off the same storey). I recommend (i): it is
   sound today and (ii) is a new rule shape the Designer should spec first.
## Unresolved
1. (b)'s REAL toy: a shelf a wrong JUMP meets (not tucked under a storey) on the thorn toy row; plus a shelf under a walk-off, which must be
   REFUSED by the build ("tower: ... the hurt shelf ..."): that is the verdict's planted red on a real stage. 2. (b)'s lock (layouts 16 vs the
   frozen (a)), its 3 shards and the CI tool line. 3. Stills at phone size, upright and sideways, Normal and Easy (shoot.mjs), judged first.
   4. Freeze (b) -> '@parent'. 5. Turnover engine-core.md at task end (ENG-THORN continues).
## Learned
A test that only `fly`s onto a hazard proves the engine, not the layout: probe how a real player reaches the piece (which descents and jumps
land on it) before calling the toy real. A gate run in another member's container is gone when that container is: freeze only on counts
pasted in this branch (or re-run).
## Method update (proposed, level.md / gates.md)
"A hazard toy is placed where the route's own moves (walk-off, jump) meet it, and the test reads that move, never only a teleport."
## Lessons applied: D59 (gates waited for past the line, none left behind), D168 (the merge set re-run on the head that is frozen), D170,
D36 (own worktrees; status names the branch), D57, rule 22 / law 22 (no test or rule changed to pass: the verdict test's x moved off the
default roll's drop, a placement, not a check), rule 29 (no stills on a red head), D52 (cites re-grepped last).
