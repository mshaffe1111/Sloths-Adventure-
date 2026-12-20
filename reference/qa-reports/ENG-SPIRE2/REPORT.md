# ENG-SPIRE2: what 4-9 still needs from the engine, four jobs (t-eng-spire2)

Base: t-direct-49 at 1d7b770a5. Started 6:26 PM ET 12-19; GO at 6:45 PM (the lead's message; order 2, 4, 1, 3). Every time is pasted
from `date`; every hash from git. CHECKED means by me, on the log named (logs/ in this folder); REPORTED means someone else said it.
FRAME NUMBERS ARE A SOFTWARE RENDERER'S: headless Chromium in this container draws without a phone GPU. They are CPU and call-count
numbers, not a phone's.

## FIRST: where it stands, and the exact next step
(written at the end)

## Step 1, the merge
7ca162520: one merge of d5326a69e (ENG-SPIRECRUMBLE job 4) onto 1d7b770a5, no conflicts (engine.ts drawParticles and its stills only).

## Job (2), ring catch at a wall: CLOSED at 9e5b60822
- What changed: src/game/spire/ringCatch.ts `endClosed` (his body, placed just past the lip as a drop places it, overlaps a platform: a
  wall closes that end); `flyOff` marks that drop `closed` without flying it, `ringCatchFaults` skips it. Kit only; no level touched.
- Why: on 4-9 all 30 faults were a drop placed INSIDE a pillar or buttress (from over the floor down past the foot), falling down
  through its inside. He cannot walk off an end a wall closes.

| Item | Result | Log |
|---|---|---|
| toy RED on base ringCatch | src/game/ringCatchWall.test.ts (spireCatch toy + a pillar from 200 over ring 2 down past the foot, floors ending at its faces, as 4-9's x 32120..32190): `# pass 0 # fail 3` EXIT 1: "the right end at x 4621 (ring 2, y 660), a drop: fell past the spire's foot", both settings | logs/job2-red-base.txt |
| toy GREEN | `# pass 3 # fail 0` EXIT 0; both settings faults 0 | logs/job2-green.txt |
| plant (open end) | the ring 1 catch under the open ends out: 4 faults, the left end x 4221 and right end x 5124 ("landed at y 1200, past the ring below"), never the walled end | logs/job2-green.txt |
| 4-9 (DIRECT-49's ringcatch49.mts) | base 1d7b770a5 `normal: 30 faults; 30 a drop placed inside a wall` (easy the same); head `normal: 0 faults` / `easy: 0 faults` EXIT 0 | logs/job2-ringcatch49-base-1d7b770a5.txt, logs/job2-ringcatch49-head.txt |
| spireCatch.test / ringCatchStrip.test | `# pass 6 # fail 0` / `# pass 3 # fail 0` | logs/job2-spireCatch-head.txt, logs/job2-ringCatchStrip-head.txt |

## Job (4), RealReach through a spire door: CLOSED at 8c8ea67fb
- What changed: src/game/realReach.ts `workDoors`: from every reached floor stretch that holds a door's mouth he stands on the stretch at
  the mouth (where every move starts) and the pad holds Up (the game's Up: the slide up) until the engine's own stepSpireDoor has him
  inside, then lets go; the frames run until he stands; that floor is reached, an edge from the stretch. Called from `explore()` wherever
  it runs (door 4's floor was found only in the deep pass). The engine moves him through; nothing is placed in the transit.

| Item | Result | Log |
|---|---|---|
| 4-9 before (the test, REAL_REACH_STAGES=4-9) | "seed 1: the shrine is never reached", 62 never picked up | logs/job4-w4RealReach-49-before.txt |
| 4-9 head, both settings (tools/reach49.mts: the test's body, Easy too) | `normal: shrine reached true; collected 50; missed 0; traps 0; dieOnly 0`; `easy: shrine reached true; collected 56; missed 0; traps 0; dieOnly 0`; doors 12884, 18916, 24947, 30979, 33995 gone through | logs/job4-reach49-head.txt |
| 4-1..4-8 both settings, base = head | every line identical, trials and frames included (e.g. 4-7 normal `trials 1698 frames 100628`) | logs/job4-reach-base-1d7b770a5-4-*.txt, logs/job4-reach-head-4-*.txt |
| door toy (4-98) RED on base | src/game/realReachDoor.test.ts `# pass 0 # fail 2`: shrine false, traps p2.0 v1 p1.1, no door gone through | logs/job4-door-toy-red-base-1d7b770a5.txt |
| door toy GREEN | `# pass 2 # fail 0`: door 1825 p2.0 -> p3.2; the dead end gives nothing new | logs/job4-door-toy-green.txt |

## Job (1), the particles' frame cost
(below)

## Job (3), a vine's top never on a fragile floor
(below)

## Found, not mine
- **4-9's pillar tops "never reached"** (w4RealReach still red on 4-9 for this alone): 16 of the 17 "the level check reaches platform N,
  the engine never does" are the 70-px pillars and buttresses whose top lies flush under the ring floor running over it at the same y
  (pillar 7 x 1740..1810 y 2130 under floor 1740..2500 y 2130): he stands there and the engine names the floor. Pre-existing (7, 8, 9
  are before door 1 and were listed on base). A RealReach.buried fix is offered to the lead.
- **A likely soft-lock on 4-9 (block 82, x 32190..36540, top y 1050)**: a miss into the 143-px gap between ring 6's ledges 79 (..34175)
  and 80 (34318..) lands on it (`drop at x 34200 from y 780: grounded ... y 1050 on platform 82`), and nothing takes him back up: every
  jump and double jump from x 32300..36000 tops out at feet y 885 (ring 6 is 780); the vine at 32100 is past the wall. Not looked for a
  Dot rescue in the real page. logs/found-block82-*.txt, tools/drop82.mts, tools/up82.mts. Sent to the lead 6:57 PM.
