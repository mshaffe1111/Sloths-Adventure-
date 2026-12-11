# ENG-37A: 3-7's pieces, half A (P1 dark thread + ledge, P2 let-down root, P5 the loop's flags, P5b the loop's HUD bar), toy 3-86

Base 98be3f7e7. Branch t-eng-37a. Code head: f09787639 (the final touched run's head); later commits logs and report only. Times from `TZ=America/New_York date`. GO 10:21 AM ET.

## What changed (file:line)
- **P5, flags in the order he meets them.** `direct/lay.ts:222` DirectLayout `flagsMet` (a loop declares it); `lay.ts:234` each checkpoint gets
  `order` and the list stays in met order (unset: sorted by x, as before). `gen2/tower.ts:1950-1965` flagFurther reads `metOrder` (the spawn
  is before every flag); engine.ts:3284 (touching a flag), :861 (a piece's respawnAt) and startAtFlag (the phone's resume) all go through it.
  `levelCheck.ts:1010` judges such flags in that order. FOUND first: on base a loop's flags west of the start and on the roof were refused.
- **P5b, the HUD bar on a loop.** `routeBar.ts:51-96` MetBar: legs spawn -> flags in met order -> totem; the leg after the furthest flag
  reached; his place projected along it; never back; only where he stands or climbs. `engine.ts:1145` uses it only when every flag carries
  `order` (unset: the travel mode's bar).
- **P1, dark thread and dark ledge.** A `look:'dark', climb:true` thread with no `needsLight` was already a never-off vine (thread.ts:336).
  New: `glint.ts` (cool pinpoints, steady, whole in the dark, gone by FERN.litAt), `pieces/glintPiece.ts` (layer 'glow', over the veil, one
  baked dot per glint, culled to the view), `thread.ts` `glints` + its check, `lay.ts` Floor `glints`; `stageGenerator.ts` `glints`.
- **P2, the let-down root.** `pieces/letDownPiece.ts` (63-110: crossing the knot while hanging from that root lets it down; its climb is
  `Vine.off` until then; respawn keeps it; a run resumed at a flag laid after its beat finds it down; a FRESH start lays it rolled: a new run
  starts at the start and the loop is told again). `lay.ts:262` the `letDowns` row and its checks.
- **Painted art (the lead's cut 9236948325):** `src/assets/w3-37/root-roll|root-strand|root-knot.webp`, `rootArt.ts` (each baked once),
  letDownPiece draws the roll and strand (stand-ins deleted), `backdrop.ts` kind `rootKnot` + `backdropPiece.ts` (grotto unchanged);
  CATALOG-MASTER rows w3-37#root-roll, #root-strand, #root-knot; `--emit`: w3.json +2 rows, cast.json +1, nothing else.
- **The toy's borrowed story line (the lead's look 11:17):** "Seems to me we've been here." in 7 of 8 shots was 3-9's WAYSIDE line
  (wayside.ts:123, way.3-9): every toy borrows 3-2's config at miniIndex 9 (threadFixtureStage.ts threadFixtureLevel), and dueLine
  (wayside.ts:376) says it once the HUD ratio passes 0.5 (the stills' moves put it past half on every fresh page). Not a circles help.
  Fix: `waysideApplies` refuses a row with `asides: false` (wayside.ts:276-278), set on 3-86's toy row only (threadFixtureStage.ts:244).
  3-7's real row (mini 7) says way.3-7, not 3-9's (the test asserts it). Other toys still borrow 3-9's line (not mine).
- **The strand's width (the lead's look):** drawn 28 wide, the painted root's trunk (about 41 of its 130 px) was ~9 world px, 8 css px
  upright. Now drawn 88 wide (rootArt.ts ROOT_ART.strand): trunk ~28 world px = 25 css px upright (zoom 0.886), 20 sideways (0.722).
- **Toy 3-86** `direct/loopHarness.ts` (registered `threadFixtureStage.ts`), bots `tools/inspect/loopBots.ts` (castBots' castRun),
  stills `tools/engine/loopshoot.mjs`, tests `src/game/loopToy.test.ts`.

## Proof (counts lines copied from the logs, all under logs/)
Every bar item on the code head f28a7383f (later commits are logs and this report only).

| bar item | counts line | log |
|---|---|---|
| tsc | `tsc EXIT 0` | logs/tsc-final.txt |
| generalitycheck | `97 engine files ... 26 literals, 26 known` `PASS` | logs/generality-final.txt |
| toy tests (loopToy.test.ts, 19) | in the touched run below | logs/touched-final.txt |
| RED on base 98be3f7e7 | `# tests 15 # pass 6 # fail 9` (P1, P2, P5); P5b `# tests 3 # pass 0 # fail 3` ('the bar went back at x 1497: 0.312 -> 0.311') | logs/red-on-base.txt |
| planted fault per piece | P5 flagFurther by x: fail 4; P1 glints in a light: fail 1; P1 dark thread no climb: fail 2; P1 a climbable thread within the hall's reach: fail 2 (first stayed green: the flight watched one thread; widened, unplanted pass 2); P2 respawn rolls it up: fail 1; P2 knot never lets down: fail 3; P5b no met bar: fail 4; the toy row without `asides: false`: fail 1 | logs/planted.txt |
| castBots on the toy (loopBots: castRun), seeds 1-12, both settings, five bots | `loopBots 3-86: 108/108 runs pass (the exit, the goal full, no rescue)`; each row PASS 12/12, rescues 0, lives 0 | logs/loopbots-final.txt (+ rows .jsonl); first run 107/108: logs/loopbots-1.txt |
| the lock vs 98be3f7e7 (lockall --layouts 8, all 102 stages, both settings) | `lock: 102/102 stages unchanged` (1632 builds) on f28a7383f; only the toy moves (3-86 is in no world's list, so not in the lock). On the FINAL code head f09787639: `lock: 102/102 stages unchanged`, EXIT 0 (logs/lock-head-final.txt, base run reused). | logs/lock-base.txt, logs/lock-head.txt |
| drawcheck 3-86 alone | `✓ 3-86 port` `✓ 3-86 land` `PASS (60 s)` | logs/drawcheck-3-86.txt |
| touched (36R's tools/team/touched.ts as at 3aa4ebf5c, run from scratch, vs 98be3f7e7) | PARTIAL, stopped on the lead's word 12:12 PM: files 1-140 of 256, `1118 subtests, 0 not ok` (loopToy.test.ts is file 171: run alone, 19/19). Files 141-256: the lead's CI candidate run 48824736577 on 65bef456a (= f09787639 + report); a red there comes back to me | logs/touched-final.txt, list logs/touched-list-final.txt (256 files); two earlier runs stopped by me on stale heads (449 and 451 subtests, 0 not ok): logs/touched-partial-*.txt |
| art | catalog + inventory: w3.json 991 -> 993, cast.json 7380 -> 7381, nothing else; art tests `# tests 35 # pass 35` | (this report) |

## Stills (stills/, upright 390x844 and sideways 844x390, 2x; each shot's line in logs/stills.txt)
Each upright and sideways, `stills/<name>-upright.jpg` / `-sideways.jpg`; the line for each (glints drawn / showing / put out by a light,
the light at the point, the bar) in logs/stills.txt. No page errors.
- 1 glints from afar, below the dark ledge (upright: the ledge's lip and the threads as cool pinpoints, nothing else of them shows)
- 1b from the top: the far thread and the chasm's hanging threads as dotted lines of glints (sideways reads best)
- 2 / 3 the thread and the ledge in Dot's light: plain, their glints put out there (13 of 20 / 17 of 40 put out), the rest glinting on
- 4 the chasm from below: the threads hang far out of reach
- No aside card in any shot (logs/stills.txt: 0 'been here').
- 5 the PAINTED roll on the east roof's lip, the knot on the root; 6 unrolling; 7 down; 7b the PAINTED strand from the lip to the hub floor, its trunk ~28 world px
- 8 climbing down the far thread; 9 the far ledge looking back; 10 the camera leading west
- 11 the PAINTED root knot at the hub (upright from its foot; sideways whole under the HUD)
- 12 P5b: the bar on the west leg, a fresh run, rising (0.122 at x 784, from the start's 0)

## HUD and progress readers checked on a loop (the lead asked)
- engine.ts:4045 the HUD bar: FIXED (P5b). engine.ts:3284 / :861 / startAtFlag flag order: FIXED (P5). levelCheck.ts:1010: FIXED.
- stageModes.ts walls (right mode: minX the world's edge, maxX past the exit): fine on a loop (he can go west to the edge).
- the camera's look-ahead turns with his facing (cameraFollow.ts:164): still 10 shows the view leading west.
- firsttimer's progress and rescue read the inspector's route (route.ts), not x: the bots ran the loop with no rescue.
- NOT fixed, for the level line: Dot's hint lines placed by x (`says` with pastX) fire by x, so on a loop a line meant for the roof can show
  in the hub. StruggleWatch (dotGuideWatch.ts:213) reads progress as x or height: P6, ENG-37B's.

## Found, not mine
- (the lead's ruling: DIRECT-37) a missed catch of the roof root over the hub drops him 900 px to the hub and the whole shaft again; the
  child bot was rescued for it at 3-2's Easy 170 px. The toy hangs its root 150 px up and from 250 px in over the roof.
- The painted roll's and strand's inventory scale rows carry no gate number for the strand (fitted to its length, as a climb).

## Learned
- PLAYER x IS HIS MIDDLE AND y HIS FEET (engine.ts hangs him at ropeYAt + HANG_DROP); my first knot check used x + width/2 and never fired.
- A planted fault that stays green means the test watches too narrowly (the out-of-reach flight watched one thread by x).
- A toy on a borrowed config borrows that stage's story lines too: look at every word on screen in the stills, not only the piece.

## Hours and cost
Session from 10:13 AM ET (get_session created_at), GO 10:21, final report 12:18 PM: about 1 h 57 from GO (budget 2 h 15, hard stop 3 h); the touched run alone took 47 min before it was stopped. Cost: get_session shows no cost field.

## Misses I own
- One checkpoint (b) time was typed ("11:32" when the clock read 11:24-11:25), and the 11:55 (b) was missed while I waited on the touched run.
