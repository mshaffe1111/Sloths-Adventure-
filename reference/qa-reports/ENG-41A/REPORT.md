# ENG-41A: 4-1's pieces (World 4's first level)

Base db2b3351a, branch t-eng-41a, final head: FILLED AT THE END. GO 3:23 PM ET (12-12). Logs in `logs/`, stills in `pics/` and `pics-claw/`.

## What changed (file:line on the final head)
- **P1 the in-stage story panel.** `src/game/stagePanel.ts`: the hold (each line its typing + 1.6 s, floor 3 s, ceiling 9 s; a tap finishes the typing, the next moves on), `panelDue`, `panelSide` (the card away from him and Dot), `panelFaults` (the builder's check). `src/game/engine.ts` `panelTick` / `stepPanel` / `hurryPanel` / `panelHolding`: play holds on the engine's own steps when he is at a spot, standing or holding on, safe to stop (`safeToStop`), never over the intro card (`src/game/introCard.ts`, reported by `GoalCard.tsx`); once a visit. `src/game/direct/lay.ts` Beat.panels. Card: `src/components/StagePanel.tsx` draws each line's own story picture through the story player's composition, now one shared function (`storyDirect.ts` `directedScene`, used by `StoryPlayer.tsx` too); under the HUD band, tap layer z 32 (over the touch layer, under the HUD, so Menu still pauses).
- **P2 no line twice.** `src/game/storyStage.ts`: five panels, the act card's ten climb lines verbatim (the code's live words, SR-3/12/13), as story beats with their plates and casts. `src/game/storyWorlds.ts` W4_ACT keeps the fall and her grip only.
- **P3 Dot on his claw.** `src/game/clawHold.ts` (claw spot on ground / vine / root, the tug once, `clawFaults`), `src/game/pieces/clawPiece.ts` (her painted 'perch' frame at his paw), `dotLight.ts` `held` + `DotGuide.tsx` (no second Dot). Beat.claw, Beat.tug.
- **P4 the horn.** `src/audio/sfx.ts` `horn`, `src/game/audio.ts` `playHorn`, `src/game/pieces/hornPiece.ts`, Beat.horns.
- **P5** (check, do not rebuild). One new row: Beat.rocks -> World 4's falling rocks (`lay.ts` `rockRowFaults`: cycle fits, floor under it, never under an overhang). Already there, proven on 4-82: roots (creep), catch floors, `Floor.crumble` whole on every set-back (`engine.ts` `crumbledWhole`), the leaf card (`skills.ts` `newlyLearned('4-1')`).
- **P6** `tools/inspect/firsttimer.ts` `storyHeld`: the stuck clock holds through a story hold. `tools/inspect/panelBots.ts`.
- Toys: 4-81 `direct/panelHarness.ts`, 4-82 `direct/clawHarness.ts`, 4-83 `direct/hornHarness.ts` (on 4-1's config, `threadFixtureStage.ts` `from`). Stills: `tools/engine/panelshoot.mjs`, `clawshoot.mjs`. `tools/inspect/toyValidate41.ts`.

## The bar
FILLED AT THE END

## Found, not mine
- STORY-REWRITE.md's act card is older than the code (SR-3/12/13); the lead ruled the code's lines.
- The world's arrival chapter (W4: the falls, the feather) plays before 4-1, which is the climb out of the gorge.
- `tools/inspect/touched.ts` named in the brief was `tools/team/touched.ts`; I first wrote a duplicate (deleted).

## Learned
- For the level line: a laid overhang the bots can reach reads to them as "the way on" (rescues at its foot); lay it out of reach (4-82: 300 px).
- Never edit the tree a page check is serving: vite reloads the page mid-run (my first stills died that way). Run page checks from a clean worktree.

## Hours and cost
FILLED AT THE END
