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

## What stands round the heads: `../w7-paint/round.webp` + `round.json` (28 parts, 156 KB, 2 to 1; `round.py`), for ENG-W7HEAD's `headArt.ts`
Look: `round.jpg` (put together by hand by `round.mjs`, which is also a working example of the order). Each part: `[x, y, w, h in the picture, its box x, y, w, h in the game's px]`, drawn at the place named here.
| Part | (0, 0) is | How |
|---|---|---|
| `bedBack0/1`, `bedGlow0/1`, `bedFront0/1` | the middle of its foot, on the floor | back, glow (0..1, it is wanted), the head, front. 0 the round one, honey; 1 the three-cornered one, red; each with its owner's sign. Hollows: a circle of 66, 114 wide at the top; a V, 116 wide |
| `wallFace` | the middle of its foot | the wall's own stone, little light on it. It carries both signs, each on its bed's side |
| `wallEye0..3` | an eye's middle: (-88, -208) and (88, -208) | shut, a third, two thirds, open. No pupil in them |
| `wallPupil` | an eye's middle, 6 lower; to 8 px to a side it looks | with `wallEye2` and `wallEye3` |
| `wallBrow` | (-88 or 88, -261), lifts by 10 | mirrored (scale -1) on the left |
| `wallMouth0/1/2` | (0, -88) | shut 148 wide; a yawn 92 x 76; open 148 x 120 |
| `trap0/1` | the middle of the hole, on the floor's top | its two halves, with both signs: that is what it waits for. Move each 80 to its side, cut at the hole's edges; dark behind them |
| `lampGlow`, `lampDark`, `lampLit` | the flame's middle | glow (108 across, scale it), dark, lit over it with the brightness as its alpha. The hook ends 25 over it |
| `barRod`, `barBlock` | the middle of the block's top | the rod is 250 long: draw only its lower part when it is shorter (from the foot up), the block over it |
| `plug0..3` | a stone's left upper corner | 30 x 60; four of them, take them in turn |
| `post` | the middle of its top | 28 wide, a run of 120 that repeats without a seam; cut the last one |
**Tried:** only in `round.jpg`, with the painted heads at the engine's sizes. **Not checked:** the toy, frame time.
