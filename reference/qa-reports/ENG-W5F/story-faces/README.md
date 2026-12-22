# ENG-W5F: every face whole in the story pictures

**Root.** A story picture was framed for two things: his feet (`storyFrame.ts` liftForFeet raises the picture till they clear the words) and the one speaking
(`storyDirect.ts`). Nothing looked at the heads. Raised for the feet, a head left by the top; closed on one, the other left by the side; a low guardian stayed behind the
words; and a BEATEN guardian was hoisted into the air to clear them.

**Cure, one place:** `src/game/storyFaces.ts`. It knows where each face is (measured per mood, guardian and painted frame; plates with someone painted in say so,
`plateData.ts` `faces`) and what of the screen is free (`StoryPlayer.tsx` measures the words box, its name tag and the two buttons). The view is moved as
little as holds every face: sideways and up or down, then out; if they still cannot fit, the whole picture stands back a little (at most 1.6). A picture whose
faces were all in is untouched. The words, the paintings and the order are as they were.

**Which scenes were cut, on a real phone** (2 or 3 pixels to a css pixel), held sideways:
- LIVE: World 2, 3 and 4's guardian scenes (Crocus Rex, the Shadow Prowler and the Sky Sovereign with their faces behind the words; all three floating in the air once
  beaten), and World 4's opening (Pokey's face off the top, both gorge pictures). World 3's horn memory (the Prowler).
- Not live: the guardians of 5, 8 and 9 behind the words, those of 5 to 10 floating once beaten, the tea with the Queen, the promise, the gates, the blessing, some of the ending.
- Upright far fewer: World 3's Prowler low, the war room's General and the storm's Pokey over the right edge, the tea.

**The pouch.** Its cut (Pokey's head, Dot at the edge) shows at 1 pixel to a css pixel, a computer's browser, as ENG-W5C's still was taken. On a phone's 2 or 3 the old
zoom cap already kept him in. Both are held now.

**Proof.** `src/game/storyFaces.test.ts`: every picture of every scene x 4 screens (390x844, 844x390, 667x375, 1024x768) x 2 sharpnesses = 6,376, at 7 moments of its camera, with the
tallest words box and the widest chapter sign measured on the page: 0 cut. The direction alone cuts, or puts under a button, 3,665. With the cure off the test is red.
Not judged there: pictures behind a photograph or an ending card, dark shapes, and someone walking in or out (World 1's snake leaving).
Cost: 0.01 ms a frame, 0.2 ms once a picture.

**Pictures.** `all-pictures-new-both-ways.webp` (all 821, sideways then upright, each looked at), `before-after-sideways.webp`, `before-after-upright.webp`,
`pouch-real-page-before-over-after.webp` (the real page at 1 pixel; the dark Chapters button is the draft page's own). The first three are the game's own drawing with plain blocks where
the words box and buttons lie. Tool: `tools/story-delivery/facesheet.mjs`.
