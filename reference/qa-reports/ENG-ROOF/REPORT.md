# ENG-ROOF: a down tower never roofs a bounce piece: his head room over it and its throw column kept, in the tower piece for every world (R-165.594)

## EXACT NEXT STEP
(PENDING: filled at the hand-over from `TZ=America/New_York date`.)

## 1. Done-items with evidence (base t-eng-w3 4f49571e0 by `git ls-remote` at 1:05 PM ET; candidate ba8f4b10, FROZEN, chattr +i src tools)
1. TOY RED then GREEN: tower.test.ts 'towerCatches going down never roofs a bounce piece ... (ENG-ROOF, R-165.594)': the kit's
   shelf/cap/shelf laid as a toy (no kit branch). RED on 4f49571e0's tower.ts: `cap 569: the catch at x 744-924, y 501 lies 68 px over
   the bounce cap: his head room is 84` (red-toy-before-fix.txt; the kit's own case: a 180 px catch 68 px over the cap). GREEN with the
   fix (green-toy-after-fix.txt): the catch goes to 714-894 @298, 271 px over the cap; cap 669 (the base hung it 168 px over: head
   room kept, inside the throw) goes to 714-894 @387, 282 px over (toy-probe-both-trees.txt, from toy-probe.mts on both trees).
   EACH HALF NEEDED: planted with the head-room half only (`|| thrown` taken out): RED, `cap 569: the catch at x 744-924, y 387 lies
   182 px over the bounce cap, inside the throw (265 px)` (planted-no-throw-column.txt); tower.ts restored, `cmp` equal.
2. KIT SEED: w3.test.ts whole on t-kit-w3a e42e28bc1 + this fix (git apply, a scratch tree): pass 12 fail 0, its head-room case 7
   GREEN (red there before: 'normal 9: x 774-844, y 8434 lies 68 px under x 745-925, y 8366'), 1:10-1:14 PM ET
   (kit-w3-e42e28bc1-plus-fix.txt). The kit's broad diff did the same 12/12; this one changes only the room rule.
3. LOCK: 1-4 ALONE (`lockall --layouts 16 --stages 1-4`, base 4f49571e0 -> candidate): `1/1 stages unchanged` (32 builds, both
   settings): the shipped down tower does not move, so no castBots on it is owed. The full lock: (PENDING).
4. GATES on the candidate: tsc 0 (tsc-ba8f4b10.txt); generality PASS 26/26 known; PRE-FREEZE (D168), every file importing tower.ts
   (tower, towerBots, towerMend, legs, legsLay, camRepick, cameraFollow, w3): tests 123 pass 123 fail 0, 1:14-1:18 PM ET
   (prefreeze-ba8f4b10.txt). Frozen hash sent to the lead for the 6 shard tails. Base suite (step 0): (PENDING).
5. LANDED: (PENDING).

## The fix (tower.ts, the catch's room rule `cramped` only)
- A bounce piece is stood on as wood is: `cramped` reads solid wood AND bounce pieces for his head room (HEAD, 84 px), both flows.
- Going down, `thrown`: no catch across a bounce piece's column (its span and half his body, 22 px, either side) from its top up to
  the bounce's rise (bounceV^2 / 2 gravUp = 181 px) plus HEAD: 265 px. Wood thinner than a wall is one-way: a catch in the throw takes
  the bounce meant for the lip. Feeds every caller of `cramped` (the catch heights, the run-on to a wall).
- Narrower than the kit's proven diff (which made `solid` itself count bouncy, so storeyAt, passes and slotted moved too): only the room
  rule changes, as the packet's WRITE line says.
- Side effect, named: when every height under an open end over a cap lies in the throw (the toy with the cap 335 px under the shelf),
  the lay now REFUSES the roll by name (TowerRefusal, a blind drop) and the seed search rolls again, where before it hung the roof.

## 2. Polish check
No drawing changed; no stills owed by this box. The moved rows (if any) are judged by castBots, not by eye.

## 3. Pushback
None.

## 4. Suggestions (ready packets)
- CONTENT/ENGINE (lead's call): the same throw-column guard for UP towers (a catch over a bounce piece's column there is a ladder or an
  intercept); not in this packet's objective ("a down tower"), so not laid here.

## 5. Unresolved
(PENDING)

## 6. Method update
- A kit's proven one-line root (bouncy counted as wood) is a starting point, not the fix: narrowing it to the one rule the packet names
  kept 1-4 unchanged (lock 1/1) where the broad `solid` change reaches four rules.

## 7. Turnover note
engine-core.md is outside this packet's WRITE list: proposed text for it: "tower.ts cramped: bounce pieces count for head room; going
down `thrown` keeps a bounce's column (rise + HEAD = 265 px) clear; toy in tower.test.ts (ENG-ROOF)."

## Learned
- Wood under WALL_H is one-way (engine.ts:2750): a 'roof' over a bounce is really an intercept; size the guard by the throw, not the body.

LESSONS APPLIED: D115 (both trees frozen), D57 (queue read at each step and push), D36 (status -sb before commit), D30 (times from date).
