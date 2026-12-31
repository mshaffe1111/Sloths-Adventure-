# ENG-W6LIGHTS, turnover, Wednesday 12-30, evening

Take the hashes, never this branch's tip. Branch: `t-eng-w6lights`.

## Done
- **1-10, The Knot:** `dc15aec470f412560cb52379a978c1103d56041c`. The lead's YES to it, for the join, and to `308c7bb2f1f382d7d4a23248ea05efe6993cfe71` under it (two plays of their own). The newest commit cures round two as it is given (he jumped 533 px) and the same jump in every play (208 and 224 px). Films: `knot/given-two-sideways.jpg`, `knot/given-two-upright.jpg`, `knot/ordinary-changes-sideways.jpg`.
- **Dot's lines are read, not only sent:** 3 s and more on 1-10's real page. The shared cure of the card is ENG-W5H's `79fbe4e82282adce053b288c5b37f461aa01a5f7`.
- **One hand file for both players:** `d375c48ccd42cea7c05c53fef29180a7e6004c9e` (in the join), and `6cab4ecc239fccde458619edd49870367dee38b7` on it (`idle=`: he walks to the round he is to stand still in; NOT in the join yet, tools only).

## Open, in this order
1. **Clip check on the joined tree** (ENG-W6MUD: first on the list, nothing beside it, about 20 minutes): `node tools/perf/clipcheck.mjs`.
2. **1-10 fetches the golden snake's four pictures** (`enemies/goldsnake-*.webp`), which nobody seems to draw there (ENG-W6MUD). Look who asks for them, then record the files again: `node tools/perf/recordfiles.mjs <dist> --only 1-10`.
3. **guardreal.mjs gets what teaplay and guardplay had** (ENG-W6BASKET): the line "Dot on his face or words" (`piece.guideFaces()` against `.dg-dot.on .dg-spr.main` and `.dg-bub`; as in their `4eb7312a5b`), to begin in round N (`piece.resume(e.pieceHost, [n])`), no touch at all, one flick only after so long, to and fro in round N, and the hand `impatient`. Then teaplay.mjs can go.
4. **Lines of Dot's under 2.5 s, and one hard round** (one play each on the join `79fbe4e822`, a fresh phone, Normal, by touch; the builders have them, the lead: tomorrow's list):
   - 4-10: "She is low now! Up her wind!" sent and never on the screen (child, sideways); "Thumb up in the wind, and hold!" 2.2 s (lost, upright). **Round two is hard for a small hand:** child and lost each missed ten times and kept 2 hearts of 5; the ordinary hand missed four times.
   - 9-10: "Hop to the light!" 0.2 s (lost, upright).
   - 5-10: "Catch it! That's her best china!" 1.7 s: ENG-W6BASKET says he has caught it by then, the allowed case (2.9 and 3.2 s for a hand that does not catch it).
5. **A faster film of a given round:** `watch=` with a script that keeps every picture found all of tonight's faults in it. Mine: `knot/film-given.js` (it shortens round two's wait; play with `easy idle=2`).

## Not checked by me
Sound; a real phone; a person. 1-10's newest commit on the joined tree (its own 43 tests and the frame's, 91 in all, were green on `308c7bb2f1`'s tree).

## Learned
- A line that was sent has not been read. Measure how long it stands whole.
- Look at EVERY picture of a change, not at one in ten: the curl in his neck lasted one picture, the jump none.
- Two builders cured one fault at the same hour. Ask first who has it.
