# 8-6, the painted flight: where it stands (ART-W6, Thu 12-24)

The painted toy only (`?lessons=off#fixture=swoop-painted`), not in the game.

**How it is made**
- `kinds.py <repo> <out>`: the four woods, the trees behind the hills and the trunks in the gaps (it runs `crowns.py`), to `src/assets/w8/crowns.{webp,json}`.
- `../w8-sky/sky.py <repo> ../w8-sky/w8glide-far-before.webp <out>`: the far country, the moon, and the plain strip `w8glide-far.webp`. After it: `node tools/perf/stripink.mjs`.
- Which wood stands where: `woods` in the row (`swoopHarness.ts`), from which crest on.
- `rim.mjs <port>`: how far the leaves stand from the line his feet touch (now 100 % within 6 px).

**Next, in this order**
1. DONE 12-25: she who turns over is the Dozer (`../w8-dozer/dozer.py`, `src/game/swoopDozer.ts`).
2. The third pose of the squirrel is mine to draw, all of it: a head lifted, one eye open, the leaf slipped half way down. ENG-SWIM only sets when it shows.
3. DONE 12-25: the layer cake.
4. DONE 12-25: the nicks, the blue specks.
5. Then a build with main's 0.10.24 joined, through ENG-SWIM.
6. From ENG-W89, when the lead calls for it: the moon moth with paler wings and a light edge; for 8-9 the roots along the ground and the purple leaves in slate gray.
