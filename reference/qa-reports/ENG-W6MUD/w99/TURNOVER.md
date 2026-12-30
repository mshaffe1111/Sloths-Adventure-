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

## Where it stands (Wed 12-30, 2:42 PM ET)
The hash that goes into the one join for 0.10.31: b7a42592a46edabc4077d6514b99be4c0eb2fdf8 (painted, in its place in World 9, on the frozen 0.10.30). LEVEL_99 is in `src/game/direct/level99Paint.ts`; the rooms in `level99.ts`.

### After SCOUT-W7's two plays of the painted level (reference/qa-reports/9-9-COLD/README.md, t-w7-scout), by the lead's word
1. **The last door**: one tap gives the page back, he steps up, a breath, he knocks (Visit.auto). Who does nothing is told: 4 s with the page, 3 s without. The sock stays on his near side.
2. **Only the level's own words** (`ownWords.ts`, StagePiece.ownWords): none of the game's general lines in 9-9, whatever part of the code says them. At a shut gate: what the holes want, then which thing is missing, by name, anew after each thing that goes in.
3. **The rope**: both hands full, only a thumb held up for half a second takes it, never a hop. (By place it could not be told apart: the wall ends 3 px from the rope.)
4. **Holes**: within 60 px, whichever way he looks. From the pipe's end he bends down to the box (HANDS2.stoops).
5. **Hints are help** (host.help), never host.tip: a tip is not said on Normal at all.
6. **Flicker rides on the strap** (`fireflies: {}`): who is not in the picture is not heard (speaker.ts).
7. **The quiet room** has the one named row in the pace test (RESTS, tools/inspect/wayPace.ts): 5.8 s of 6.

### Learned, for the next builder
- **Sent is not heard.** A test at onGuide saw every hint go out; on the page Normal never said one. Ask `engineGuideLine` and `helpAllows` too, and listen once in the real game, on Normal.
- **Test where the thumb ends up**, not where you would stand: everybody who runs right hops from the wall.
- **A clock that a hop starts anew never runs out** for a child, who hops.
- **Run the law of no dead ends after every change of a rule**, however small: it found 14 starts stuck for good after a two-line change to the rope.
- **Play the hands late as well**: the child stood on the pipe for ever in 1 of 40 plays with a quick page, in 4 of 40 with his thumb felt 0.1 s late.
- **A level laid by hand must be on four lists nobody tells you of**: tools/inspect/wayHands.ts, tools/inspect/wayMovers.ts, zones.test.ts (its own kind), levelCheck.ts (a view of its ways).

### Proposed building rules (the lead decides)
- A line a level says is tested as HEARD, on Normal and on Easy, by the setting's own filter, and once in the real game. (It could be a check: every text a piece sends, through helpAllows.)
- At every place where nothing opens, standing still for 15 s brings a true word, and hopping there does not put it off.

## Known, and left as it is
- Draw count of my own on the gray page (not the gate): at most 281 drawImage in a frame (limit 400), 2 gradients (limit 2), no shadow, no readback, only source-over and lighter.
- A sideways slide of over 30 px is a step, not a tap; up it is a hop. Never nothing.
