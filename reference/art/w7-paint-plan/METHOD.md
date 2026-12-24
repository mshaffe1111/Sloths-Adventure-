# How World 7 is carved from our own paint (for its three painters)

ART-W6, Thu 12-24. All tools are on `t-art-w6`; Hugging Face is not used, and a run costs nothing.

1. **Look first.** `gray-off.patch` in this folder goes into a scratch copy only; then `window.__paint = true` before the page loads shows a level without its gray. Take stills both ways up, with Pokey beside the piece, and name what is still gray.
2. **Carve, don't draw.** `reference/art/w7-paint/sculpt.py`: a mask, a height, cuts. `carve()` gives planes, the lit side (upper left), the shaded side, grain and the dark line; `groove()` a cut, `dome()` a round, `hang()` moss, `shadow()` what lies under. It works at 4 to 1 and saves at 2 to 1.
3. **One maker a piece**, as `ways.py`, `../w7-court/court.py`, `../w7-hall/sides.py` do it: `@part` gives the name and its box in the game's own numbers, `F.run()` paints it.
4. **Its paint is ours.** `skin()` takes the grain from paint the game ships. One tone a stone: random colour per stone turned my first court pastel.
5. **Moss stays moss** (green, in tufts, on top edges and in joints), stone stays stone, and the line round a thing is dark brown, never black.
6. **Size against Pokey** (about 60 high): a stone is a third to a whole Pokey; what he stands on is flat and lit along its top; what hurts may not look like it.
7. **Pack:** `python3 atlas.py <parts dir> <name>` makes one webp and one json with each part's place.
8. **In the game** as `src/game/courtStone.ts`: `trackAtlas`, each part cut ONCE into a canvas of its own when it loads, never out of the sheet in a frame; every function says false until it is there, so the gray stand-in stays till then. No clip, no gradient, no filter in a frame.
9. **Nothing may move.** Paint changes no floor, wall or time: the level's own tests stay as they were, then the draw check on both ways up.
10. **Show me** a still both ways up, painted, with Pokey in it, before a piece is called done. Then a patch or commit, its picture's catalog row (`reference/art/catalog-rows-w7.csv` shows the form), and the pieces' names in the list below.

## Who paints what (the lead, 12:14 PM ET)

ART-W6: 7-7, the Golem's face, 7-10, 7-9, 7-4. ENG-W6MUD: 7-3 (water first), 7-6. ENG-W6LEAF: 7-8. SCOUT-W6: the hours of all ten, then 7-1, 7-5.

## Pieces more than one level uses: take, don't build again

| Piece | Where it is | Who |
|---|---|---|
| Great stones for a wall, with or without joints (`hall-side-a`, `-b`) | in 7-10; `w7-hall/hallSides.ts` | ART-W6, done. For 7-4's and 7-9's walls and 7-8's inside |
| Old court wall in courses, an arch with an opening, a shaft, a block of any size | in 7-3; `w7-court/courtStone.ts` | ART-W6, done. For 7-1's gates and 7-5's doors |
| Tower ledges, slabs, the flower | in 7-8; `w7-tower/towerStone.ts` | ART-W6, done. For 7-1's tiles |
| Stone eyes and faces that open, shut, look | `w7-paint/faces.py`, `stonePaint.ts` | ART-W6, done. For 7-1's stones and 7-9's doors |
| Sitting and standing stone sleepers | in 7-7; `w7-chairs/sleeperStone.ts` | ART-W6, done |
| The Golem's hand, buried and awake | in 7-2; `w7-hand/golemHandArt.ts` | ART-W6, done. For 7-7's start and 7-9's floors |
| The Golem's face (open, shut, laughing), his body, his room: wall, floor, steps, the round knocking stone, his way up | in 7-10; `w7-golem/golemStone.ts` | ART-W6, done |
| 7-9's house by night: great stones and an inner wall that run on into themselves, windows, floors any length, a broken roof, the door that counts with four eyes, his hands and fingers | in 7-9; `w7-hold/holdStone.ts` | ART-W6, done. For 7-4's walls; the door for any door that counts |
| 7-4's house in the rain: storeys read off a level's own floors and walls, windows open to the backdrop with their light on the floor | in 7-4; `w7-house/houseStone.ts` | ART-W6, done |
| Leafy ways up | in 7-7; `w7-heavy/climbStone.ts` | ART-W6, done |
| Old court wall of any size in one draw; lines of light; cracked tiles | in 7-1; `src/game/courtWall.ts`, `askStone.ts` (t-w6-scout) | SCOUT-W6, done |
| The great voice's word plate | `word` in `w7-asks/hall.py`, `litWordArt.ts` (t-w6-scout) | SCOUT-W6, done. One for all of World 7 |
| Hollow in a floor with its near rim, slope, hanging creeper curtain | in 7-7; `w7-heavy/heavyStone.ts` | ART-W6, done |
| Niche in a wall | not begun | SCOUT-W6 (7-5), out of the court wall's blocks |
| Water in a channel | not begun | ENG-W6MUD (7-3), from the green water we own |
| Dug earth: great blocks, floor, sides | not begun | ENG-W6MUD (7-6) |

**In World 7 a crack gives** (SCOUT-W6, 12-24): no crack marks on plain stone, floors, gates or doors that hold.
**The draw check counts only with the gray switched off.** With the stand-ins on it measures them, not the paint.
**A piece's view (`host.view`) is in the world's own px, its size too: never divide it by the zoom.** I did in 7-9, and it drew a third too much.
