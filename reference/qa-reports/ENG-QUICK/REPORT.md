# ENG-QUICK: the roll guard's quick clock sees a bead room; its level check judges as on main

Base: the frozen release head f059af149cf5e2236101ce04d4f024e79991cd4b. Branch t-eng-quick. Opus 5.5, high. Same session as ENG-SLOT,
ENG-HUSH, ENG-TESTS, ENG-BEADLINE (reopened by the lead; the container restarted at the start, a fresh checkout and install).
Start 7:14 PM ET (date). Head 7a36c9c95 pushed 7:30 PM. Report final 7:58 PM (date): accepted by the lead at 7:42 PM on the touched counts; the lock finished after. Budget 30 min, hard stop about 8:00 PM.
FINAL CODE HEAD: 7a36c9c9521b8fad745be5d05412945823bfe596.

## The reds (the release's CI run 48900395973, job test (4), src/game/rollGuard.test.ts:42)
1. 3-8 "92 s for a quick player (needs 120)" on all 10 rolls: guardRoll (tools/inspect/eraRoll.ts) takes variantRoute's route clock,
   which, like stageTime's model before ENG-BEADLINE's fix 3, did not see a bead room's work.
2. Three stages' sampled LIVE rolls outside layouts 1-16 carry walk-under slots (3-1 layout 217225 x397, 4-1 x8, 4-6 x3), refused by
   ENG-SLOT's rule inside guardRoll's level check.

## What changed
- `src/game/stageTime.ts`: `beadRoomSeconds(stage, P)`, the one bead-room count (each light-only ledge and cradle of a room whose item is
  the glow-bead x TIME.beadPiece 2.0, measured, x MODEL_TYPICAL.alpha / P.alpha). modelStage now calls it (its numbers unchanged).
- `tools/inspect/eraRoll.ts`: variantRoute's clock adds `beadRoomSeconds(st, MODEL_FAST)` (scaled for the quick player); guardRoll's
  `checkRoll(st, { slots: false })` (checkRoll takes CheckOptions; its other callers unchanged), a comment naming the finding and
  R-165.698 (ENG-FALL fixes the slots where they are laid, next release; slotcheck layouts 1-16 stays the rule's live gate).

## Proof (logs in `reference/qa-reports/ENG-QUICK/logs/`)
| bar item | counts line | log |
|---|---|---|
| tsc | exit 0 | inline |
| every W1-4 stage's sampled quick, before (f059af149) / after, 10 rolls each | 37 lines; ONLY 3-8 differs: `92 x10` -> `139 x10` (>= 120; <= the adult bot's quickest 146.8, ENG-BEADLINE's castBots) | quick-before.txt, quick-after.txt |
| rollGuard.test.ts whole | `# tests 36 # pass 36 # fail 0` EXIT 0 | rollGuard-test.txt |
| PLANTED: beadPiece 0 | 3-8 RED: `?layout=0: 92 s for a quick player (needs 120)` (and every roll) | planted-beadPiece-0.txt |
| touched.ts vs f059af149 (stageTime, eraRoll): 22 test files | `# tests 267 # pass 267 # fail 0` EXIT 0 | touched-run.txt, touched-list.txt |
| lock --layouts 16 vs f059af149, on 7a36c9c95 | `lock: 102/102 stages unchanged` EXIT 0 (nothing lays differently) | lock16-base.txt, lock16-head.txt |

## Learned
- Two clocks read the same piece: when one learns a piece, the other must read the same count (one function), or the next guard trips.

Cost: get_session usage.cost_usd $64.24 for the whole session at 7:58 PM ($53.11 at ENG-BEADLINE's final, 5:55 PM): ENG-QUICK about $11.
