# ENG-W7FACE: three face stones and one breath (12-23)

Base 967e46e5 (t-eng-w5join), branch t-eng-w7face. All three stones play to the way out at all six lengths. **Nobody has played it yet**, so
the question (does a child start using the wait?) is still open. CHECKED = I ran it or looked at it. Nothing here is REPORTED by anyone else.

**Play it:** `python3 tools/testlink/build.py --toy faces`, then serve `tools/testlink/dist-toy-faces/` (74 files, 20 MB, 14.9 MB loaded). It is
built only, not put anywhere. Or in dev: `npx vite`, `?fixture=faces` (that one has the game's HUD and no switch).

## Worst first
1. **A breath of 1.0 s leaves nothing to use.** CHECKED, by hands. He is never on the answering stone before it starts to move, not once in 300
   plays, even with a sure hand. The quickest way over stone 2, never stopping to look, is 1.13 s. He still catches the stone as it rises.
2. **1.5 s is tighter than the brief's sum.** CHECKED, by hands. "There in 1.2 s" is true only if he never stops to look. With a look first, on
   Normal at stone 2, 27 of 100 sure, 79 of 100 ordinary and 90 of 100 child's hands arrive after it has started. At 2.0 s it is 0, 0 and 20,
   with 0.3 to 0.5 s to spare; at 2.5 s (Easy), 0.7 to 1.0 s. My advice: play Normal at 2.0 as well as 1.5 before judging the rule.
3. **Upright, the answering stone is only half in view while he stands on the ask.** CHECKED, on the page at 320, 390 and 412 wide: 68 of its
   120 px, so one eye and not the other. At a run the whole face is in view 0.33 s after he asks. This is the risk for "he looks in the wrong
   place" (c). For the whole face in view, the stone's middle has to be about 240 from the face, not 300. I kept your 300 and left the camera alone.
4. **A missed step at stone 3 is dear.** CHECKED, by hands. 12 to 29 of 100 child's hands drop behind the wall (0 of 100 sure or ordinary).
   Jumping home over the wall, all 55 I counted on Normal came down on face B, which asks it before A, so both stones are busy until every eye
   shuts. The longest play was 216 s against the usual 20 to 30. My hand only gets out by waiting for the eyes to shut; a child may not.
5. **The sound has not been heard by anyone.** The low stone note is new and made in code (src/audio/sfx.ts `stoneHears`). I can't hear it. Moving
   and stopping borrow the kit's lift and World 4's rock.
6. **The level bots cannot use a face stone yet.** Only the toy's own hand can. No level can be built on it until they learn it.

## What I flew against the brief's sums
| Brief | Flown |
|---|---|
| stone 2: there in about 1.2 s | 1.13 s at best, 1.17 s in the middle, never stopping; 1.4 s and more with a look first |
| B's stone passes A's top about 0.6 s after he gets there | 0.8 to 1.0 s, the same at all six lengths (hopping up on to B costs the difference) |
| his double jump is 184, the ledge 230 | he does not reach it |
| sideways, B's stone is seen before he steps | yes (stone3-sideways.jpg, fifth and sixth pictures) |

## Choices the brief did not make
The lead accepted the first five on 12-23.
- The answering stone is a pillar out of the ground, so nobody can be under it. `liftOver` stays as a second guard.
- The toy is flat gray over World 7's paint (its backdrop has a great sleeping face), with no hanging vines.
- Ridden back down, a stone asks again only on a fresh tread.
- An answering stone trodden on unasked looks back at its asker for 0.8 s and does not move.
- A plain step behind stone 3's wall is the way back.
- New since: the eyes have pupils that follow him; face B's block is a shelf he can run past, so treading on it is a choice.

## What changed
- `src/game/faceStone.ts` the rule, the one breath (`setBreath`), the row and its faults; `pieces/facePiece.ts` runs it; `faceArt.ts` draws it.
- `src/game/direct/lay.ts` `Beat.faces`: one row, this face and that answer. `DirectLayout.gray` and `pieces/grayPiece.ts`: a gray toy.
- `src/game/engine.ts`: one line, a gray toy skips the world's hanging vines and shade. No other stage is gray.
- `src/game/faceWatch.ts` the play log; `src/toy/FaceToyApp.tsx` the page; `tools/testlink/build.py --toy`; `toyplay.mjs` plays the built page.
- `src/game/direct/faceHarness.ts` the toy (7-80, in no world's list); `tools/difficulty/faceHand.ts` its hand (habits from the frozen hand.ts).

## Proof
| Bar | Result | Where |
|---|---|---|
| To the end, six lengths, three hands | 1,800 plays, 0 not to the end, 0 frames inside a stone | hand.txt |
| The built page, both shapes, six lengths | reached the way out and wrote the play down at all six, no page errors; stone 1 also by touch | toyplay.mjs |
| The rule, on the real engine | faceStone.test.ts: 25 pass, 0 fail | |
| Planted faults | 8 of 8 red, back to 25 pass when removed: the brief's four (late eyes, a second tread restarts the breath, a stone comes down on him, an answer out of view) and four more | |
| The lock | 100 of 100 stages unchanged, 16 layouts, both settings | lock.txt |
| Types, generality, chunk size | tsc clean, generality PASS, chunkcheck PASS; the toy's page is not in the game's build | |
| Test files that touch what I changed | @@REL@@ | |
| Draw limits | @@DRAW@@ | |

- One page run failed: Normal 1.0 sideways, with eight browsers running at once. My script's keys came late and it missed A's stone. Run alone it passed.
- The hand first left 27 of 1,800 unfinished after 150 s. I taught it to wait for shut eyes and gave it 300 s. That is find 4, not a cure for it.
- Stills, all looked at: stone1, stone2, stone3 and page (upright and sideways), looks-at-him-phone-size.jpg.

## Found, not mine
`tools/testlink/build.test.ts` LINK-ROOM ("index.js is code, not pictures") is red on 967e46e5 too: 11 pass, 1 fail.

## The page, for whoever plays
Top left, the small number is the switch: six lengths, sound, and the plays written down with a Copy button. The log is hidden while he plays. The
log says "STOOD THERE FOR HALF THE BREATH" for (b), and "trod on it again", "tapped" and "TURNED BACK" for (a). (c) has to be asked aloud.

## Learned
Fly the way back as well as the way on: the hand found that a miss lands him on the wrong face, which no still would show.
