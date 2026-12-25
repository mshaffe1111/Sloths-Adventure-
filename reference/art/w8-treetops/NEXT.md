# 8-6, the painted flight: where it stands (ART-W6, Thu 12-24)

The painted toy only (`?lessons=off#fixture=swoop-painted`), not in the game.

**How it is made**
- `kinds.py <repo> <out>`: the four woods, the trees behind the hills and the trunks in the gaps (it runs `crowns.py`), to `src/assets/w8/crowns.{webp,json}`.
- `../w8-sky/sky.py <repo> ../w8-sky/w8glide-far-before.webp <out>`: the far country, the moon, and the plain strip `w8glide-far.webp`. After it: `node tools/perf/stripink.mjs`.
- Which wood stands where: `woods` in the row (`swoopHarness.ts`), from which crest on.
- `rim.mjs <port>`: how far the leaves stand from the line his feet touch (now 100 % within 6 px).

**Next, in this order**
1. She who turns over is the DOZER (the lead's yes, 12-24): `src/assets/enemies/dozer-poses.webp`. Asleep, rolled up in her wings, the golden puff as the sign before she goes over. Warm in colour (the moon moth is the cold one). Her eyes never open; a round mouth only if it is as good as the rest. First thing: these three in the level at phone size.
   From ENG-SWIM (972c889f2 on t-eng-swim): `Turner.sigh` 0 to 1 (0.95 s when she is left alone; with his thumb down she goes over after 0.12 s, so the sigh may never pass 0.13). So: a little dust from the first moment, the BIG puff when she starts to go over (`what === 'rolls'`), however far the sigh was. 84 px high, wings and all within `TURN.half` to each side: he lands on that outline.
2. The third pose of the squirrel is mine to draw, all of it: a head lifted, one eye open, the leaf slipped half way down. ENG-SWIM only sets when it shows.
3. The lead, 12-24: the crown beside the dead trunk (flight/3-roof-of-boughs.webp) stands like a layer cake, even tiers and straight sides: break its outline.
4. Small: black nicks between the crowns of the long first hill (crest 1); blue specks under the leaves of the last bed.
5. Then a build with main's 0.10.24 joined, through ENG-SWIM.
6. From ENG-W89, when the lead calls for it: the moon moth with paler wings and a light edge; for 8-9 the roots along the ground and the purple leaves in slate gray.
