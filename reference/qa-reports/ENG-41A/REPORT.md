# ENG-41A: 4-1's pieces (World 4's first level)

Base db2b3351a, branch t-eng-41a, **final code head 4730957dc** (later commits are logs and pictures only). Plan 3:16-3:19 PM ET, GO 3:23 PM,
bar in at the time below. Logs: `logs/` (each log's first line names it). Stills: `pics/` (4-81, at 9ed1d1521: nothing 4-81 lays changed
after it) and `pics-claw/` (4-82, at 4730957dc), upright 390x844 and sideways 844x390.

## What changed (final head)
- **P1 the in-stage story panel.** `src/game/stagePanel.ts` (the hold: a line is up for its typing at its voice's pace plus 1.6 s, floor 3 s,
  ceiling 9 s; a tap finishes the typing, the next moves on; `panelDue`, `panelSide`, `panelFaults`). `src/game/engine.ts:7686` `panelTick`
  (play holds when he is at a spot, standing or holding on and `safeToStop`; never over the stage's intro card, `src/game/introCard.ts`, told
  by `GoalCard.tsx`; once a visit), `stepPanel`, `hurryPanel`, `panelHolding`; the hold runs on the engine's own steps, so the pause button
  stops it and a headless bot waits it out. `direct/lay.ts:197` Beat.panels. The card `src/components/StagePanel.tsx`: each line's OWN story
  picture through the story player's composition, now one shared function (`storyDirect.ts:343` `directedScene`, StoryPlayer uses it too);
  placed under the HUD band (`cameraFollow.ts` HUD_BAND), on the side away from him and Dot; its tap layer z 32 (over the touch layer, under
  the HUD), so Menu still pauses.
- **P2 no line twice.** `src/game/storyStage.ts`: five panels ('cost.hang', 'cost.ledge', 'cost.top', 'cost.sorry', 'cost.horn'), the act
  card's ten climb lines verbatim (the code's live words, the lead's ruling: SR-3/12/13), written as story beats with the chapter's own
  plates and casts. `storyWorlds.ts:175` W4_ACT keeps the fall and her grip only.
- **P3 Dot on his claw.** `src/game/clawHold.ts` (his claw's place on ground / climb / root; her feet on it; the tug once at the first rock:
  her feet stay, her body leans; `clawFaults`), `src/game/pieces/clawPiece.ts` (her painted 'perch' frame, drawn behind him so his claw
  covers her toes, leaning back against the pull), `dotLight.ts` `held` + `DotGuide.tsx` (no second Dot). Beat.claw, Beat.tug.
- **P4 the horn far above.** `src/audio/sfx.ts:306` `horn` (a far brass call, quiet, in the far reverb), `audio.ts` `playHorn`,
  `src/game/pieces/hornPiece.ts` (once a visit), Beat.horns.
- **P5 (check, do not rebuild).** One new row: Beat.rocks -> World 4's falling rocks with shadow and grit (`lay.ts:718` `rockRowFaults`: cycle
  fits, a floor under it, never under an overhang). Already there and proven on 4-82: roots (the creep, `rope.ts` ROOT_SPEED), catch floors,
  `Floor.crumble` whole on every set-back (`engine.ts` crumbledWhole), the leaf's card (`skills.ts` newlyLearned('4-1') is by stage id).
- **4-1's painted gorge (the lead's hf41 cut, added mid-job).** `src/game/gorgeArt.ts`, `src/game/pieces/gorgePiece.ts`, rows Beat.face (one take
  tiled, behind the ground), Beat.lips (738x140, mirrored, a width cropped keeping the break; every overhang and ledge break on 4-1 is drawn
  with it, the lead's call), Beat.mist (band + solid white under it, over the platforms), `lay.ts:733` `gorgeFaults`; a climb on a face draws
  its vine alone (`protoArt.ts:2419`, no kit pillar slab). `src/assets/w4-41/`, catalog rows w4-41#* emitted to the inventory.
- **P6** `tools/inspect/firsttimer.ts:2772` `storyHeld`: the bot's stuck clock holds through a story hold. `tools/inspect/panelBots.ts`.
- Toys (DEV only, `threadFixtureStage.ts` `from: '4-1'`): 4-81 `direct/panelHarness.ts`, 4-82 `direct/clawHarness.ts`, 4-83 `direct/hornHarness.ts`.
  Tools: `tools/engine/panelshoot.mjs`, `clawshoot.mjs`, `tools/inspect/toyValidate41.ts`.

## The bar (final head 4730957dc unless named)
BAR_TABLE

## Polish check (I looked at every still)
- pics/ 1-5 upright and sideways: the card is the chapter's own picture, never over Pokey (measured: covers 0 of 10), under the HUD band
  every shot; 5b: Menu tapped mid-hold pauses, the hold's line and time unchanged; 5c: no focus ring after the tap.
- pics-claw/: the vine on the painted rock, no slab (2-vine); Dot on his raised paw up the vine and on the root (2, 5); the lip over the creep
  (5-root-creep); the overhang is the painted lip (4); the mist below every shot; the rock's grit at the tug (3).
- **Rough, named:** (a) Dot's grip: her feet are at his paw and she leans back, but on the ground she reads as perched close beside him rather
  than pulling (1-ground, 3-tug): the lead's call whether to paint grip frames. (b) A cropped lip ends in a straight cut at its far end where it
  floats (4); on 4-1 it should meet the cliff face. (c) The lip picture carries a faint pale line along its top edge (in the art; 4 and 5).
  (d) Dot's perch frame is the cutscene's; no grip pose exists yet.

## Found, not mine
- STORY-REWRITE.md's act card is older than the code (SR-3/12/13); the lead ruled the code's lines.
- The world's arrival chapter (the falls, the feather) plays before 4-1, the climb out of the gorge.
- gorge-face-b's edges do not meet gorge-face's (a checker seamed at every join): parked in the catalog (`inventory.test.ts` count 226 -> 227).

## Learned
- For the level line: a laid overhang the bots can reach reads to them as "the way on" (rescues at its foot); lay it out of reach (4-82: 300 px)
  and draw it with the lip.
- Never edit a tree a page check is serving (vite reloads the page mid-run), and kill a run by its node PID, never a pattern that matches the
  shell running a chain. A stills script that teleports him must also settle the camera and wait out the intro card.
- The touched tool is `tools/team/touched.ts` (direct importers); search `tools/` whole before writing a tool.

## Hours and cost
GO 3:23 PM ET to the bar at END_TIME. get_session: COST.
