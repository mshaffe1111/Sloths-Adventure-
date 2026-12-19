# ENG-NETREACH: the checkers climb nets

Base `origin/release-0.10.15` = `0e2c370d9`. Branch `t-eng-netreach`; code head is named in the proof table's logs (first line of each).
Opus 5.5, high. Started 12:02 PM ET.

## The cause (CHECKED in code)
1. **realReach.ts knew no net.**
   - Its places were platform, trunk, rope, liana and mushroom.
   - A move that ended holding a net (engine.ts updateNet: `p.climbing` with `p.netId`) read as "caught something" only through `nearTreeVine`, which is null on a net.
   - So no net was ever a place, and no move ever started from one.
   - `workPieces` freed only knots stood under on ground, never 4-5's mesh knots (`DotKnot.mesh`), its slit or the snag.
   - Result: 4-5 was stranded at p1.0.
2. **levelCheck's `nearReachable` counted a pickup only near a reachable ledge** (or a trunk, a rope, warm air, a glide). A petal held on a net with no ledge beside it read as out of reach. pickupCheck (petalPass.ts) reads the same errors.

## What changed
**`src/game/realReach.ts`:**
- **A net part is a place** (kind `n`, key `n<id>.<part>`).
  - `partsOf` maps a net's mesh in 8 px cells with net.ts `holdable()` and flood-fills it. A torn hole that cuts the mesh in two makes two places.
  - A move that ends holding a net is that part. Every untied net part is a target. Moves toward one hold Up from the start (`grab`), so the engine's own grab takes it, standing or in the air.
- **Moves from a net part:**
  - he is put at a hold in that part (as a trunk's height is today);
  - the engine plays the exit: leap (jump), vault (up at its top), down (at its foot), or across (onto a net hung beside);
  - the way off the target asks for comes first.
- **Nets' pieces, worked as the engine asks** (`workNets`), wherever a reached net part holds the spot:
  - a mesh knot: he hangs still at its spot, and asks again if a timed trip turned her back;
  - a slit: he holds it open at its spot;
  - the snag: he climbs beside her (`caughtAt`, `CAUGHT.beside`) and keeps still.
  - Ground knots are worked as before (`if (k.mesh) return` keeps them apart).
- **A pickup on a net** (`touchOnNet`): he is put at holds around it, and the engine says whether he took it.
- **Nothing changes on a stage without nets:**
  - the vine catch now also requires `p.netId === undefined`, and without nets it always is;
  - `workNets` and `touchOnNet` return at once;
  - net targets come only from `nets()`, which is empty.

**`src/game/net.ts`:**
- `netJoins`' grouping is moved, unchanged, into `netGroups` and `takesFrom`.
- New `netsHeld`: the nets of any group he can take one of from a reached ledge, a tied-up net counted as the net it will be, as `netJoins` counts it.
- New `netTouches`: a pickup inside a net's box, from its top less 20 px (his body with his hands at the top) to its foot.

**Other files:**
- `src/game/levelCheck.ts` `nearReachable`: a pickup `netTouches` a net in `netsHeld` is in reach.
- `src/game/w4RealReach.test.ts`: a stage with nets is played on Easy too (`setDifficulty`).
- `src/game/netCheck.test.ts`: a new test.
  - It finds a point on a net that no other rule counts (on 4-5's tall nets; the toys are too small) and checks that a petal there is in reach.
  - It also checks that a petal in the air past that net is still out of reach.

No stage id in engine code: `generalitycheck` "26 literals, 26 known" PASS.

## Proof (counts lines copied from the logs in `logs/`)
| Bar | Result | Log |
|---|---|---|
| w4RealReach 4-5, red on base | base set: "not ok 51 - 4-5 ...", "# pass 58 # fail 1". The base's own 4-5 run: "the shrine is never reached", "stranded at p1.0 (x 20..1295, y 4200)", 3 hearts missed | `realreach-base-0e2c370d9.txt` |
| Green on head, Normal and Easy | head set: "ok 51 - 4-5 ...", "# tests 59 # pass 59 # fail 0". On the head the test plays 4-5 on Easy too. Each setting takes about 5 s: shrine reached, 0 missed, 0 traps, 20 net parts, knots 0 and 2-7 freed on the net, slit 0 held open | `realreach-head.txt` |
| Plant: nets off in realReach | "not ok 1 - 4-5", "seed 1: the shrine is never reached", "stranded at p1.0", and the same on easy seed 1 | `plant-realreach-nets-off.txt` |
| Plant: nearReachable without nets | "not ok 8", "flower #9901 at (14120, 1490) is out of reach" | `plant-nearreachable-no-nets.txt` |
| Every other RealReach stage the same | all 58 other tests "ok" on base and head (same files). The search counts per stage are **byte-identical** base vs head for 4-1..4-4, 4-6..4-8 and 5-1..5-5 (trials, frames, places, pickups, traps; e.g. "4-8 trials 2066 frames 148917 reached 156 collected 172 traps 0 exit true"): not just green, the same search | `rrcount-base.txt`, `rrcount-head.txt` |
| netCheck (levelCheck nets) | "# pass 8 # fail 0" | in the touched set |
| The touched set (117 test files that import levelCheck.ts, net.ts or realReach.ts), fresh processes | see below | `touched-head.txt` |
| Lock, 16 layouts | base record "lock: wrote 3264 builds of 102 stages" EXIT 0. Head vs that record: **"lock: 102/102 stages unchanged"** EXIT 0 (first line names head 9cbe558bb) | `lock-record-base-0e2c370d9.txt`, `lock-check-head.txt` |
| tsc | `npx tsc --noEmit -p .` exit 0 | |
| pickupCheck on 4-5 (base and head, both settings) | `[]`, no reach errors. Today's 4-5 holds no pickup in a net's box on Normal and 2 on Easy, both already in reach | in the session |
| DIRECT-45P's petals on a scratch merge | NOT DONE: `t-direct-45p` is not on origin (`git ls-remote`: no such ref) | |

## Found, not mine
- None yet.

## Learned
- A climbable SURFACE (a net) is a place per connected part of its mesh, not per piece. Map the parts with the piece's own `holdable()`, so a tear that cuts it is respected, and the search can then teleport within a part honestly, as it does along a trunk.
- A test that a rule counts something must pick a case no OTHER rule counts: the first petal I tried was also counted by the glide rule, so its plant stayed green.
