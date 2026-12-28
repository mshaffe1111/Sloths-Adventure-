# 8-10, the Monarch, in paint (DIRECT-62, 12-25, 3:50 PM ET)
## Third pass, 5:04 PM ET: DIRECT-64's four cures (their YES: t-direct-64 d9efa860b)
1. **Round three, awake** (`where-she-comes-next.jpg`): the place she comes to next keeps her faint outline to the end, and no firefly stands in front of it.
2. **The line across the pale trunk** in the dream (`direct-64s-four-cures.jpg`): gone. It was mine, not 8-2's: the trunk is drawn half see-through, and its pieces lay half a px over one another.
3. **Her half ring** goes out softly at the trunk.
4. **Closed flowers, awake:** a shade lighter than the trees.

Checked again: drawcheck on 8-70, 8-71, 8-72 PASS (at most 3.5 screens, 20 shrunk of 32); 80 tests of the Monarch and the dream; by touch on the built page all won: Normal upright two and three, sideways two and three; Easy upright one and three, sideways two.
Clipcheck was run on the pass before this one; these four touch no menu.

## Second pass, 4:30 PM ET: the lead's three, and her in the story
**The lead's three**
1. **His sleep:** the edge he stands on is bright as snow, its foot dark, the trunk behind pale (`round-two-upright.jpg`). Only in 8-10; 8-2 looks as it did.
2. **Stems** of the hanging flowers go out of the picture at the top. In 8-2 they still end in the air: the same fault, DIRECT-65's to say.
3. **The words** cover neither her nor her page: they make room under them as she carries him off, and her page flies over them.

**Her in the story** (`story-upright.jpg`, `story-sideways.jpg`, `ending-card-before-and-after.jpg`). The rule, from w8-picks: "only a shadow until 8-10".
| where | when it is seen | was | is |
|---|---|---|---|
| World 8's arrival, her talk before 8-10 | before | the red-eyed bat (the talk: in full light) | a shadow with golden eyes |
| map, the card "Guardian ahead", beside her name | before and after | the red-eyed bat | her shadow before the moon |
| the ten in the opening | before | her old shape | her shape, all dark |
| her talk after 8-10, the fortress wall, the ending's wall | after | the red-eyed bat | herself |
| the satchel's card | once won | the red-eyed bat | herself |
| **the ending card** (night-wing-monarch.webp) | after World 10 | a butterfly | **herself, with her page** |

The ending card shows her face, and not a shadow: it comes after World 10, and its words are "She wrote it down". A test (`src/game/monarchSmall.test.ts`) goes through every scene before 8-10 and fails if her face is in one.

**Still the old red-eyed bat:** the old 8-10 fight in the game today (`enemies/monarch-atlas.webp`). It goes when the new 8-10 goes in.
**Read by no screen, left in:** `w6to10/bosses/monarch-anim.webp` and `.json` (1.4 MB), her three lair pictures (1 MB), `free-monarch` in `guardiansfree.webp`, two frames of her in `story/hd/guard-2.webp`. None of the first five files is loaded by anything. To take the sheet out one word must go from a test that lists it (`artCutin.test.ts`, "bosses"): that is the lead's word to give.

**Gates:** drawcheck on the three painted rounds, both ways up (`8-70,8-71,8-72`): PASS. It failed at first: a hundred big glows shrunk to dots, 204 where 32 are allowed; now 19 at the most. At most 3.5 screens of 7.5. Clipcheck, the whole run: PASS. By touch on the built page, Normal: 6 of 6 rounds won.
**The full suite:** still running when this was written, 1795 passed, 0 failed so far; its end is told to the lead.
**Not run:** paintcheck, a phone, sounds by ear, Easy again after this pass. The new pictures are not in the master catalog.

---
## First pass
**No person has played it in paint.** The play is DIRECT-65's and frozen: no rule, place or time changed. Her look has the lead's yes from the first stills.
Page: `python3 tools/testlink/build.py --toy w810p` (the gray one stays `w810`). $0, no Hugging Face.

## Not right yet, or not sure, worst first
1. **The thinner dark** (0.62, 0.62, 0.48 outside his light; gray 0.9, 0.9, 0.72). Whether a player still sees the fireflies go out where she comes, only a player can say.
2. **Still drawn by code:** the word bubbles, Dot's chatter bubble, the half-rings of how far she hears (soft light now), and the small music notes. We own no painted note.
3. **Her yawn's mouth** is the one thing on her that is new: a small dark round with a tongue, made in the script. None of ours fits a bat upside down.
4. In round two his mountain and giant pictures load though 8-10 shows only his eye and the fur of his lids (it shares 8-2's sheets). The page is 26 MB.
5. (Done in the second pass: her in the story.)

## Whose paint it is
| piece | from |
|---|---|
| her body, face, folded wings | the sleeping bat we owned and never showed (`w3-new#bat-asleep`), dyed slate, plum and silver |
| her spread wing | World 8's fruit bat |
| her gold eyes | the old tree's in 8-2 (ART-W6) |
| her page | the written sheet of our scroll; her own thumbs hold it |
| Dot, her feathers, her wing over her eyes | Dot's own sheets |
| the wood, moss, flowers, both worlds | 8-2's (DIRECT-65, ART-W6) |
| his lids, and his eye in the dream that teaches | the mountain (ART-W6): the dark fur round his own eyes |
| all rings, dots and lamps | 8-2's warm light and star |

How: `tools/art/w8/monarch.py` -> `src/assets/w8/monarch.webp` (133 KB). Drawing: `src/game/pictures/monarchArt.ts`. Switch: `painted` on the row; unset, gray.

## The lead's list
1. Boughs: a trunk behind each long bough, a stump under every step; in round two a tree at each of her three places. Long boughs go on by their own mirror image, so no seam.
2. New poses: wrapped up with her back to him (out of reach), yawning, ears that turn, holding the page tight. She breathes and blinks.
3. Her thumbs hold the page at both sides.
4. The sparks sit round her, never on her face; the lines of her shut eyes are stronger; moss and small flowers on her bough.
5. His lids are his own fur. His sleep: dots of the fireflies' light, no hard ring; he glows softly where he is.
6. The again-button (the toy's) stands in the corner.

## Found by looking
- On the wing her ears sat on the wrong sides and curled in like horns. Mended.
- Hanging, Dot's raised feathers covered him whole. They go out to the side now.
- The ring "she comes here" was lost among the fireflies. Twice as bright now.
- The page opened on a gray moment before its pictures were in. It waits for them now.
- **A false alarm of mine:** the finger script lost round two on the painted page, 4 of 4, and won it on the gray one. Cause: my own copy of the script drew at double sharpness in software and answered late. At the script's own sharpness it wins, and no step of the play reads the paint.

## Checked, on the built page
- By touch, real time: rounds one, two, three, upright and sideways on Normal, upright on Easy: 9 of 9 won, no heart lost, no page error.
- Drawing: at most 3.7 screens a frame (7.5 allowed), at most 1 gradient (2 allowed), full speed.
- Types, generality, known lists, art sizes, the shipping build and its file sizes; 103 tests (the Monarch, the dream, help words, art).

## Not run
The full suite, drawcheck, clipcheck, paintcheck, a phone, sounds by ear. The new sheet is not in the master catalog.

## Files of others I touched
`pieces/monarchPiece.ts` (DIRECT-65: the painted way beside the gray one), `pictures/dreamArt.ts` (DIRECT-65: a solid bough under 40 px thick is drawn as a bough), `monarch.ts` (one field), `vite.testlink.config.ts` (the page).

## Look at
`round-one-`, `round-two-`, `round-three-upright.jpg` / `-sideways.jpg` | `how-one-gets-two.jpg` | `her-flight-in-his-sleep.jpg` | `first-stills-*.jpg` (older).

Learned: play the finger script at its own sharpness; make photographs in a second run.
