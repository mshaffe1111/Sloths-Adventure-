# ENG-SLOT: the level check refuses a walk-under slot

Base f55b1115bb9a46461768f9b19358912cc3b1e89c (release-0.10.10). Branch t-eng-slot. Opus 5.5, high. Same session as ENG-37C/38C.
Start 3:30 PM ET (date). Final pushed 4:58 PM (date): about 1 h 29 from start; budget 45 min, hard stop moved by the lead to 5:30 PM. Budget 45 min, hard stop 1 h 30. Checkpoint a045b43e6 at 3:38 PM (rule + 3-7 red).
Heads: a045b43e6 (rule), 8f8d548a0 (known list + tests). Then fe2eb5148 (the gate), e2fc46470 (slots:false in the rolls). FINAL CODE HEAD: e2fc4647035e037bfcac187ff6a91725385a9cbb (the
final commit adds only this report and logs, without [skip ci]).

## What changed
- `src/game/levelCheck.ts`, its own section "WALK-UNDER SLOTS" (clear of the dark-zone section ENG-38C changed): `walkUnderSlotsAll`
  finds every slot; `walkUnderSlots` drops the known ones; `validateStage` adds them once, from its top call only (`!opts.walls`: never
  a puzzle room's own walk). A slot: a SOLID shelf with height < WALL_H whose bottom is within 2 px (SLOT.level) of a solid/fragile
  floor's top, the floor ending at the shelf's side within 6 px (SLOT.joint), and nothing holding him there: no other floor at his height
  starting within SLOT.walk (60 px) past the joint, and no wall (>= WALL_H, `blockBeside` at his feet with BODY_H 48) at the joint.
- THE THRESHOLD: `WALL_H = 50` (physics.ts:10). engine.ts:3012, the side-wall pass: `if (plat.broken || plat.type !== 'solid' ||
  plat.height < WALL_H) continue;`. The thin-lip catch (engine.ts:3130, LIP_CATCH 22 px) is Meeca's only (`this.mc`); Pokey has no
  walking step-up (STEP_UP is jump help against walls of WALL_H and over). No physics change.
- SLOT.walk = 60 MEASURED in RealPlay (1-1 layout 4's real shelf, the gap under it widened, Normal, from rest and from a run): <= 60
  walked across (dips <= 17 px), >= 70 fell (logs/gap-walk-measure.txt). It cleared two false reds (1-1 L4's 54-px block over a 54 gap).
- The wall clause: World 8's step columns cap a 246-px column with a 24-px shelf at the same x; he stops at the column's face (RealPlay,
  logs/slotwalk-sample-8-1-1.txt). Without it the scan named 60 such false slots on 8-2/8-5 Easy (rule-on-base-builds-L1-8-before-wall-clause.txt).
- `src/game/walkUnderSlot.known.json` (shrink-only; the lead's ruling A): EVERY slot in the BASE builds (no rule in the generator) of
  every live stage, layouts 1-16 (the release lock's), both settings: 32 (1-1 x3, 4-1 x21, 4-6 x8). Listed so no seed rerolls: gen2's
  variantAttemptFor rerolls an attempt until validateStage passes, so an unlisted live slot MOVES that layout (it moved 1-1 Normal L3/L4
  in my first validation lock). `tools/perf/knowncheck.mjs` tracks the list; `walkUnderSlot.test.ts` fails a listed slot that is gone
  ("FIXED, still listed") and a new one; 3-6, 3-7, 3-8 never on it (asserted).
- `src/game/walkUnderSlot.test.ts` (7 tests, ~90 s): 3-7's roof walk copied at 09c55760f -> exactly its 12 slots; shelves WALL_H deep
  -> green, WALL_H-1 -> 12 again; a block over a gap of 54 and 60 -> green, 70 -> a slot both ways; a 24-px cap on a 246-px column ->
  green (planted: column taken away -> a slot); 1-3's 25 px bump copied as laid -> green (planted: its under-floor taken away -> 2);
  validateStage refuses only an unlisted slot (4-1 layout 1); the known list exact on layouts 1-2 of every live stage, both settings.
- `tools/engine/slotcheck.ts` (the lead's ruling 4:26 PM: the 9-min scan leaves the unit suite): every live stage, layouts 1-16, both
  settings; FAILS on a NEW slot, on a listed one gone (FIXED, still listed) and on 0 builds. CI job `slotcheck` in
  `.github/workflows/gates.yml` beside paintcheck; `reference/methods/gates.md` row 8d. Known entries now carry their `layouts`.
- The walk window is inclusive (a floor starting exactly 60 past the joint holds him: 60 was measured walkable).
- THE RULE JUDGES FINISHED STAGES ONLY (the lead's ruling A, 4:46 PM): `CheckOptions.slots` (default on); `slots: false` at every
  generator path that acts on validateStage's errors: stageGenerator findValidAttempt and variantAttemptFor, gen2 pipeline's judge (3
  calls), w4Normal (2), petalPass (reachOpts), w1mix. WHY: on fe2eb5148 (rule inside the rolls) the lock read 100/102: 8-2 and 8-5 moved,
  because World 8's fungusTrunks (gen2/worlds/w8.ts:334) lays the bough column under each 24-px fungus step AFTER the roll; at validation
  the steps had nothing under them, the rule saw slots and the roll took another attempt (logs/lock16-head-fe2eb5148.txt). The live game
  rolls a layout from 1..1,000,000 (stageGenerator.ts:2851) and no longer steers rolls away from slots: slotcheck covers layouts 1-16 in
  CI, and a level's own test sees them (validateStage's default).
- NEXT LIST (for the lead): World 8's fungus trunks are laid after validation, so every check in the roll judges steps with nothing
  under them.

## Live faults the check found (for the next list; the lead files them)
All 32 in walkUnderSlot.known.json (each with its layouts). Twelve walked in RealPlay (seed = layout; hold the way, no jump): he walks
under and falls in every one:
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
| 1-1 | 3 (Normal) | x 28670 left | 28042-28670 y584 | 606 -> 1739 |
| 1-1 | 4 (Easy) | x 28602 left | 28118-28602 y737 | 761 -> 1514 (max drop 753) |
| 1-1 | 4 (Easy) | x 28065 right | 28065-28167 y804 | 827 -> 1517 (max drop 690) |
The other 20 (4-1 and 4-6, layouts 5-16) are the same shallow-shelf shape, not walked. Logs: slotwalk-*.txt, rule-on-base-builds-L1-16.txt.
Corrections I made on the way (told the lead each time): 4-1 first given as two slots in layouts 1, 3, 4 (I read layout 1 only); my
first live scan ran with the rule inside the generator, so it never saw slots in seeds the rule rerolled away (1-1 moved).

## Proof (logs in `reference/qa-reports/ENG-SLOT/logs/`)
| bar item | counts line | log |
|---|---|---|
| 3-7 at 09c55760f through ITS OWN test path (my head e2fc46470 merged into 09c55760f, scratch f7b6ea38f): directLevel37.test.ts | RED: `# tests 12 # pass 10 # fail 2`; 'the level check finds no fault' lists the 12 walk-under slots | directLevel37-on-09c-merge.txt |
| the rule on 3-7 at 09c55760f, both settings | `3-7 normal: 12 slots`, `3-7 easy: 12 slots` (x 1660 L, 1740 R, 2660 L, 2740 R, 3660 L, 3740 R, 5160 L, 5240 R, 5860 L, 5940 R, 7160 L, 7240 R) | rule-on-3-7-09c55760f.txt |
| the rule on every live stage BUILT ON BASE, layouts 1-16 x 2 | `slotbase: 3264 base builds (layouts 1-16, both settings), 32 distinct walk-under slots` EXIT 0 | rule-on-base-builds-L1-16.txt |
| tsc | exit 0 | inline |
| walkUnderSlot.test.ts (final code) | `# tests 7 # pass 7 # fail 0` EXIT 0, 89 s | walkunder-test.txt |
| slotcheck (final code, layouts 1-16) | `slotcheck: 3264 builds (layouts 1-16, both settings) in 626 s; 32 slots found, 32 listed; 0 new, 0 fixed-still-listed` EXIT 0 | slotcheck.txt (fe2eb5148's: slotcheck-fe2eb5148.txt) |
| PLANTED: the rule off | roof + bump tests RED `# fail 2` | planted-rule-off.txt |
| PLANTED: a known entry taken off (9-entry list, layouts 1-4) | RED: `NEW walk-under slots on live stages: 4-1|x2044|left|...` | planted-known-pk1.txt |
| PLANTED: a stale entry added (same) | RED: `FIXED, still listed (take them off walkUnderSlot.known.json): 4-2|x100|...` | planted-known-pk2.txt |
| the 109 levelCheck/validate test files + the direct importers of petalPass, w4Normal, w1mix = 111 (bar-test-list.txt; the lead's ruling 4:48 PM). NOT run here: the direct importers of gen2/pipeline (191) and stageGenerator (115): with slots:false the generator acts exactly as on base (the lock below), and they ride on the release's full set | RUNNING at the final push: 133 top-level results, 0 not ok; its counts line follows in a logs-only [skip ci] commit and a message | bar-tests.txt, bar-test-list.txt |
| validate + world1 base vs bd28d3eed (levelCheck then = final but the inclusive window) | both `# pass 38 # fail 12`, the 12 fail names identical (diff) | validate-world1-*.txt |
| validation lock (102 x layouts 1-4 x 2), base vs 8f8d548a0 (the first known list) | 2 builds differed: 1-1 Normal L3, L4 (the reroll finding above); superseded by the lock at 16 on the final list | stale run not kept |
| lock --layouts 16 vs f55b1115 (the release lock's), rule on, final code: HOW NO SEED REROLLED (every build's fingerprint, gen2 and its seed included, equal to the base's) | `lock: 102/102 stages unchanged` EXIT 0 (fe2eb5148, rule in the rolls: 100/102, 8-2 and 8-5 moved) | lock16-base.txt, lock16-head.txt |

## Learned
- Read a scan's whole log before naming what it found: I reported 4-1's slots from one layout and had to correct it.
- A new refusal in validateStage moves live layouts wherever the generator rerolls until valid: scan the BASE's builds (no rule in the
  generator) for what to list, over the release lock's layouts, and prove it with that lock.

Cost: ENG-SLOT and ENG-HUSH ran side by side in one session: $14.32 together to 4:42 PM (get_session usage.cost_usd $14.81 at
ENG-SLOT's start, $29.13 at 4:42 PM); the rest of ENG-SLOT after that in the lead's next read of get_session.
