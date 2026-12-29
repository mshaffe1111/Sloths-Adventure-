# 9-9, The Drake's Hoard: turnover (ENG-W6MUD, Tue 12-29)

- **Level**: `src/game/direct/level99.ts`, seven rooms: one, two, **pipe** (new), shaft, **boards** (new), three, door. Toy id 9-89, page `w99` (`python3 tools/testlink/build.py --toy w99`; it names the pictures that are clear pixels in a gray toy as FAIL: they are gray on purpose, the page is built).
- **Rules**: `twoHands.ts` (things, places, doors; new: a thing that begins in its place `in`, a place that `catches` what falls down the shaft, `pipes`, `loose` boards, `hint`), `hoardWays.ts` (every order on paper; new: `rolls`), `hoardTools.ts` (coals: they push him to the edge of the hot floor, never onto it; they take along what lies on their hole).
- **Touch**: one question in the shared touch layer, `tapSlides` (touchGestures.ts slidTap): only where a piece says a tap is worth something does a short touch that slid 0 to 44 px count as that tap. Hooks: engine.ts (1 line), inputEngine.ts (2), TouchController.tsx (1), touchRig.ts (1), stagePiece.types.ts (1). Tests: `hoardTouch.test.ts`.
- **Tests**: twoHands, twoHandsPlay, visit, hoardRooms, hoardTouch. The whole law of no dead ends: `npx tsx tools/inspect/hoardLaw.ts <room> <normal|easy> <late|child> <every n-th>`.
- **Hands**: `tools/testlink/w99hand.mjs`: sure, late, child, sloppy, impatient, greedy (no `slow` at all: it never waits), right, rests, blind. On the page: `SECS=300 LAG=100 node tools/testlink/w9play.mjs w99 <out> whole <normal|easy> <hand> <seed> 0`.
- **Paint**: PAINT.md beside this file.
- **Said in the level** (HoardRow.hints; each once, 8 words at most; hoardRooms.test.ts listens at the engine's onGuide): room one, both hands full and the lid at his feet for 1 s: "Tap to put one down. Nothing gets lost." (never to who has tapped by himself); the loft: "You've only got two hands! Which two?", gone when he holds two; the pipe room after 15 s with the lid still on: "What if you lift the lid?"; on Easy only, after 8 s before the first ledge with the stick in his hand: "Flick up, with the stick!".

## After ENG-W5T's play (t-eng-w5t 316f06e98a, reference/qa-reports/ENG-W5T/9-9-stranger/): the lead's seven rulings of 12-29, all in
1. **The stick is 9-1's**: one flick, he comes down on it and is thrown over the ledge (HANDS2.bounces). The thumb that flicked, left up, keeps him on it (steering does not); lifted, or up on the ledge, he stands. No second hop on it. Not on hot ground.
2. and 3. **Boxes**: out from 60 px on both sides, in from 84, never out of one he does not look at (he looks at one he stands before, `before` 34; what counts is where he was as his thumb came down); 120 px apart at least.
4. **The look** (HoardRow.look): upright, once, as he comes into the loft, to the ledge behind the gate and back (2.4 s; the first 1.5 s no press ends it).
5. **One sock** (HoardsPiece.follows): it is in no room he has not come to; it hops after him from the hook, or in at the picture's edge.
6. **The friend**: from the third sock's room on its eyes are seen; in room four it lies down last in the row and looks back at him; in room five it looks out of a box between the shafts, once (HoardRow.peeps).
7. Easy's word for the stick, above.
What the stick changed around it: every wall and low roof goes up to SKY (y 220), and over every door that falls shut stands a wall: he got over them. Off hot ground nobody hops: he yelps.

## The join (9-9 into World 9's list): in one commit
1. `export const LEVEL_99: DirectLevel = { id: '9-9', layouts: [{ normal, easy }] }` in level99.ts, from the PAINTED layout (level99() is gray: ART-W6 first), and into `src/game/direct/world9.ts`, as LEVEL_98.
2. The words: `python3 reference/design/v2/w9-words/place99.py` (t-w8-pitch-1, 1c970ddaf567b21cccc94dc10c70e754168206f2), run at the root in that same commit. Its two guesses to look at: kind 'sprint', `untimed: true`.
3. Dot's and Flicker's four lines (way.9-9) stay before the first thing lies there (x 330).
4. Shared files of mine that others touch as well: touchGestures.ts, inputEngine.ts, engine.ts (1 line beside `inCover`), TouchController.tsx, touchRig.ts, stagePiece.types.ts.
5. Then the gates that only know listed levels: drawcheck, clipcheck, paintcheck, seedlist; 9-1's own stick in the place of `drawThing('stick')`.

## Known, and left as it is
- Draw count of my own on the gray page (not the gate): at most 281 drawImage in a frame (limit 400), 2 gradients (limit 2), no shadow, no readback, only source-over and lighter.
- A sideways slide of over 30 px is a step, not a tap; up it is a hop. Never nothing.
