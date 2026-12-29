# 9-9, The Drake's Hoard: turnover (ENG-W6MUD, Tue 12-29)

- **Level**: `src/game/direct/level99.ts`, seven rooms: one, two, **pipe** (new), shaft, **boards** (new), three, door. Toy id 9-89, page `w99` (`python3 tools/testlink/build.py --toy w99`; it names the pictures that are clear pixels in a gray toy as FAIL: they are gray on purpose, the page is built).
- **Rules**: `twoHands.ts` (things, places, doors; new: a thing that begins in its place `in`, a place that `catches` what falls down the shaft, `pipes`, `loose` boards, `hint`), `hoardWays.ts` (every order on paper; new: `rolls`), `hoardTools.ts` (coals: they push him to the edge of the hot floor, never onto it; they take along what lies on their hole).
- **Touch**: one question in the shared touch layer, `tapSlides` (touchGestures.ts slidTap): only where a piece says a tap is worth something does a short touch that slid 0 to 44 px count as that tap. Hooks: engine.ts (1 line), inputEngine.ts (2), TouchController.tsx (1), touchRig.ts (1), stagePiece.types.ts (1). Tests: `hoardTouch.test.ts`.
- **Tests**: twoHands, twoHandsPlay, visit, hoardRooms, hoardTouch. The whole law of no dead ends: `npx tsx tools/inspect/hoardLaw.ts <room> <normal|easy> <late|child> <every n-th>`.
- **Hands**: `tools/testlink/w99hand.mjs`: sure, late, child, sloppy, impatient, greedy (no `slow` at all: it never waits), right, rests, blind. On the page: `SECS=300 LAG=100 node tools/testlink/w9play.mjs w99 <out> whole <normal|easy> <hand> <seed> 0`.
- **Paint**: PAINT.md beside this file.
- **Words** (W8-PITCH-1, reference/design/v2/w9-words.md on t-w8-pitch-1): map "Full hands", Dot, journal, card. Not in the level yet: it has no way file and is in no world's list.

## Known, and left as it is
- Who drops the stick off the pipe's end before he has covered the hole sees the coals take it back through the pipe: about 9 s to fetch it again (the page's law says about 6). Every other miss costs 1 to 7 s.
- A sideways slide of over 30 px is a step, not a tap; up it is a hop. Never nothing.
