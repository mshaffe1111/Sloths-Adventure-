# 8-4 Lantern Run: what it needs in paint (DIRECT-68, Fri 12-25, for the lead)
**Nothing has to be bought to paint this level.** I was wrong yesterday: my list had three pictures to buy, and all three are answered by art we own. One piece is not good enough yet (the tree's crown, below).

**Look at these two first:** `reference/qa-reports/DIRECT-84/paint/still-upright.jpg` and `still-sideways.jpg`. Phone size (390 x 844 and 844 x 390, two dots to the point), taken from the running page with our art put in, not pasted together. More of the level: `more-upright.jpg`, `more-sideways.jpg`. The flower's states side by side: `flower-states.png`.

## The list
| What 8-4 needs | What we own | In the still | Buy? |
|---|---|---|---|
| **The flower, open** | `w5moon/moonflower.webp`, the open one, its stem cut off, tinted warm | yes | no |
| **The flower, shut** (taken) | the same sheet's bud, hung head down, its light taken out. Shut and open differ in shape, not only in light | yes | no |
| **The cold one** | the same bud, tinted pale blue | yes | no |
| **The double** | the open one twice, the back one orange and turned | yes | no |
| **Pokey sitting in it** | his standing frame, with the flower's two front petals drawn over his legs. We own no sitting frame of him, and it does not miss one | yes | no |
| **The great flower** of the quiet place | the double, big and lying flat | yes | no |
| **The trunk as wide as a wall** | `kits/w8.webp`, the big trunk with its roots | yes | no |
| **The tree's crown** | `w8/lantern.webp`, the tree. **Its top is cut off flat,** and it does not sit on the big trunk yet | not shown: it looks wrong | **perhaps** |
| The climb | World 8's own climbing trunk (the purple one) | yes | no |
| The boughs | `kits/w8.webp` | yes | no |
| The gate, shut and open | `props/gates/w8.webp`: shut, tied up with green bands. It stands in for the bars | shut one, yes | no |
| Flicker | `characters/flicker-anim.webp` | yes | no |
| The jar | `w8/lantern.webp`, full and dim, small at his hip | yes | no |
| The moth of the last picture | `w8/lantern.webp` | no | no |
| Who sleeps by the gate | gray in the stills. `w3-39/sal-doze.webp` (a salamander, curled up) or World 6's sleeping turtle; to be tried | no | no |
| The small flowers that open before his feet | the open flower, small; to be tried | no | no |
| The sky | a World 8 copy of `w6night`, its moon taken out by a script | yes | no |

**Drawn by code, and it should stay so:** the stalks (they bend with every landing; ink line and a light side, two painted leaves), the glow, the dark, the ring on the beat, the rims of light on the boughs, the scratches.

## What is not right yet
1. **The tree's crown.** The only picture that could need money. First I would try our own: hide its flat top above the picture's edge or behind a second bough of leaves. If that fails: one crown, whole, as wide as the big trunk needs.
2. **Upright, the next flower is cut by the picture's edge** (see the still). The painted head is broader than the gray one. Either the picture shows a finger's width more ahead, or the head is painted a little smaller. The road itself stays as it is.
3. **The great flower is too bright** and hides a little of him. Easy to turn down.
4. **The trunk, sideways and high up, shows a seam** where its wood repeats.
5. **The moon's patch in the sky** is a script's work. A painter's eye should go over it.
6. **World 8's own dressing has to be off here:** it hangs glowing green strands and lets green lights drift past, and they lie about what glows. In the stills it is off by a private switch; the level needs a real one.

## What the paint costs in weight
The flower's sheet, all states: 45 KB as made for the still. The sky's four strips: about 460 KB. Everything else is in the game already. **Speed is not measured with paint in.**

## How the stills were made
`flower.py` cuts and tints; `still.patch` puts the pictures into the piece; `still.mjs` takes the photographs (all beside the stills). None of it is in the game's code: the patch was taken out again.
