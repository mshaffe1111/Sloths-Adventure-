# ENG-37A: 3-7's pieces, half A (P1 dark thread + ledge, P2 let-down root, P5 the loop's flags, P5b the loop's HUD bar), toy 3-86

Base 98be3f7e7. Branch t-eng-37a. Final head: FINAL_HEAD. Times from `TZ=America/New_York date`. GO 10:21 AM ET.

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
- **Toy 3-86** `direct/loopHarness.ts` (registered `threadFixtureStage.ts`), bots `tools/inspect/loopBots.ts` (castBots' castRun),
  stills `tools/engine/loopshoot.mjs`, tests `src/game/loopToy.test.ts`.

## Proof (counts lines copied from the logs, all under logs/)
PROOF_TABLE

## Stills (stills/, upright 390x844 and sideways 844x390, 2x; each shot's line in logs/stills.txt)
STILLS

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
- Pokey says "Seems to me we've been here." when the stills script moves him (an engine line, not new).

## Learned
- PLAYER x IS HIS MIDDLE AND y HIS FEET (engine.ts hangs him at ropeYAt + HANG_DROP); my first knot check used x + width/2 and never fired.
- A planted fault that stays green means the test watches too narrowly (the out-of-reach flight watched one thread by x).

## Hours and cost
HOURS
