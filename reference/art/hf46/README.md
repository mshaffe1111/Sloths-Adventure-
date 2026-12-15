# 4-6's paintings (the lead, 12-15)

For ENG-46A's pieces (t-eng-46a, its plan's art list A-F). Painted on Hugging Face (Qwen-Image + the style LoRA; the dive frames on
the Sovereign LoRA), one h200 sandbox, two specs: `spec-46a.json` (25 takes) and `spec-46b.json` (15 re-takes, `mk46b.py`). Runner
`gen46.py`; cut in the sandbox by `cut46.py` (`final` mode). Contact sheets: `sheet46.jpg` (round 1), `sheet46b.jpg` (round 2).
Files are 2x world (Pokey is 89 world tall). `cut/sizes.json` gives each file's px and world size.

| Piece | File | World size | Pick | How the engine draws it |
|---|---|---|---|---|
| A the wake (her rising column of air) | `cut/wake-tile.webp` + `cut/wake-crown.webp` | 200 x 400 tile, 200 x 150 crown | wake-s11 | tile repeats straight up (seamless top to bottom); the crown sits on the column's top; light on dark (draw with `lighter` or as is over the cascade) |
| B the lane (her told line, the mist parting) | `cut/lane-tile.webp` | 160 x 400 | lane-s23 | repeats along the line (seamless top to bottom); turn it to the line |
| C the tall fall (back layer) | `cut/tallfall.webp` | 600 x 1076 | tallfallb-s51 | one back-layer picture behind the gorge; NOT in play. Two tiny black birds sit on the left cliff: background, left in |
| D the spray screen | none | - | - | NOT painted (every veil take failed: a sloth face, a vignette, edge droplets). Compose it from `falls.webp`'s painted mist1/mist2/plume |
| E her dive, four frames | `cut/dive-tuck.webp`, `cut/dive-plunge.webp`, `cut/dive-pullup.webp`, `cut/dive-flap.webp` | 180 on the long side (about 2x Pokey) | tuckb-s23, plungeb-s11, pullupb-s23, flap-s11 | tuck faces down-LEFT; plunge is head-down (a true stoop); pullup and flap face RIGHT. Flip by her direction, turn along her line, centred on her hit body |
| F the rock lip | in the game already | - | - | `w4-41#ledge-lip` (ENG-46A found it) |

The lead LOOKED at `cut/check46.jpg` (A, B, C on dark) and `cut/dive-check.jpg` (the four frames on a cascade colour beside
Pokey's 89-world box at 2x): clean edges, one bird in all four, plunge reads as a dive. Round 1's dive takes were all the same level
flight and were re-taken with the Sovereign LoRA at 0.75 and a plainer pose prompt; round 1's tall falls had an eagle on the nest
(re-taken: an empty nest).
