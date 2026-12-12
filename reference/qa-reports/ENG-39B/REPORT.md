# ENG-39B: 3-9's second half (the pangolin mum, her pup, the blind salamander) on the want kit

Engine line, Opus 5.5 high. Base main db2b3351a, branch t-eng-39b. GO 3:52 PM ET 12-12. Final code head: 25193ec42 (later commits add only logs, pictures and this report).
Builds on ENG-39A's want kit: 236d10512, c31012696, 65ed7c6a9, 21724b52a, all merged by hash.

## What changed (file:line on the final head)
- **B1, the pangolin mum's lane roller (toy 3-79).**
  - `predators/world3.ts:86` PANGOLIN_MUM: a charger with the new `PredatorDef.lane`. She rolls her lane end to end whichever side he is on, sees a still sloth, and is beaten only by `want`.
  - `predators/types.ts:119` `lane`. `predators/core.ts`: sparedPass (:57) makes a lane roller's first run free (slow at FREE_RUN 0.6, harmless); a lane roller's facing at its tell (:449); charge runs counted (:774); checkPredator checks a lane roller (:109). The tayra is unchanged.
  - `predators/roster.ts:12`: World 3 `pangolinMum`, habit charge.
  - `direct/lay.ts:68`: BODY.pangolinMum, Prowler.free.
  - Bot skill `jumpRoll` (firsttimer.ts:6624 ballPlan): head-on he jumps the way he is going; a ball from behind stops him, then he jumps straight up; he reads her curl's time left.
- **B2, the pup carried down to her.**
  - `puzzleKit.ts:67`: ItemVariant 'pup'; trader `keep` (:126) (a want's trader: kept through a room reset, the taken pup never comes back, draws nothing).
  - `puzzlePlay.ts:509`: KitPlay.moveTrader; resetRoom keeps a kept trade (:1042); ENG-39A's traded and carrying.
  - `direct/lay.ts:134`: Beat.gives laid as a kit room (giveRooms :629, checked); wantFaults is given (:546) the traders' and followers' ids.
  - `wants/kinds.ts:46` PANGOLIN_MUM_WANT: 'delivered' pup, her lane-roller body. She holds while he carries the pup in her lane; given, she is calmed and curls round it.
  - Bot skill `deliver` (firsttimer.ts:6547 deliverPlan): fetch, carry with no jump, keep clear of her reach while she curls or rolls, give. It is exempt from the put-past, and the stuck clock holds while a want's work takes him back.
- **B3, the blind salamander (toy 3-78).**
  - `lead.ts` (pure: stepLed :101, leadFaults :188; one per row, on follow.ts's trail): pace 110, leash 300 (Easy 450), turns back, dozes in an active spore cloud, home at its crack; leadFaults. FollowPlay and 2-3 are untouched.
  - `direct/lay.ts:137`: Beat.leads, and Beat.spores (:344) (a layable zone 'spore').
  - `engine.ts`: the leads' step (:9999), set-back, drawing, the crack's light, ledHome(id) (:9994).
  - `wants/kinds.ts:60` BLIND_SALAMANDER: 'ledHome'.
  - Bot skill `lead` (firsttimer.ts:6598 leadPlan).
- **Engine fault found on the way (RULES 3).** `engine.ts:3049` lip hoist (lipL/lipR): it put a sloth walking OFF a ledge's end back on the lip every other frame. Carrying the pup, the kid sat 40 s at the bank's lip. The hoist now never takes one moving away.
- **Art.** `w39Art.ts`: the lead's 11 painted pieces, each baked once at 2x. The ball is never spun: it rocks a few degrees, squashes on each bounce and leaves dust. The crack cross-fades to crack-lit. mum-curl shows when calmed and mum-sniff when held. Catalog rows w3-39#..., inventory emitted. `pangolinArt.ts` and `salamanderArt.ts` keep code stand-ins only until a picture loads.
- **The danger rim (the lead's ruling 12-12).** `dangerRim.ts` wearsDangerRim, used by engine.ts's ember rim: a want's body (Enemy.kitWant) wears it only on its tell into a hurting act and the act itself. Never standing, held, winded, calmed, or on a free roll. For every want body, the cub included. `dangerRim.test.ts`.
- **My own faults, caught by the touched run and fixed (25193ec42).**
  - engine.ts: my `updateLeads` line sat between `if (this.follow) updateFollow` and its `else if (proto.watch) updateWatch`. On every follow stage (2-3) the eagle watcher also ran and read him (follow.test toy 4 RED since 9492d6972); it is now its own line.
  - lureLay.test's cast count is 12.
  - KID_RUNS_59 re-recorded (gen2/game.ts): the lip fix moves one run 18 -> 17; without the lip lines, the old record. The goal stays 5.
  - The misplaced line changed nothing on a stage with no followers (updateWatch ran there as before), so the toy bot runs, the lock and the World 3/5 castBots comparison taken before the fix stand.
- **Tools.** `tools/inspect/helpBots.ts` (the toy bots, `--off <skill>`), `tools/engine/helpshoot.mjs` (the stills).

## Proof (each log's first line names its code hash; logs in `logs/`)
| Bar item | Result (counts line, copied) | Log |
|---|---|---|
| tsc | `EXIT 0` (tsc and generalitycheck re-run at 25193ec42 before its commit: 0 errors, PASS) | logs/F-tsc.txt |
| generalitycheck | `26 literals, 26 known` `PASS` | logs/F-generality.txt |
| touched run | TOUCHED | logs/F2-touched.txt |
| castBots 3-79, seeds 1-12, all bots, both settings (at d59cb7840: the later code changes are the rim, which draws, and the watch line, which acts only on follow stages) | `want toy 3-79, every skill on: 0 bot/setting lines FAIL` (9 lines, each 12/12; every run's pup given and mum calmed) | logs/F-bots79-on.txt |
| castBots 3-78, seeds 1-12, all bots, both settings | `want toy 3-78, every skill on: 0 bot/setting lines FAIL` (each 12/12; every run led home and calmed) | logs/F-bots78-on.txt |
| planted B1: jumpRoll off | `skill jumpRoll OFF (planted): 9 bot/setting lines FAIL` | logs/F-bots79-off-jumpRoll.txt |
| planted B2: deliver off | `skill deliver OFF (planted): 9 bot/setting lines FAIL` (0/12 on every line) | logs/F-bots79-off-deliver.txt |
| planted B3: lead off | `skill lead OFF (planted): 9 bot/setting lines FAIL`. Lines `child normal: 10/12`, `child easy: 2/12`: the slow child often leads it home without the skill | logs/F-bots78-off-lead.txt |
| test RED on base, GREEN after | pangolinLane, lead, pupCarry, lipWalkOff: none exists on the base (RED). Planted inside them: reset undoing a kept trade, and the lip lines reverted: each RED (`a reset never undoes it`; `he walked off ... (at 2938, 523)`) | in session |
| validateStage on each toy, both settings | `3-79 normal []`, `3-79 easy []`, `3-78 normal []`, `3-78 easy []` | in session |
| lock vs db2b3351a (8 layouts, both settings) | `lock: 102/102 stages unchanged` | logs/F-lock.txt |
| drawcheck on the toys | DRAW2 | logs/F2-draw-toys.txt |
| the lip fix, castBots World 3 and 5 | base vs head, seeds 1-8, 21 stages: World 3 no pass count moved. World 5: 8 lines worse, 4 better. ISOLATED: head minus the 2 lip lines = base (99 lines, 0 changes). Widened to seeds 1-24 on 5-1/5-4/5-6/5-7/5-9: every line within 2 except 5-7 child N 15->12. Its two new misses, traced: rescued at "a 56/57 px waist-high step ahead" (x 17760, x 19007), not at a lip. The base bots rode the bug (5-9 seed 1: 8 walk-away hoists, 4 at one lip). The lead's ruling: the fix stands | logs/cmp-*.txt, wide-*.txt |


## Pictures
`reference/qa-reports/ENG-39B/pics/`: each toy state, upright 390x844 and sideways 844x390. FILL the polish read.

## Found, not mine
- ENG-39A's wantPlay walkCalm walked every bodied want to its wall. It is fixed by ENG-39A (WantDef.calm, 21724b52a).
- The old World 5 hazards that the lip fix's shifted timing now trips (for the lead's engine list): the 5-7 child bot at its ~56 px waist-high steps (x ~17760, ~19007), and a spider over a 64 px drop on 5-9 (x ~18550).
- 3-1 passes 0/8 on every bot on the base too (castBots seeds 1-8), so it is not this change.
- stumps.test.ts "a log on a stump is thin and its stump meets its underside" fails on the base too (inherited).
- Stray branch `t-eng-39b-kit` (4ce4ac9ee, also on t-eng-39b): my delete fails ("remote end hung up"). Please delete it.

## Learned
- Inserting a line into engine.ts's update, read the line after it: an `else if` hangs off whatever comes before it. The lock (layouts) and bots on your own world cannot see it; only the touched run did.
- A charge aimed at Pokey always ends behind him, so on flat ground it never threatens. A rolling hazard he must cross is a LANE roller (end to end), and it must see a still sloth.
- Before adding a bot skill, grep for the names you plan to use: ENG-39A and I both made tools/inspect/wantBots.ts, tools/engine/wantshoot.mjs and a private `wantWorking`. Lanes building side by side should name their files by their own piece (helpBots, leadPlan).

## Hours and cost
GO 3:52 PM to report at about 6:1x PM ET: about 2 h 20 of the 2 h 45 budget (plan 3:45-3:49 before it).
get_session reports `cost_usd 1.97` with 2.9 M cache-read tokens (REPORTED by get_session; it may not count everything).
