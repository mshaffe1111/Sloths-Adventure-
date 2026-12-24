# 7-8's tower: his friend's stone, the worn spot, the face in the floor (ART-W6, for DIRECT-56)

**Look first:** `first-storey.jpg` (DIRECT-56's first storey, played), `close.jpg` (near, with the wind, the tile and the shutter from toy 7-96).

**Take it:** `towerStone.ts` to `src/game/`, `../w7-paint/ways.webp` and `ways.json` to `src/assets/w7/`, then `patch -p1 < reference/art/w7-tower/tower.patch` (against t-direct-56 a43f1f8d1). It touches `waysArt.ts`, and in `waysPiece.ts` one word: the face gets the piece's time, for its beard. Till the picture is in, the gray ones are drawn.

- **His friend's stone** carries the flower his friend wears. All of it slides out of the wall, its end first; before that its end shows in the wall.
- **The worn spot** is no face, on purpose: one is knocked on, the other trodden. Rubbed bright, it shines as he stands at it. It sits 11 px further in the wall than the gray one, or it covers his mouth.
- **The face in the floor:** asleep; the eye on his side looks; trodden on, both open with the breath. In the wind it squints into it, puffs its cheeks and its beard of moss streams away: so he sees which way it blows.
- Also in it, so that nothing gray stands beside them: his friend's floor on two vines, the cracked tile, the window's shutter.

Made by `../w7-paint/ways.py`, $0. Checked in a copy: tsc, twoWays.test 21 of 21, 0 page errors upright and sideways. About 40 small stamps a frame, none from the big sheet, about 1 ms over the gray one in this container's browser. The piece itself takes about 10 ms there with or without it (the sky, the dark, the halos: gradients made every frame).
NOT done: a phone, the draw check, catalog rows, the ground, the walls, the door, the sky. Knock rings, slot light, wind strokes and leaves are still the code's own.
