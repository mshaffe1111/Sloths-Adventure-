# 7-4's two heads and their bodies (ART-W6, Wed 12-23)
`twoHeadsArt.ts` draws, `../w7-paint/heads.webp` + `heads.json` (357 KB) are its parts, made from the wall's own stone (`../w7-paint/heads.py`). $0. Look: `story-upright.jpg`, `story-sideways.jpg` (the whole of 7-4's end in ENG-STEPFOOT's toy, in World 7's own look), `states.jpg`, `rolling.jpg`.
**Who is who:** 0 the ROUND one, 1 the THREE-CORNERED one. Told apart by shape; the hollow between a body's shoulders has the shape of its own head.

## The heads (headArt.ts, headPiece.ts)
- In place of `drawHead(g, x, y, turn, open, look, press, oh)`: `drawRoller(g, kind, x, y, turn, { open, look, press, oh })`. The same x, y and turn, nothing else in the engine changes.
- **The three-cornered one needs no rolling of its own.** It is a shape of one width: however it is turned it is exactly 128 high, and once round it has gone as far as the ball. TRIED on 0610ea9eb, upright: his feet were 0 px off its top in all 24 readings, through a roll, a fall and a landing, with both.
- New: `sorry` 0..1 after a bump; `glad` 0..1 once it has its body; `tilt` (rad), asleep against its friend.
- It lies best on a flat side: `turn` 0 (it starts there). In its body it lies with a corner down: `SEAT[1]`, 60 degrees. Bring the turn there as it rolls up the arm.

## The bodies: `twoBodiesArt.ts`, in place of the gray one (ENG-STEPFOOT, `t-eng-stepfoot`)
It has the same two calls (`drawTwo`, `drawHomeHead`) with the same arguments; `twoBodies.ts`, the piece and the level stay as they are. **To put it in:**
1. `twoBodiesArt.ts` and `twoHeadsArt.ts` into `src/game/` (in `twoHeadsArt.ts` the two imports of `../w7-greatbird/greatStoneBirdArt.ts` become `./greatStoneBirdArt.ts`: ENG-W6LEAF's file, with `canvasLost`).
2. `heads.webp` + `heads.json` into `src/assets/w7/`, loaded as `stonePaint.ts` loads the faces (**both pictures must be in one `paintParts` table**: its `paintParts(p)` replaces the last one. Let it add to it, as mine does).
3. `warmTwo()` once the picture is in, under the title card. The pictures' rows in the inventory.

What is new since the first bodies: a palm has a thumb, curling fingers and a wrist; a hand can lie on the floor palm up (`lay`), be held up (`palm`), shut round the vine (`fist`), or rest on a knee or on a friend (`knee`).
Arms are round and lap at shoulder, elbow and wrist. The red one's shoulders are round. The belly hangs over the legs as they stand. Glad for 1.4 s as it wakes in its body.
**The vine** is World 7's own painted liana turned green (`../w7-paint/vine.py`): it curls, comes down with its leaves on it, and tapers over the ledge. World 7 has no green climbing vine of its own; `drawVineRun` lays it along any way.

**Tried:** in the toy (`t-eng-stepfoot` 5b528775b), upright and sideways, from the empty bodies to asleep, 0 page errors; `twoBodies.test.ts` 16 of 16 with it. A frame is 63 to 108 `drawImage` calls (about 45 of them the curl of the vine), 0.3 to 0.4 ms on the machine here, which is no phone.
**Not checked:** frame time on a phone, drawcheck, the real 7-4 (it does not exist yet); motion judged from stills.

`at-game-size.jpg` (made by `scene.mjs`): the heads and bodies at the size of the game before the old wall, put together by hand.
