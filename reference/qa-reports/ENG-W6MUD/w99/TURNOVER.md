# 9-9, The Drake's Hoard: turnover (ENG-W6MUD, Tue 12-29)

- **Level**: `src/game/direct/level99.ts`, seven rooms: one, two, **pipe** (new), shaft, **boards** (new), three, door. Toy id 9-89, page `w99` (`python3 tools/testlink/build.py --toy w99`; it names the pictures that are clear pixels in a gray toy as FAIL: they are gray on purpose, the page is built).
- **Rules**: `twoHands.ts` (things, places, doors; new: a thing that begins in its place `in`, a place that `catches` what falls down the shaft, `pipes`, `loose` boards, `hint`), `hoardWays.ts` (every order on paper; new: `rolls`), `hoardTools.ts` (coals: they push him to the edge of the hot floor, never onto it; they take along what lies on their hole).
- **Touch**: one question in the shared touch layer, `tapSlides` (touchGestures.ts slidTap): only where a piece says a tap is worth something does a short touch that slid 0 to 44 px count as that tap. Hooks: engine.ts (1 line), inputEngine.ts (2), TouchController.tsx (1), touchRig.ts (1), stagePiece.types.ts (1). Tests: `hoardTouch.test.ts`.
- **Tests**: twoHands, twoHandsPlay, visit, hoardRooms, hoardTouch. The whole law of no dead ends: `npx tsx tools/inspect/hoardLaw.ts <room> <normal|easy> <late|child> <every n-th>`.
- **Hands**: `tools/testlink/w99hand.mjs`: sure, late, child, sloppy, impatient, greedy (no `slow` at all: it never waits), right, rests, blind. On the page: `SECS=300 LAG=100 node tools/testlink/w9play.mjs w99 <out> whole <normal|easy> <hand> <seed> 0`.
- **Paint**: PAINT.md beside this file.
- **Said in the level** (HoardRow.hints; each once, 8 words at most): room one, both hands full and the lid at his feet for 1 s: "Tap to put one down. Nothing gets lost."; the loft: "You've only got two hands! Which two?", gone when he holds two; the pipe room after 15 s with the lid still on: "What if you lift the lid?". The first is W8-PITCH-1's "Put one down. Nothing here gets lost." with the word TAP in it, said where a tap is first worth something, not after 10 s of standing.

## The join (9-9 into World 9's list): in one commit
1. `export const LEVEL_99: DirectLevel = { id: '9-9', layouts: [{ normal, easy }] }` in level99.ts, from the PAINTED layout (level99() is gray: ART-W6 first), and into `src/game/direct/world9.ts`, as LEVEL_98.
2. The words: `python3 reference/design/v2/w9-words/place99.py` (t-w8-pitch-1, 1c970ddaf567b21cccc94dc10c70e754168206f2), run at the root in that same commit. Its two guesses to look at: kind 'sprint', `untimed: true`.
3. Dot's and Flicker's four lines (way.9-9) stay before the first thing lies there (x 330).
4. Shared files of mine that others touch as well: touchGestures.ts, inputEngine.ts, engine.ts (1 line beside `inCover`), TouchController.tsx, touchRig.ts, stagePiece.types.ts.
5. Then the gates that only know listed levels: drawcheck, clipcheck, paintcheck, seedlist; 9-1's own stick in the place of `drawThing('stick')`.

## Known, and left as it is
- Draw count of my own on the gray page (not the gate): at most 281 drawImage in a frame (limit 400), 2 gradients (limit 2), no shadow, no readback, only source-over and lighter.
- A sideways slide of over 30 px is a step, not a tap; up it is a hop. Never nothing.
