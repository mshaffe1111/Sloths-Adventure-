# ENG-W6LIGHTS, turnover, Wednesday 12-30, evening

Take the hashes, never this branch's tip. Branch: `t-eng-w6lights`.

## Done
- **1-10, The Knot:** `dc15aec470f412560cb52379a978c1103d56041c`. The lead's YES to it, for the join, and to `308c7bb2f1f382d7d4a23248ea05efe6993cfe71` under it (two plays of their own). The newest commit cures round two as it is given (he jumped 533 px) and the same jump in every play (208 and 224 px). Films: `knot/given-two-sideways.jpg`, `knot/given-two-upright.jpg`, `knot/ordinary-changes-sideways.jpg`.
- **Dot's lines are read, not only sent:** 3 s and more on 1-10's real page. The shared cure of the card is ENG-W5H's `79fbe4e82282adce053b288c5b37f461aa01a5f7`.
- **One hand file for both players:** `d375c48ccd42cea7c05c53fef29180a7e6004c9e` (in the join), and `6cab4ecc239fccde458619edd49870367dee38b7` on it (`idle=`: he walks to the round he is to stand still in; NOT in the join yet, tools only).

## Open, in this order
1. **Clip check on the joined tree** (ENG-W6MUD: first on the list, nothing beside it, about 20 minutes): `node tools/perf/clipcheck.mjs`.
2. **A line of Dot's on 1-10 is short after all** (the lead's play, child, upright, fresh, on `ad3754b181`): "Go round the log! He's only so long!" stood 2.0 s. FIRST, with the next one. In my own plays every line stood 3 s and more.
   **lessonsWait.test.ts is red** on "1-10 normal: the word does nothing", and it is not 1-10's alone: in 1-10, 2-10, 3-10, 4-10, 5-10 and 9-10 the engine's first lessons say nothing in the room, with ENG-W6HERD's line in lay.ts or without; the test stops at the first. ENG-W6HERD saw the lesson of the hop on 3-10's page: find where it comes from. (I had told the lead a first lesson cut Dot's line on 1-10. There is no proof of that.)
   **The golden snake:** `b822584fae0d1169d447f31d1d2cf12c1bb0b81a` (on `8ea1227d21`, two commits): 1-10 fetches the old fight's four pictures no longer. One expectation in stageSheets.test.ts changed. The lead's yes waits till somebody has looked at 1-10's end card and at the album on the page.
3. **guardreal.mjs gets what teaplay and guardplay had** (ENG-W6BASKET): the line "Dot on his face or words" (`piece.guideFaces()` against `.dg-dot.on .dg-spr.main` and `.dg-bub`; as in their `4eb7312a5b`), to begin in round N (`piece.resume(e.pieceHost, [n])`), no touch at all, one flick only after so long, to and fro in round N, and the hand `impatient`. Then teaplay.mjs can go.
4. **The short lines of the others:** 4-10 is cured by ENG-W5G (`bb25e11a6eafc50204276f1b77a95cbb11fa7386`; the lost hand also found a dead loop there); 9-10 is ENG-W5F's, who found two causes and builds; 5-10's is the allowed case (he has caught it by then). guardreal calls such a line BAD: it could learn from the cast that it was done.
5. **A faster film of a given round:** `watch=` with a script that keeps every picture found all of tonight's faults in it. Mine: `knot/film-given.js` (it shortens round two's wait; play with `easy idle=2`).

## Not checked by me
Sound; a real phone; a person. 1-10's newest commit on the joined tree (its own 43 tests and the frame's, 91 in all, were green on `308c7bb2f1`'s tree).

## Learned
- A line that was sent has not been read. Measure how long it stands whole.
- Look at EVERY picture of a change, not at one in ten: the curl in his neck lasted one picture, the jump none.
- Two builders cured one fault at the same hour. Ask first who has it.

## The long list on the join (`8ea1227d217d995872b4ca76834b8c0e63612378`), share 7, files 1 to 122, at 12:11 AM Thursday
121 green, no red, 1 WITHOUT A RESULT. `gen2/worlds/w3TowerDark.test.ts` is green (4 of 4, 27 minutes).
`fallEnds.test.ts` never ended: stopped at 2 hours, the longest a program may run here. In both runs all 29 levels it asks had printed their line within about 2 minutes (5-3 to 9-5), and then nothing more. So it is quiet somewhere after those lines, in one of the later tests of the file (the guardian's shut room, or a planted one). Hanging or only very slow: not known; whether it ended before the join: not known. Next step: each test of the file alone, with its own limit (`--test-name-pattern`), first on the join, then on the tree before it.
Files 123 to 222 are ENG-W6MUD's. Red on that tree without a change of mine: levelHolds, "World 5: the soldier and the firefly" (a World 5 level without its own `w5`, by the look of it 5-10).
