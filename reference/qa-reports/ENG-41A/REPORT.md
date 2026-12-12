# ENG-41A: 4-1's pieces (World 4's first level)

Base db2b3351a, branch t-eng-41a, **final code head 66498fe03** (later commits are logs and pictures only). Plan 3:16-3:19 PM ET, GO 3:23 PM,
bar in at the time below. Logs: `logs/` (each log's first line names it). Stills, all at 66498fe03, upright 390x844 and sideways 844x390:
`pics/` (4-81, 10 shots + the pause pair) and `pics-claw/` (4-82, 12 shots); no page or console errors, no two files alike.
Also shipped separately on the lead's word: **t-eng-w4grit** 4f2b1f74e (the w4Grit fix alone, from main; accepted for 3-9's release).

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
  with it, the lead's call; its root end must sit in rock at its height, `lay.ts:736` LIP_ROOT), Beat.mist (band + solid white under it, over
  the platforms), `lay.ts:740` `gorgeFaults`; a climb on a face draws
  its vine alone (`protoArt.ts:2419`, no kit pillar slab). `src/assets/w4-41/`, catalog rows w4-41#* emitted to the inventory.
- **A live engine fault found and fixed** (pre-existing on main): `src/game/w4Grit.ts:53` `gritOf`. Before a rock's first fall its idle is
  cycle -1 and `W4_PEBBLES[(k*5 + cycle) % n]` read frame -1, so drawRockFx threw every frame such a rock was in view; the frame guard
  swallowed it and 4-82's sideways stills froze. Test `w4GritFrames.test.ts` (planted RED). Live scan (`tools/inspect/w4GritScan.ts`): no
  live World 4 stage has such a rock in its opening view (layouts 1-4). The shooters now fail on any console error.
- **P6** `tools/inspect/firsttimer.ts:2772` `storyHeld`: the bot's stuck clock holds through a story hold. `tools/inspect/panelBots.ts`.
- Toys (DEV only, `threadFixtureStage.ts` `from: '4-1'`): 4-81 `direct/panelHarness.ts`, 4-82 `direct/clawHarness.ts`, 4-83 `direct/hornHarness.ts`.
  Tools: `tools/engine/panelshoot.mjs`, `clawshoot.mjs`, `tools/inspect/toyValidate41.ts`.

## The bar (final head 4730957dc unless named)
| Bar item | Result (counts line from the log) | Log |
|---|---|---|
| tsc | `tsc EXIT 0` (66498fe03) | logs/tsc-generality.txt |
| generalitycheck | `103 engine files ... 26 literals, 26 known` PASS | logs/tsc-generality.txt |
| touched tests (tools/team/touched.ts vs db2b3351a) | 245 files: `# tests 1996 # pass 1993 # fail 2`, EXIT 1. The 2 fails (mixer/stumps.test.ts:40 'no log on a stump was laid', mixer/support.test.ts:27 'no seated island-earth stone in gen2 1-1 seeds 1-24') are INHERITED: alone on base db2b3351a, `# tests 5 # pass 3 # fail 2`, the same two (logs/inherited-base.txt). The first run was killed at 26 min by the 30-min background cap: my miss | logs/touched.txt |
| castBots + careful, each toy, seeds 1-12, both settings | `4-81 132/132 PASS`, `4-82 132/132 PASS`, `4-83 132/132 PASS`, EXIT 0 | logs/p6-bots-final.txt |
| validateStage, each toy, both settings | all six `[]`, EXIT 0 | logs/tsc-generality.txt |
| planted faults, one per piece | P1: 6 plants, 5 caught at once; 'a hold in the air' was NOT caught until I added a jump over the ledge's spot to the test, then caught (p1-planted.txt); the intro card 2 RED (p16-planted.txt), P2 RED on base 2 fail (p2-red-base.txt), P3/P4/P5 7/7 (p345-planted.txt), P6 5/22 vs 22/22 (p16-planted.txt), grit (grit-planted.txt), lip root (lip-planted.txt) | logs/ |
| the lock vs db2b3351a | `lockall --layouts 16 --out` on base db2b3351a and on 66498fe03: `lock: wrote 3264 builds of 102 stages` each, EXIT 0; `cmp: the two locks are IDENTICAL: no stage moved` (also at 4730957dc) | logs/lock-head.txt, lock-base.txt, lock-*.json |
| drawcheck on the toys | `PASS (150 s)`, 4-81/4-82/4-83 port and land all ✓ | logs/drawcheck.txt |
| stills upright + sideways | pics 10 + pause pair, card covers him/Dot 0, under the HUD, Menu tap pauses the hold, no focus ring; pics-claw 12; no errors, no duplicates | logs/p1-stills.txt, p35-stills.txt |
| only the toys and W4_ACT move | lock identical (no stage moved); storyNoTwice + story tests 38/38 (p2-green.txt) | |

## Polish check (I looked at every still)
- pics/ 1-5 upright and sideways: the card is the chapter's own picture, never over Pokey (measured: covers 0 of 10), under the HUD band
  every shot; 5b: Menu tapped mid-hold pauses, the hold's line and time unchanged; 5c: no focus ring after the tap.
- pics-claw/: the vine on the painted rock, no slab (2-vine); Dot on his raised paw up the vine and on the root (2, 5); the lip over the creep
  (5-root-creep); the overhang is the painted lip (4); the mist below every shot; the rock's grit at the tug (3).
- Dot on his claw: her feet on his raised claw up the vine (pics/1-hang, pics-claw/2) and on the root (5); on the ground she reads as perched
  close beside him with the lean, accepted by the lead (no grip frames now: reuse first).
- **Rough, named:** the toy's cut-ledge rock ends in a straight vertical cut in the air at its left (pics-claw/5-root-creep sideways): toy layout
  only; the lead puts "end every visible ledge in rock or with a lip" in DIRECT-41's brief. The pale line on the lip was the art's: re-cut by the
  lead (5eb93dd13) and copied in.

## Found, not mine
- STORY-REWRITE.md's act card is older than the code (SR-3/12/13); the lead ruled the code's lines.
- The world's arrival chapter (the falls, the feather) plays before 4-1, the climb out of the gorge.
- gorge-face-b's edges do not meet gorge-face's (a checker seamed at every join): parked in the catalog (`inventory.test.ts` count 226 -> 227).

- 4-1 opens with a panel at the hang while the stage's intro card is up: the hold waits for the card (introCard.ts), so the first line comes
  about 4.5 s in; the level line may want its first panel a step later.

## Learned
- For the level line: a laid overhang the bots can reach reads to them as "the way on" (rescues at its foot); lay it out of reach (4-82: 300 px)
  and draw it with the lip.
- Never edit a tree a page check is serving (vite reloads the page mid-run), and kill a run by its node PID, never a pattern that matches the
  shell running a chain. A stills script that teleports him must also settle the camera and wait out the intro card.
- The touched tool is `tools/team/touched.ts` (direct importers); search `tools/` whole before writing a tool.
- A draw that throws is swallowed by the engine's frame guard: a still that looks frozen is a console error first. Shooters read the console.
- Every time written comes from `TZ=America/New_York date`, never from memory (I sent one typed time 10 minutes off).

## Hours and cost
Plan 3:16-3:19 PM ET; GO 3:23 PM; the bar complete at 6:18 PM ET (budget 2 h, hard stop moved by the lead to 7:10 PM for checks only, after my 30-min background cap killed the first touched run). Over budget: the mid-job art (the gorge, the lips), the lead's looks (the slab, the sideways freeze, the lip root ends) and the w4Grit fault each added a fix and a re-shoot. get_session usage: $44.74 (cost_usd), 290,871 output tokens.
