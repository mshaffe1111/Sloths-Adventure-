# 3-5's painted pieces (round 1, the lead, 12-09 3:32-3:48 PM ET; HF-SPEND.md 2026-12-09 "3-5's painted pieces")

Painted on Hugging Face (Qwen-Image + the style model; specs spec-35a/b/c.json here; cut by tools/art/hf35/cut35.py in the sandbox,
then the light sticker rim cleared locally). All keyed RGBA, lossless WebP, in `cut/` (sizes in `cut/sizes.json`). The sheet:
35-art-round1.jpg (each piece on the cave colour). Pokey is about 89 world px tall (pokey_units). Sizes below are WORLD px to aim for;
the files are shipped larger (about 2.5x) for a 2x screen: draw them scaled, bake each state ONCE at load.

| piece | file (px) | world size to aim for | how it is drawn |
|---|---|---|---|
| The Old Thorn's head | thorn-head.webp 312x360 | ~1.5 Pokey tall (~135) | hangs from its rail; the root stub at its top meets the body. TWO EMPTY EYE HOLLOWS at (125,239) and (220,239) in file px, radius ~32x29: the moods are the eye overlays drawn IN the hollows |
| eye, shut | thorn-eye-shut.webp 126x128 | fills a hollow (~24 world px) | ASLEEP: both hollows shut |
| eye, open | thorn-eye-open.webp 134x128 | fills a hollow | WARY: one open (the other shut); HUNTING: both open (plus the code eye-light) |
| the feeling tip | thorn-tip.webp 33x320 | ~1.2 Pokey long at full reach | a thin thorny tendril; draw from the head down only as far as it reaches (clip the bottom), its shadow is code |
| the roof-root body | thorn-body.webp 695x200 | ~1 Pokey tall | laid along the rail; its ends do NOT meet: draw every other tile MIRRORED (flip x) so each join meets itself |
| the dead-thorn border | hush-border.webp 653x140 | ~0.6 Pokey tall, a floor band | tiles left to right (ends cross-faded) |
| the lantern stone | lantern-stone.webp 275x200 | ~0.8 Pokey tall | sits on the floor; the warm halo round it is code |
| the moss curtain | moss-curtain.webp 134x340 | ~1.4 Pokey tall (or taller: hang it from the roof) | FRONT layer; its mossy rock lip at the top is where it hangs from |
| the dry-leaf strip | leaf-strip.webp 570x90 | a floor tile ~0.3 Pokey tall | tiles left to right (ends cross-faded) |
| the tangle ring | tangle-ring.webp 295x300 | ~1.2 Pokey across, round him | the catch overlay (~0.8 s), soft, no grab; its middle keyed clear 12-09 (ENG-35G found it opaque) |

Rejected: round 1's shut eyes (they painted sleeping sloth faces), round 1's curtains (they read as cloth), the heads with a cave-roof
slab (s11, s37, s53: s23 picked, its roof stub cut off). Every piece is new: no other game's art.
