# Turnover: ENG-W6HERD (the guardians' base, 3-10 in gray), Tue 12-29

All on `t-eng-w6herd`, on main 0.10.29 (4b212821e).

## What stands
- **3-10, He's a cat, all three rounds in gray, for playing:** `lightCat.ts` (rule), `lightCatArt.ts` (gray picture), `direct/catHarness.ts` (hall, words, hand). `python3 tools/testlink/build.py --toy cat`. What is gray: `reference/qa-reports/310-cat/GRAY-LIST.md`.
- **The guardians' base:** `guardian.ts`, `pieces/guardianPiece.ts`, `guardianPlay.ts`; how to: `reference/methods/guardian.md`.
- **Nearer, sideways:** `FocusBox.near` (`bossCamera.ts` NEAR, commit e70c1795f), for any room.
- **One touch player for every guardian's page:** `tools/testlink/guardplay.mjs` (its header says how).

## Next
1. The lead plays 3-10; what he finds comes first.
2. Not run on this tree: the whole suite, drawcheck, clipcheck, a real phone.
3. The words are the builder's, but "He's a cat. Throw it!". They need a yes.
4. Paint (ART-W6), then the level itself: his scenes before and after stay as built; `storyBosses.ts` `won` for World 3 must say GOOD NIGHT, or the row another word (`guardianFaults`).

## Learned
- A hand that stands still while the guardian is busy hides faults. Real people walk meanwhile: made so, it threw at a wall for ever, with the mushroom at its back.
- Every dead end I had was found by a clumsy hand, none by the one who knows it.
- The art check takes any word in the code for a picture's name: a mood called "proud" counted as River King's picture.

## 12-29, after noon: 3-10 IN PAINT
- The cat: `reference/art/w3-cat/pack.py` (needs opencv, scipy, pillow) carves him from the Prowler's fight frames and the freed jaguar into `src/assets/w3-310/light-cat.webp` + `cat-hall.webp` and writes `src/game/lightCatData.ts`. `lightCatArt.ts` puts him together every frame: body, tail (a stroke), ears, face, eyes (code), collar, paw. $0.
- The rules after DIRECT-62's cold play: every cap catches the light; the great one is a bud till round three; `CAT.aloof` no wait twice; from the third pounce of round one he sits where the throw comes down (`CAT.waitsThere`, `CatHall.knows`); `CAT.tires`; `CAT.teases`; `CAT.onHisWay`.
- Base: `GuardianRow.helpAgain`; a touch that turns him is no tap (`guardianPiece.ts` thumbs).
- If a test hand loses hearts, look at `knows` first: twice on 12-29 it was the adviser turning to and fro on one spot, not the level.
- Sheets for the lead: `reference/qa-reports/310-cat/310-in-paint-upright.jpg`, `-sideways.jpg` (guardplay `stills=1.5 sharp`).
- NOT RUN: whole suite, drawcheck, clipcheck, a real phone, sound.
