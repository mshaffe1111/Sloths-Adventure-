# 8-9: Pokey as the bridge, the night flower, the moss pillow (ART-W6, 12-25, $0, nothing generated)

**He does the splits.** He hangs from the flower by both paws, a foot on each bank. The gray toy gave him two arms up AND two arms across: four arms and two legs. Now the two that lie over the hole are his
legs, so he has what he always has, he still hangs from the flower, and his head, Dot, his lap and his face stay where the code has them.

| file | what |
|---|---|
| `bridge.py` | makes all of it: `python3 reference/art/w8-bridge/bridge.py <out dir>`, from the repo's root. His body: hero-climb2.webp; the pillow: hf678 moss-37; flower and stem painted here |
| `into-woodVoicePiece.patch` | the four places in `woodVoicePiece.ts` that call it, against a48fb597f |
| `in-the-level.webp`, `upright.webp` | the game's own picture with the patch in |

In the game: `src/assets/w8/slate-bridge.webp` (one sheet, 3 dots a px) and `src/game/bridgePaint.ts` (`drawBridge`, `drawNightFlower`, `drawNightStem`, `drawMossPillow`; corners in `BRIDGE`).

- The legs are 95 to 165 px long out of one picture of 132: thigh, knee and foot. The foot never stretches. They sag by a fourteenth of the hole.
- Three faces: awake, half shut (nod over 0.15), shut (over 0.6).
- The flower goes down with him as he sinks, so his paws stay on the petals.
- (The lead, 12-25, 3:43 PM: the splits yes; a fur edge under his legs and thicker knees. Done: `legs-with-fur.webp`.)
- Lines across the knee and dashes of fur made the legs read as a log. There are none now, and the leg has the brown of his body.
