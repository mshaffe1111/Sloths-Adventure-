# 3-4's painted pieces, round 1 (the lead, Wed 12-09, cut 12:31 AM ET)
Painted on Hugging Face (Qwen-Image + the style model; specs spec-34a.json, spec-34b.json; HF-SPEND 12-09). Glow pieces were painted on
black and keyed by their own light (tools/art/hf34/glowcut.py: alpha from the brightest channel, the strip's sides faded so no box
shows); draw them with normal alpha. Pokey is 89.1 px tall drawn.

| cut/ | from take | picture px | drawn (world px), the lead's starting size | states |
|---|---|---|---|---|
| thread-lit.webp | thread-s11 (the straightest) | 144 x 1544, tiles top to bottom (its last 120 rows were cross-faded into its first) | about 0.18 scale: 26 wide with its glow, beads ~8 px, 278 px a tile | lit as painted; asleep = a code grade (about 0.25 bright, half the colour); gold = a code tint toward (255,210,110); pale = lit at half alpha |
| thread-knot.webp | a bead of thread-s11 | 144 x 80 | the same scale as the strip: a bigger glowing bead on the knotted thread, every knotGap | as the strip |
| drip-hang.webp | fall-s23 | 436 x 645 | ~44 tall (0.5 Pokey), from the stalactite's tip; the swell is its scale 0.6 to 1.0 | one |
| drip-fall.webp | fall-s37 (slimmer) | 363 x 669 | ~48 tall while it falls | one |
| drip-splash-a/b.webp | burst-s23 / burst-s53 (cut above their stone; they lean right: mirror one at random) | 579 x 549 / 586 x 555 | ~56 wide, its foot where the drop lands, ~0.3 s | one |
| grotto-shaft.webp | grotto-s37 | 928 x 1664 (opaque) | the fall home's tall backdrop: ~1.8 scale (1670 x 3000); walls at both sides, the open dark middle is where he falls, a pool at the foot; a native pass (Real-ESRGAN + s25) is owed before it ships if it reads soft on a phone | one |

Not painted (the lead's decision): the lit cap reuses w3-cap#capS (src/assets/kits/w3caps.webp; dark = a code grade, sunk = drawn
lower and clipped at the water with w2-pad-ripple); the listening ledge is a code floor glow (the dark stretch's pools, lay.ts), on
the beat.
Rejected (takes/ kept): every knotted cord (thick rope, not silk: knot-s11/23/37 in pv-knot.jpg), every hanging drop (faces: pv-drop.jpg),
the first splashes (sloths with crowns: pv-splash.jpg), the first shafts (a pillar in the middle: shaft-rejected.jpg).

Native pass (1:04 PM, 12-09): grotto-shaft-hd.webp, 2142x3840 (ESRGAN x4 then img2img s25 in 2D tiles, tools/art/hf34/gridhdgpu.py), the same picture and framing as grotto-shaft.webp at 2.31x the pixels: it REPLACES it (draw it at the same world size: ~1670x3000, so its scale is ~0.78).
