# 8-1 As the Light Goes: from the toy to a level (ENG-W5T, Thu 12-24, for the lead)
**One sentence a child says:** "The dark comes after you, and at every tree you go up or on." Toy: `4a48d7833`, on Matt's phone; **nothing here is built before he has played it.** All "new" below is paper, not in a hand.
**Law:** the last sun, the star, and she holds each leaf open for him across the dark: not one line of that changes.

## The clock: 2:00 or more for the hand that knows it (the lead)
Today my quick hand takes 1:22 and W8-PITCH-1 took 1:58, start to door. I add 0:48, at the two ends and in one rest: **about 2:10 for a hand that knows it, about 2:46 for an ordinary one;** the find adds some 0:10. No more forks: fourteen trees are enough, and the climb is a third of it already.

| | What | Time | |
|---|---|---|---|
| **1. The way in** | Evening, everything gold, no shadow yet. Dot on his head: "I'll look ahead. You just walk." Up and out of the picture. A bough, two hops, petals, leaves that open as the sun is on them. Then he looks back, once: the sun touches the hill, and its shadow lets go of the hill's foot and comes. He may already run | 0:18 | new |
| **2. Up or on?** | The lesson over ground, then the first four trees | 0:23 | as it is |
| **3. The great trunk** | Its shadow, the vine and the petal beside it; the drop; the second trunk | 0:14 | as it is |
| **4. Dark tops, dark ground** | The tree where up is wrong, then the one where low is | 0:07 | as it is |
| **5. The quiet place** | After the trap tree, before the climb: a hollow in a great trunk, with a window to the west. The shadow waits outside. In the window lies one patch of sun, as wide as he is. **If he stands in it, thumb off, a firefly sits on his nose** and the view goes out over the whole wood, all of it going blue. He may walk straight through | 0:18 | new |
| **6. The climb** | Four legs, two with ladders | 0:26 | as it is |
| **7. The last sun, the star, the leaves** | Law | 0:12 | as it is |
| **8. The way out** | The feather comes down before him. He walks past it to the gate; night, the first fireflies, one closed white flower beside the door: 8-2's | 0:12 | new |

**Why the quiet place is worth its 12 seconds:** it teaches the end. Today nobody has told him that standing still in the light does anything. Here it gives him something, where nothing is at stake, and at the top he does it by himself. If one new thing must go, not this one.

## The find (ruled: right)
**What:** a leaf tied back with a thread of vine, and in the bark beside it three small scratches, a bird's foot. No word, no tip. Who finds it knows somebody has been here before him. The Monarch says it nine levels later.
**Where:** over the fourth tree, above its last high leaf, where no jump reaches. **Only the leaf that folds throws him that high:** stay on it till it shuts, then leap. So the find is for the child who has understood that the thing that costs you is the thing that lifts you. The petals round it are what other finds pay.
**To prove in gray first:** that he can see it from below, and that a miss costs the usual fall and no more.

## Flags, Dot, words
- **Five flags:** the end of the way in, both long boughs before the trunks, the quiet place, halfway up the climb. That is never more than about 2,300 px along. After a fall he is back at his last tree, as now.
- **Dot says one line and is gone.** Nothing when he falls or is hurt: that has to be switched off for this level (SCOUT-W7's `w8-words.md`). No tips. The goal card says "Up or on?".
- **The small bird at the end needs a tail:** the ruling is that hers has one, and mine is a gray blob.
- **The journal's line for 8-1 is about a boa he tiptoed past.** Wrong level now. *(draft)* "The sun went to bed. Somebody left the leaves open for me."

## Paint: what we have
| For | Ours |
|---|---|
| Sky and wood | `w8sunset` mid and near; `w8night`, all four, from the star on. The change of hour at a moment is built (`hourRow.ts` HourOut, made for 7-4) |
| Boughs, trunks, the vine | `w8.webp` kit: bough, perch shelf, trunk, climbing liana. In violet and blue: right for the shaded side; they need the gold on them in the light |
| The hollow | `w8c` tree-hollow is a doorway only; good from outside |
| The gate, the closed flower | `gates/w8`; `w5moon/moonflower` in bud |
| Dot, the firefly, the feather's fall | Dot and the fireflies are in the game; the feather is new |

**Two things in the sunset painting fight the level. I looked:** (1) **its sun stands in front of him, low in the middle; ours goes down behind his back,** and the whole rule hangs on that. (2) **It has stars already, and a shooting one.** Our end is the FIRST star. So `w8sunset`'s far picture cannot be used as it is. **Ruled: the far picture is made new, and Matt sees it first.** Done: 8-1 loads `w8sunset`, not `w8dawn`; and 8-2 `w8night`, as in the journey, because two neighbours may not share a sky.

## New pictures, in the order I would buy them
1. **The great leaf, seen from the side: open, folding, shut.** Three states, one stem, about 1.3 Pokey wide, thick enough to stand on, and a wide one. It is on the screen every second. We have nothing for it: World 8's own leaf on a stalk is a small table, and the falling leaves are too small.
2. **The sunset's far picture again: the hill and the sun at the left edge, no star.** It may stand nearly still behind him, so that there is never a second sun.
3. **The hollow from inside,** with its window.
4. **The small bird as a shadow:** sitting, hopping, flying off. With a tail. And one feather.
5. **The tied leaf and the scratches.**

**Drawn by code, and it should stay so:** the shadow's edge with its gold line, the patch, the star. Everything under it must keep its shape in the dark, or a child cannot see which leaf is shut.

## Work, and what I am not sure of
- **New engine pieces: one, small:** the shadow that waits outside (it stands still till he leaves the hollow). The look back, the view from the window and the firefly on who stands still: I believe we have each in some form, but I have not opened that code.
- **Speed: measured, and cheap** (12-24, toy without its gray, real `w8sunset` behind it, one walk each way). Against 4-3, middle frame: 0.78x upright, 0.62x sideways (bar 1.2). That walk outruns the shadow, so I also measured the sheet alone, standing still, at its six biggest places: about 1 ms (0.4 to 1.2) of a 14 to 22 ms frame, over 62 to 85% of the picture. No cheaper way needed. A software renderer, not a phone; the painted leaves come on top and are measured again.
- **The light he wants to be in: built in the toy's painted mode, 8-82** (`reference/qa-reports/ENG-W5T/w8-1/sunlit-upright.jpg`, `sunlit-sideways.jpg`). Gold goes INTO the backdrop on the sun's side (overlay: it takes the blue out and leaves the darks dark), a bright band runs along the edge, boughs and leaves glow. The world's blue haze, fireflies and hanging strands are off (`ownAir`), the vine is a green creeper. Measured with all of it on: 0.65x of 4-3 upright, 0.55x sideways. The light alone is 3 to 8 ms of a frame here, far more than the shadow; if a phone minds, the gold can be baked into the backdrop, which costs nothing.
- **`w8sunset`'s middle strip has a hard-cut join,** a square block of foliage in the open. It shows in the sideways still. To mend with the far picture.
- **Is it too long before the first danger?** 18 seconds of gold may feel slow on the second play. First thing to cut: the two hops.
- **The leaves in paint may read worse than in gray.** Shut, folding and open must differ in shape, not only in color. One still in gray beside one in paint, on a phone, before the rest is bought.

**Order:** Matt plays → the forks he does not like → the way in, the quiet place and the find in gray → picture 1, and look → the rest.
