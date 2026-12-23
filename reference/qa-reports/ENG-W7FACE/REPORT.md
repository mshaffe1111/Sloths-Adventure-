# ENG-W7FACE: three face stones and one breath (12-23)

Base 967e46e5 (t-eng-w5join), branch t-eng-w7face. The toy plays to the way out at all six lengths, in both shapes. The lead played the first
version four times and made five rulings, played those once, and put stone 3's speed back; this is the version with all of it in. **No child and not Matt has played it**, so the question (does he
start using the wait?) is still open. CHECKED = I ran it or looked at it.

**Play it:** `python3 tools/testlink/build.py --toy faces`, then serve `tools/testlink/dist-toy-faces/` (74 files, 20 MB, 14.9 MB loaded). Built
only, not put anywhere. In dev: `npx vite`, `?fixture=faces` (that one has the game's HUD and no switch).

## Worst first
1. **Stone 3 still takes the most thumbs.** CHECKED, by hands. On Normal at 2.0 s, 12 of 100 child's hands drop behind the wall (Easy at 2.5: 9), no
   sure or ordinary ones. It was 28 while its stones rose at 160 px a second, so the lead put stone 3 back to 120. He waits till B's stone is
   level and it goes past him. He always gets home and out; the longest such play at 2.0 s was 42 s.
2. **A breath of 1.0 s leaves nothing to use.** CHECKED, by hands: at stone 2 not one of 300 is there before the stone starts to move.
3. **The sound has not been heard by me.** The low stone note is new and made in code (src/audio/sfx.ts `stoneHears`). Moving and stopping borrow
   the kit's lift and World 4's rock.
4. **The level bots cannot use a face stone yet.** Only the toy's own hand can. No level can be built on it until they learn it.

## The lead's five rulings
| Ruling | Now |
|---|---|
| Normal 2.0, Easy 2.5 | the page opens on 2.0, all six kept. He has 0.4 to 0.7 s to spare at stone 2 on Normal, 0.9 to 1.2 s on Easy |
| the answering stone at 240, whole face in view | measured standing on each ask at 320, 390 and 412 wide: all of it, with 8 px or more over. There is room for two small stones, not three; stone 3's B and its two lifts are 100 wide |
| a miss must not ask B before A | B sleeps till A HEARS him and sleeps again once A's stone is up (agreed with the lead: "till A has answered once" would have broken the one trip). Asleep it breathes with a round mouth; woken, its eyes are half open. The hand gets out without waiting for all eyes; it waits only when B's stone stands in its way |
| the rise a third quicker | 120 px a second, now 160. Stone 1's ride was 1.9 s, now 1.4. Stone 2's was 1.9, now 1.75, because it had to go higher (below). Stone 3 is back at 120 by the lead's second word: 2.3 s for 280 px |
| one line at the start | "Step on a face and see what it does." It goes at his first ask |

## Two stones could be skipped (found and closed)
The brief's 230 px holds from the floor only. Off face B's block he cleared the wall without A's stone, and off a small stone he reached stone 2's
ledge: on Easy 190 of 380 and 93 of 260 jumps. The most he flies is 189 px over where he stands, and the lip takes him another 26. So both now
stand 280 up, and the way out 510, out of reach from the wall. Swept on both settings: no jump gets up without its stone. A test holds it.
A level builder should count from the highest thing he can stand on near a stone, not from the floor.

## Flown against the brief's sums
| Brief | Flown |
|---|---|
| B's stone passes A's top about 0.6 s after he gets there | 0.7 to 0.8 s with a sure hand, at every length: always as long as he was in asking B after A (a test holds it) |
| sideways, B's stone is seen before he steps | yes (stone3-sideways.jpg, fifth and sixth pictures) |

## Choices the brief did not make (the lead agreed to the first five)
- The answering stone is a pillar out of the ground, so nobody can be under it. `liftOver` stays as a second guard.
- Flat gray over World 7's paint (its backdrop has a great sleeping face), with no hanging vines.
- Ridden back down, a stone asks again only on a fresh tread.
- An answering stone trodden on unasked looks back at its asker for 0.8 s and does not move.
- A plain step behind stone 3's wall is the way back.
- The eyes have pupils that follow him. Face B's block is a shelf he can run past, so treading on it is a choice.

## What changed
- `src/game/faceStone.ts` the rule, the one breath (`setBreath`), the row and its faults; `pieces/facePiece.ts` runs it; `faceArt.ts` draws it.
- `src/game/direct/lay.ts` `Beat.faces`: one row, this face and that answer (`after`: it sleeps till that one hears). `DirectLayout.gray` and
  `pieces/grayPiece.ts`: a gray toy. `src/game/engine.ts`: one line, a gray toy skips the hanging vines and shade. No other stage is gray.
- `src/game/faceWatch.ts` the play log; `src/toy/FaceToyApp.tsx` the page; `tools/testlink/build.py --toy`; `toyplay.mjs` plays the built page.
- `src/game/direct/faceHarness.ts` the toy (7-80, in no world's list); `tools/difficulty/faceHand.ts` its hand (habits from the frozen hand.ts).

## Proof
| Bar | Result | Where |
|---|---|---|
| To the end, six lengths, three hands | 1,800 plays, 0 not to the end; 1 frame inside a stone, as he walked off one going down | hand.txt |
| The built page, both shapes, six lengths | to the way out and the play written down at all six, no page errors; stone 1 also by touch | toyplay.mjs |
| The rule, on the real engine | faceStone.test.ts: 28 pass, 0 fail | |
| Planted faults | 10 of 10 red on 89f666320, the brief's four among them; and on this one, B's stone at another speed than A's | planted.txt |
| The lock | 100 of 100 stages unchanged on 89f666320, 16 layouts, both settings (after it, only the toy's stone 3 speed changed) | lock.txt |
| 279 test files that touch what I changed | first version: 2,742 pass, 1 fail, and that one is red on the base too (below) | |
| Types, generality, chunk size | tsc and generality clean on this version; chunkcheck PASS on the first | |
| Draw limits (drawcheck) | PASS on 59139d166, run alone: 58 of 58 asked. It plays the live stages; the toy is not among them | drawcheck.txt |

- The page's player failed twice while other work was running (Normal 1.0 and 2.0, sideways): its keys came late. Alone, both passed.
- The hand needed teaching three times (to go back for a missed B, to go straight home to A, to keep trying). It proves the toy can be done, not that
  a child would do it.
- Stills, all looked at: stone1, stone2, stone3 and page (upright and sideways). stone1 and looks-at-him-phone-size.jpg are of the first version.

## Found, not mine
`tools/testlink/build.test.ts` LINK-ROOM ("index.js is code, not pictures") is red on 967e46e5 too: 11 pass, 1 fail.

## The page, for whoever plays
Top left, the small number is the switch: six lengths, sound, and the plays written down with a Copy button. The log is hidden while he plays. It
says "STOOD THERE FOR HALF THE BREATH" for (b), and "trod on it again", "tapped" and "TURNED BACK" for (a). (c) has to be asked aloud.

## Learned
Fly the way back, and the way round, as well as the way on. The hand found that a miss landed him on the wrong face, and a sweep of plain jumps found
that two of the stones were not needed at all. No still would show either.
