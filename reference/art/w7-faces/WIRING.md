# 7-2's stones and noses: how to put them in (ART-W6, for ENG-W6LEAF)
Two files, code only: `stoneFacesArt.ts` here, and `../w7-greatbird/greatStoneBirdArt.ts`, whose stone, moss and cracks it uses (the bird draws exactly as in b149d6708). In `src/game/` they
lie side by side: change the one import at the top to `./greatStoneBirdArt.ts`.

I ran it so in a copy of the real 7-2 (t-direct-52 d1edccb35, toy 7-52); `in-7-2.jpg` is that, both ways up, no page error. The lines I used:

| Where | Instead of its own drawing |
|---|---|
| `climbStonesArt.ts` drawStone, after `look` | `drawClimbStone(ctx, mark, p.x, p.y, { out: k, open: look.open, shiver: look.shiver, yawn: look.yawn, t: r.t }, him)` |
| `climbStonesArt.ts` drawNextEyes, after `p` | `drawStonePlace(ctx, mark, p.x, p.y, { open: look.open, yawn: look.yawn, start: look.start, near: B.near, chest: B.chest }, him)` |
| `sneezeArt.ts` drawNose | `drawGreatNose(ctx, l.x, l.y, { open, swell, tickle: r.phase === 'puff' && q.wet > 0.45 ? 1 : q.tickle, relief: r.phase === 'puff' && q.wet <= 0.45 ? 1 : 0, small: l.small, wide: (l.w ?? NOSE.w) / NOSE.w, t: r.t }, him)` |
| `sneezeArt.ts` drip | `drawNoseCold(ctx, x + 34 * wide, l.y + 28, long)` |
| `sneezeArt.ts` drawSneeze | `drawSneezeWater(ctx, l.x, l.y, l.rise * look.jet, look.wet, r.t / NOSE.puff)` |
| the two warm functions | `warmStoneFaces()` |

- **mark** 0 round, 1 square, 2 sleepy, 3 the cross one. Each hole in the wall has its stone's own shape. No teeth.
- A stone is drawn 36 to 39 px deep; where he stands (`thin` 26) is yours and unchanged. Its width is fixed at 84: a row with another `w` needs a scale round it.
- **canvasLost:** all parts are made in one place, `bake()` in greatStoneBirdArt.ts. Your check for a lost canvas belongs there; I have not put it in.
- About 5 MB of baked parts by my sum. Calls a frame: a stone 6 to 13, a hole 5 to 8, a nose about 15. NOT measured: frame time, drawcheck. No tests written.
- **relieved** shows for the last 0.3 s of the puff only, and he is out of the picture's middle by then. If it should be seen, let it stand a second longer.
