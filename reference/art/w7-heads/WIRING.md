# 7-4's two heads and their bodies (ART-W6, Wed 12-23)
`twoHeadsArt.ts` draws, `../w7-paint/heads.webp` + `heads.json` (about 310 KB) are its parts, made from the wall's own stone (`../w7-paint/heads.py`). $0. Look: `at-game-size.jpg`, `states.jpg`, `rolling.jpg`.
**Who is who:** 0 the ROUND one, 1 the THREE-CORNERED one. Told apart by shape; the hollow between a body's shoulders has the shape of its own head.

## The heads (headArt.ts, headPiece.ts)
- In place of `drawHead(g, x, y, turn, open, look, press, oh)`: `drawRoller(g, kind, x, y, turn, { open, look, press, oh })`. The same x, y and turn, nothing else in the engine changes.
- **The three-cornered one needs no rolling of its own.** It is a shape of one width: however it is turned it is exactly 128 high, and once round it has gone as far as the ball. TRIED on 0610ea9eb, upright: his feet were 0 px off its top in all 24 readings, through a roll, a fall and a landing, with both.
- New: `sorry` 0..1 after a bump; `glad` 0..1 once it has its body; `tilt` (rad), asleep against its friend.
- It lies best on a flat side: `turn` 0 (it starts there). In its body it lies with a corner down: `SEAT[1]`, 60 degrees. Bring the turn there as it rolls up the arm.

## The bodies
- `drawKeeper(g, kind, x, y, { up, hands, t }, (hx, hy, turn) => drawRoller(g, kind, hx, hy, turn, state))`; (x, y) the floor under its middle; without the last part it has no head yet.
- `up` 0 sits, 1 stands. The rim of its shoulders is 228 over the floor sitting, 328 standing; the top of its head 326 to 340 and 426 to 440.
- `hands: [left, right]`, each `{ x, y }`: the middle of a palm's flat top, 84 wide, to stand on. `null`: that hand lies on its knee. `keeperHand(...)` gives the way from the knee to a place.
- **How far a palm can go:** 194 px from its shoulder (`keeperAt(...).shoulder(d)`, `.far`; the wrist is 32 under the palm). So over the floor: sitting from about 50, standing up to about 535, and that only straight over the shoulder.
- Call `warmTwoHeads()` as the level loads, after the picture is in (`paintParts`).

**Not checked:** frame time, drawcheck, no tests; the bodies have been seen in put-together stills only, never moving; the head's way up the arm is not drawn or tried.
