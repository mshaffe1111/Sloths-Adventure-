# The hit spark's glow, painted once (12-31, 5:02 PM ET)
**89d4e7a24617995d375ce4b36c3fb37480e33c52**, one commit on 41abfe22f996fc77fbaf585d2ef00b8af358d383, for 0.10.33 (the lead, 4:14 PM).

**The defect:** the draw check on 41abfe22f9 was red on 10-10 sideways, 2.25 gradients a frame against 2, at one spot of 529 in round 3.
**Why:** `engine.ts` drawFxParticle made a round gradient each frame for every hit spark alive. The other glows (orbs, fireflies) went to `glow.ts` long ago; this one was never moved.
**The cure:** `bossFx.ts` sparkGlow stamps the glow from `glow.ts`'s painted copies, made under the title card. Same place, size, light and life. The star itself is not touched, and no world tints the glow.
**So that it stays:** `sparkGlow.test.ts` is red when drawFxParticle makes a gradient.

| Checked | Result |
|---|---|
| draw check, 10-10 upright and sideways, three times | PASS 6 of 6 |
| draw check, 1-10 to 5-10, 7-10 to 9-10, S-1, 4-1, 2-6, both ways, once | PASS 22 of 22 |
| before and after, four sizes x four moments, over three real frames (`both-*.jpg`, looked at) | the same to the eye; at most 4 of 255 where glows overlap, 2 for one alone |
| four sparks in the real 10-10 and 1-1 | 4 round gradients before; 0 after, seen in 10-10 both ways up |
| tests that read the engine, the particles or whole folders (139 files) | 1,311 of 1,311 |
| tsc, chunks, art, known, generality, kept lists, file list | PASS |

Not checked: a real phone; the whole test list; the clip check (no screen changed). 6-10 is still owed in the draw check.
