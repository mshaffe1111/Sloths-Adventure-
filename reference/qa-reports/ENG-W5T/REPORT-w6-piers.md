# A narrow pier in World 6's water is one root (ENG-W5T, 12-23)

**The code:** `w6-piers/1-pier.patch`, one commit on t-eng-w6a `2925f79f7`; `git am`. It also applies as it is on t-direct-61, 62, 63, 64, 65 and t-eng-w6basket.

**The cause.** A pier's two edges each came in by the curve of the painted rock (53 px) and then wandered on their own, so on a pier 100 wide they met and crossed: the
ribbon. The rock fades out about 250 px down: the stump. World 6 has had a cure since 12:15 PM (`8ac8a266c`: the two edges lean together, `pillarHold`), but only in a level
with an hour of its own sky. **So every laid level was already whole; what still broke was a stage of water with no hour, today the toys.**

**What changed, for every narrow bank where the stage lays open water:**
1. The hold hangs on the water the stage lays, not on its sky.
2. World 6's rock is laid by where its paint really ends, measured from the sheet as World 5's was. It stood up to 10 px out past its earth, a faint ledge at its foot.
3. The edge under the rock has a point every 6 px, not 24: no corners.
2 and 3 also show in the laid levels: softer edges, the same shape.

**The laid levels' narrow piers (under 320 px, open on both sides):** 6-1: 18, 6-2: 7, 6-3: 12, 6-4: 16 (the narrowest, 40 px at x 12110), 6-5: 8. 61 in all, every one held
before and after. 6-8 has none: its floors are painted roots. 6-7 and 6-9 are on no branch I can see; the rule covers them.

**Pictures, upright:** `w6-piers/toy-6-87-upright.jpg` (before, after), `w6-piers/laid-levels-upright.jpg` (before over after).

**Worlds 1 to 5 are the same.** No level of the 102 on this base lays open water. The outline, the hold and the lip of 11,941 banks, both settings, layout 1, base against this:
all the same in Worlds 1 to 5 and 7 to 10; only 6-1 to 6-7 and 6-9 differ (`w6-piers/outlines.mts`). That is the drawing's own numbers, not screenshots.

**Checks:** `narrowBank.test.ts` 11 cases (three new or widened, each seen red without its cure); 38 test files that touch the drawing, 254 cases, all pass; tsc and generalitycheck
clean. Drawcheck: PASS, 58 of 58, with the story card on top (4:56 PM).
