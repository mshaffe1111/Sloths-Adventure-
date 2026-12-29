# 9-10, the Magma Drake: the first gray toy (ENG-W5F, Tue 12-29)

Round one and doing nothing, on the guardians' frame. Page: `python3 tools/testlink/build.py --toy w910`. Rule `src/game/drakeWall.ts`, picture `src/game/drakeWallArt.ts`, row and cast `src/game/direct/drakeHarness.ts`, tests `src/game/drakeWall.test.ts`. The coal is ENG-W9FIRE's `tapCoal.ts` (6c2bd621b5) with one line more: `ends`, the lava's edge.

**Mine, not in the design** (each can go):
- As the wall drops he hangs where he was for half a second, eyes wide, and then ducks.
- One lull, after the second stone: no coal comes, and he looks whether you are still there. So who only plays along sees the eyes once.
- "In the air" is: hit within 0.46 s of its landing, or out of Pokey's own jump. With every bounce counted as air, everybody took two each time, and the wall dropped only three times.
- The coal at his feet goes out while the eyes look at him, and then the "Hello?" one comes.
- After the lava, a thumb that is still held on takes him no further till it asks anew. He can tap all the while.

**Two hooks in the frame** (`guardian.ts`, `guardianPiece.ts`): a cast with `fists` keeps his punch and sees his blows; `steps` is called each step, for sound and dust.

**Real touches on the built page** (`film.mjs`), upright and sideways: `round-one.webp`.

**Not there:** rounds two and three, the scene before, the end. When the wall is five stones smaller he comes up and stays, and the page says WELCOME.
