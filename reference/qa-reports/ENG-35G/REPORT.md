# ENG-35G: 3-5's hunted ground (draft, being filled in)

**EXACT NEXT STEP:** (filled at the end)

Started 3:14 PM ET (clock read in this session), base c5d66fd1a (t-eng-34), branch t-eng-35g. Budget 2 h.

## What was built (file:line)
- `src/game/hush.ts` (new, pure): the numbers against Pokey (HUSH: lantern 71 px = 0.8 of him, curtain 125 px = 1.4, lantern reach 240,
  its light 170), `lanternPost` (a LurePost for 'lantern'), `stepHush` (the border's 0..1 hush, 1.2 s each way), `leafStep` (a sound
  every 56 px walked on leaves: walk r 300, creep r 140 at or under 120 px/s, standing none), `lastLantern`, `edgeGlow`, `hushFaults`
  (each row's checks).
- `src/game/hushArt.ts` (new): the five painters (lantern, curtain, leaves, border, tangle) that draw the baked HF pieces, once each at
  load, sized against Pokey; nothing code-drawn ships (a DEV build outlines an unpainted piece). Code touches: the edge glow (one sprite
  baked once), the noise ring, the hush's cool tint and vignette (the vignette baked once per view size).
- `src/game/direct/lay.ts:132` Beat rows `lanterns`, `leaves`, `curtains`; `:150` layout row `border`; `:218` a lantern is a checkpoint;
  `:266` and a light in a dark stretch; `:275` and a lure post; curtains are proto.bushes of kind 'curtain' (a stillness Cover, as 3-2's
  fern); hushFaults throws on a bad row.
- `src/game/predators/types.ts:130` `catch?: 'tangle'` (the one field ENG-35H also adds). `src/game/castPlay.types.ts` CastData.tangle
  (a stage's kinds that play the tangle: the toy's ocelot). `src/game/castPlay.ts:146` the override, `:334` catchOf, `:343`
  **tangled(easy): THE HOOK** (every tangle member put back as laid, at rest; the rest calm).
- `src/game/engine.ts`: `:5096` leaf steps into the cast's channel; `:5147` a tangle kind's catch -> `:9562` tangleStart / `:9577`
  stepTangle (0.8 s curl, the warm fade, Normal a heart / Easy none, back at the last lantern, rungPutBack at his x as a fall, one only on
  a last heart); `:1948` the hush; `:5037` the hum unsounded while hushed (and its cues cut on crossing); `:8700` glowworm light down
  with the hush (picture only); `:7751` Dot's place = the last lantern (dotLight placeOf, lifted over his head at it); `:6992` no pennant
  on a lantern; `:9608` the rings; `:9625` / `:9639` drawing; `:10428` the curtain in the front layer.
- `src/game/hushFixtureStage.ts` (new): toy 3-98 (`?fixture=hush`; 3-97 was taken by gen2/rootHarness.ts ROOT_TOY), registered in
  `threadFixtureStage.ts` TOYS. `tools/engine/huntshoot.mjs` (new): its stills.
- `src/game/hush.test.ts` (new): 9 tests.

## How a level lays it (direct/lay.ts rows; the toy hushFixtureStage.ts is a worked example)
- `border: { x, dir? }` on the LAYOUT: past `x` the way `dir` says (+1 default) the hum's cues stop (cut on crossing), the glowworm
  light dims to 0.3, the picture cools (tint 0.16) and a vignette (0.42) comes in over 1.2 s; back over it, warm again. The grey thorns
  are drawn on the floor at `x`. Checked: inside the world, and no lantern within its reach (240) of it.
- `lanterns: [{ x, floor }]` on a BEAT: a checkpoint (claimed like a flag, no pennant drawn), a lure post `fear: 'lantern'`, reach 240
  (a hunter whose def lists `fears: ['lantern']` is turned away inside it while it is after him: predators/lure.ts), a light (r 170) in
  any dark stretch over it, Dot's waiting place (the last one behind him), the tangle's return point, and the edge glow's target when
  off the view. Checked: on a floor.
- `leaves: [{ x0, x1, floor }]` on a BEAT: a strip along a floor; every 56 px walked on it is a noise (walk carries 300 px, a creep at
  or under 120 px/s carries 140, standing none) into the cast's one channel, with a ring. Leave moss floors as they are (quiet).
  Checked: at least one step long, both ends on one floor.
- `curtains: [{ x, floor }]` on a BEAT: hanging moss 150 wide (x is its middle), a ground Cover as 3-2's fern is (in it and still =
  hidden from every watcher), drawn in front of him, swaying when he moves in it. Checked: over a floor its whole width.
- The tangle is a KIND's: `catch: 'tangle'` on its PredatorDef (ENG-35H's hunter), or `tangle: true` on an animals row (a toy's
  ocelot). Its catch: 0.8 s of thorns, a warm fade, back at the last lantern; Normal a heart, Easy none; one put-back for the help
  ladder; every tangle kind reset to its post (CastPlay.tangled).

## The art (the lead's HF cut, reference/art/hf35 on ccr-30301e37-pzupmq 0807d12fe)
`src/assets/w3-35/`: lantern-stone (71 tall, 0.80 Pokey, code halo behind), moss-curtain (a strand 125 tall, 1.40 Pokey; four overlapping
strands hung across the 150 cover, every other mirrored, each its own sway), leaf-strip (27 tall tile, 0.30), hush-border (53 tall band,
0.59), tangle-ring (109 across, 1.22, closes in from 1.3x turning as it curls). Catalog rows `w3-35#*` in CATALOG-MASTER.csv, inventory
re-emitted (`python3 tools/art/catalog_master.py --emit`: w3.json only). Each baked ONCE at load to 2x its drawn size (hushArt.ts
warmHushArt), drawn with plain drawImage.

## The bar (each line's counts copied from its log)
| # | item | result | log |
|---|---|---|---|
| 1 | tests: lantern checkpoint+post, tangle (N heart / E none, last lantern, one put-back, hunter reset), border hush+hum only past x, leaf steps / creep / still / moss, curtain cover, each row's check | `# pass 9 # fail 0` (RED on base: hush.ts absent). Planted: last-heart tangle counted twice -> `one put-back (2)`, `# fail 1` | logs/hush-test-4.txt, logs/plant-double-putback.txt |
| 2 | every test file that imports what changed + stillness, heroNoise, help*, lay, inventory, respawn/checkpoint (165 files) | `# tests 1341 # pass 1341 # fail 0` EXIT 0 | logs/related-tests.txt |
| 2 | tsc | clean (no output) | (run before each commit) |
| 2 | generalitycheck | `91 engine files ... 26 literals, 26 known` PASS | logs/generality.txt |
| 2 | knowncheck | PASS | logs/knowncheck.txt |
| 2 | artcheck (art in) | PASS; art tests `# pass 26` and `# pass 18` | logs/artcheck.txt, logs/art-tests.txt, logs/art-tests-2.txt |
| 3 | the lock vs c5d66fd1a, 16 layouts x 2 settings | `lock: 102/102 stages unchanged` EXIT 0 (base record: `wrote 3264 builds of 102 stages`) | logs/lock.txt |
| 4 | drawcheck ALONE on the toy (3-98, upright + sideways, 4 spots) | `played 2 of 2 asked ... PASS (71 s)` EXIT 0 | logs/drawcheck-toy.txt |
| 4 | drawcheck ALONE, the gate | `played 48 of 48 asked ... PASS (1367 s)` EXIT 0 | logs/drawcheck-gate.txt |
| 2 | after the lock (Dot's lift, the art, the ring's key-out): hush, art, artUse, dotLight*, cast* tests | `# tests 90 # pass 90 # fail 0` EXIT 0 | logs/post-lock-tests.txt |
