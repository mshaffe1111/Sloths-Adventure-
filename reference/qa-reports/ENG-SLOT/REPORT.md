# ENG-SLOT: the level check refuses a walk-under slot

Base f55b1115bb9a46461768f9b19358912cc3b1e89c (release-0.10.10). Branch t-eng-slot. Opus 5.5, high. Same session as ENG-37C/38C.
Start 3:30 PM ET (date). End: FILL. Budget 45 min, hard stop 1 h 30. Checkpoint a045b43e6 at 3:38 PM (rule + 3-7 red).
Heads: a045b43e6 (rule), 8f8d548a0 (known list + tests). FINAL CODE HEAD: FILL.

## What changed
- `src/game/levelCheck.ts`, its own section "WALK-UNDER SLOTS" (clear of the dark-zone section ENG-38C changed): `walkUnderSlotsAll`
  finds every slot; `walkUnderSlots` drops the known ones; `validateStage` adds them once, from its top call only (`!opts.walls`: never
  a puzzle room's own walk inside it). A slot: a SOLID shelf with height < WALL_H whose bottom is within 2 px (SLOT.level) of a
  solid/fragile floor's top, the floor ending at the shelf's side within 6 px (SLOT.joint), and no other floor at that height running
  38 px (SLOT.past, his body's width) on past the joint. Message: stage, joint x, the way he walks, the floor, the shelf, its depth.
- THE THRESHOLD: `WALL_H = 50` (physics.ts:10). engine.ts:3012, the side-wall pass: `if (plat.broken || plat.type !== 'solid' ||
  plat.height < WALL_H) continue;` (a lower solid is no wall). The thin-lip catch (engine.ts:3130, LIP_CATCH 22 px) is Meeca's only
  (`this.mc`); Pokey has no walking step-up (STEP_UP is the jump help against walls of WALL_H and over). No physics change.
- `src/game/walkUnderSlot.known.json` (shrink-only; the lead's ruling A, 3:38 PM): the nine LIVE slots the rule found (below);
  `tools/perf/knowncheck.mjs` tracks it (an added entry fails); `walkUnderSlot.test.ts` fails a listed slot that is gone ("FIXED, still
  listed") and a new one; 3-6, 3-7, 3-8 never on it (asserted).
- `src/game/walkUnderSlot.test.ts`: 3-7's roof walk copied at 09c55760f -> exactly its 12 slots; shelves WALL_H deep -> green, WALL_H-1
  -> 12 again; 1-3's 25 px bump copied as laid -> green (planted: its under-floor taken away -> 2 slots); validateStage refuses only an
  unlisted slot (4-1 layout 1); the known list equals the live slots of layouts 1-4, both settings.

## Live faults the check found (for the next list; the lead files them)
Walk-under slots on LIVE World 4 stages, each walked in RealPlay (seed = layout; hold the way, no jump): he walks under and falls.
| stage | layout | joint, way | shelf | RealPlay fall (feet y) |
|---|---|---|---|---|
| 4-1 | 1 | x 2044 left | 1677-2044 y4545, 24 deep | 4569 -> 6557+ |
| 4-1 | 1 | x 928 right | 928-1341 y1687, 22 deep | 1709 -> 2425 |
| 4-1 | 3 | x 2582 left | 2275-2582 y5508 | 5534 -> 7055 |
| 4-1 | 3 | x 1552 left | 1138-1552 y739 | 761 -> 2073 |
| 4-1 | 4 | x 2850 left | 2587-2850 y5079 | 5102 -> 6338+ |
| 4-1 | 4 | x 2302 left | 1985-2302 y4707 | 4733 -> 5992+ |
| 4-6 | 1 | x 1938 right | 1938-2255 y7456, 26 deep | 7482 -> 9361 |
| 4-6 | 3 | x 1410 left | 1127-1410 y6843 | 6865 -> 8507+ |
| 4-6 | 4 | x 1504 left | 1190-1504 y7957 | 7979 -> 9087 |
(each in both settings; logs/slotwalk-4-1-4-6.txt, slotwalk-layouts-3-4.txt, rule-on-live-stages.txt). My 3:38 PM message gave 4-1 as
two slots in layouts 1, 3, 4: wrong, I read layout 1 only; corrected to the lead at 3:44 PM.

## Proof (logs in `reference/qa-reports/ENG-SLOT/logs/`)
| bar item | counts line | log |
|---|---|---|
| the rule on 3-7 at 09c55760f, both settings | `3-7 normal: 12 slots`, `3-7 easy: 12 slots` (x 1660 L, 1740 R, 2660 L, 2740 R, 3660 L, 3740 R, 5160 L, 5240 R, 5860 L, 5940 R, 7160 L, 7240 R) | rule-on-3-7-09c55760f.txt |
| the rule on every live stage (102 x layouts 1-4 x 2), base | `slotall: 816 builds, 12 with a walk-under slot` (4-1 and 4-6, the nine above) | rule-on-live-stages.txt |
| tsc | exit 0 | inline |
| walkUnderSlot.test.ts | `# tests 5 # pass 5 # fail 0` EXIT 0 | walkunder-test.txt |
| PLANTED: the rule off | roof + bump tests RED `# fail 2` | planted-rule-off.txt |
| PLANTED: a known entry taken off | FILL | planted-known-pk1.txt |
| PLANTED: a stale entry added | FILL | planted-known-pk2.txt |
| touched.ts (93) + every levelCheck/validate test file = 111 (validate + world1 below) | FILL | bar-tests.txt, bar-test-list.txt |
| validate + world1 base vs head | FILL | validate-world1-*.txt |
| validation lock (102 x layouts 1-4 x 2), base vs head | FILL | vallock-*.jsonl |
| lock vs f55b1115 (--layouts 8) | FILL | lock-base.txt, lock-head.txt |

## Learned
- Read a scan's whole log before naming what it found: I reported 4-1's slots from one layout and had to correct it.

Cost: FILL.
