# ENG-W6BASKET: the basket and the otters (pieces 9, 10); the floor that breaks; the hung board

Branch `t-eng-w6basket`, base 9f774e55aa83a824fd5dfbc79bdf18728ec86ecf, merged with the lead's c820d7ff4c73c1318aaf536b41879977bdeebec2. **Code head: @HEAD@.** CHECKED by me unless it says REPORTED. For the level builder:
`LEVEL-BUILDER.md`. For the painter: `PAINTER.md`. To play: `#fixture=lunch` (6-77), `#fixture=queue` (6-78), `#fixture=planks` (6-84).

## Worst first
@OPEN@
- **No thumb on glass has played it.** The bots and the shared hand say it is fair. Whether it is funny is Matt's to say.
- **Off the ringing raft, a child on Normal misses about 24 in 100** when he stands in its very middle as the look ends. Over the whole queue that comes to a spear in one
  crossing of six. Easy: none.
- **The queue is not the plan's words.** The spear eats the end he boards; the way on is down the line, away from it. The lead accepted it at 10:20 AM.
- **The warning's sound is a stand-in** (a tap). It must read with the sound off, and does, but it deserves a sound of its own.
- **The Otter's card stands well away from him** in both shapes and its tail is hard to see (`otter-card.webp`). That is the shared card's placing: told to ENG-W6LIGHTS, not changed. An otter may speak once their 2d0c89400 and this are joined.
- **The breaking floor's two sounds have not been listened to.** 0 s plays `knock` (also World 1's rolling log, The V's dry landing, 5-2's chairs); 0.4 s plays `gate` (also the secret thorn gate and the puzzle gates). The lead: fine for 6-1, which has neither The V nor a secret gate.
- **Everything but the otters and Dot's face is drawn by code** and waits for paint. The sitter is the weakest picture.
- **6-78's stumps are wide (260 px) on purpose**: at 150 px one kid run in 108 needed a rescue on plain hops. 6-1's own stumps must be judged on 6-1.

## What it is
| Part | What | Where |
|---|---|---|
| The rules, times, checks in words | one clock a row, so "freeze" and "move" cannot meet | `src/game/basketRow.ts` |
| The running piece | in, shuffle, lip, out; looks by turns; caught and put back; the queue; the sitter | `src/game/pieces/basketPiece.ts` |
| The pictures | 17 named stand-ins, one lookup, baked once | `src/game/basketArt.ts`, `src/assets/w6/basket-otters.webp` |
| The toys | 6-77, 6-78 | `src/game/direct/basketHarness.ts` |
| Bots, the control, a trace, the hand | | `tools/inspect/basketSkill.ts`, `basketBots.ts`, `basketTrace.ts`, `tools/difficulty/basketHand.ts` |
| The floor that breaks, the hung board | looks and sound only; the hold and the solid are the engine's | `src/game/plankWalk.ts`, `src/game/pieces/plankPiece.ts`, `src/game/direct/plankHarness.ts`, `src/assets/w6/planks.webp`, `plank-looks.webp` (cut by `tools/art/w6planks/cut.py` from our own painted bridge and story sheet; no Hugging Face) |
| Hook lines, marked with my name | row and checks; his input before he moves; no second Dot | `direct/lay.ts`, `engine.ts`, `stageGenerator.ts`, `pieces/index.ts`, `threadFixtureStage.ts`, `firsttimer.ts`; for the planks `types.ts`, `protoArt.ts`, `terrain.ts` (one condition each) |

`tools/difficulty/hand.ts` is the lead's shared hand, copied whole from 3816c9b6903a12cfb55355d0b4009dafe3737b13, not changed.

## The proof
| Check | Result | Log |
|---|---|---|
@PROOF@

## The shared hand (version 1.1; misses in 100, 300 tries; the habits are guesses)
| Move | Normal: sure, ordinary, child | Easy |
|---|---|---|
| Stop in time | 1, 6, 7 | 0, 5, 5 |
| Out, over the gap, into the next basket | 0, 0, 0 | 0, 0, 0 |
| Off the ringing raft from its middle | 2, 5, 24 | 0, 0, 2 |
| The whole queue, 60 crossings: caught, speared, seconds each | 0.13, 0.00, 27 / 0.23, 0.02, 27 / 0.57, 0.17, 29 | 0.00, 0.00, 23 / 0.07, 0.00, 23 / 0.25, 0.00, 24 |

A jump left out of the script made all 40 of 40 tries at the gap miss, so its zeros are real.

## Found on the way, in my own work, cured
- Caught, his basket stayed where he was caught, so a bot with no skill crept to the door. Cured, with a plant.
- He could be put back on an earlier stretch, 1,250 px behind. Now only on the one he is on.
- A jump pressed a moment before he landed in a basket made him jump with it on. Cured, with a plant.
- Upright, the ringing raft was off the left edge. The view now holds it with him.
- Two planted faults were green at first. One test read its width from the constant I had changed; the other plant changed nothing a player would see.

- **Put back inside a stretch he could not win (DIRECT-65 found it, not I).** After the lid broke, gray set him back inside the stretch, the otters looked again, and he had no basket. Now he always has one on there, no look starts until he has moved, and a broken lid stays broken past the row's start. Root cause: I tested being caught, and never a set-back that was not mine. The new test puts him back every 97 px along every stretch.
- As the floor broke he jumped 14 px up in the picture, out of the sag. Seen in my own stills; cured.

## Learned
- For any piece with a "he must have X here", test a put-back at every place in it, not only the piece's own.
- A limit in a test is written as a number, never read from the constant it checks. That mistake hid a fault twice today.
- Plant the fault the bots found first. "With the skill off nobody passes" caught what my own cases did not.
- Put the danger and the "you may go" on one clock, and there is nothing left to tune between them.

## Hours
10:06 AM to @END@ ET. The session tool shows me no cost.
