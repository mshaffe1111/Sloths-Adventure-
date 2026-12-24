# 6-7's goal card, and who calls Pokey when Dot is away (ENG-W5T, 12-23)

**The code:** `w6-7-voice/3-goal-and-voice.patch`, one commit on t-eng-w6a `9671b84f9d231c2dc223e4f406d99d0aadba0f09`; `git am`. Pictures: `w6-7-voice/goal-and-voices.jpg`.

1. **The goal card.** A stage's row in `stagePlan.ts` may carry `end`, what he is there to do where nothing is counted. 6-7's is "wake the old mill". Every other card is as it was.
2. **Whose voice.** "This way, Pokey! Try over here." is said by Dot while she is there. Away, it is Flicker's while he is in the picture: by the approved story he is with Pokey from World 6's
   halfway scene to the end of the game. With neither there, Pokey thinks the second half of it, "Try over here." No word is new. The other help lines call nobody and stay as they were.
   **This changes live levels where Dot is away (6-6 on, World 7, the first half of World 10): there Pokey no longer calls himself.**
3. **"Stuck" on the right way.** The watch took only further right or higher for progress, so 6-7, which sets off left, had him called back on the right way (DIRECT-56). New ground now counts
   to the left and below too. True to and fro is called as before. This holds on every level.

**Checks:** `helpVoice.test.ts` 4 cases (the stuck one seen red first); 92 test files that touch these, 915 cases, all pass; tsc and generalitycheck clean. On the newer head named above: tsc and
three of those files again. No drawing is touched: drawcheck not run. On the page: 6-7 as it is on this base (the old level) and the firefly toy 6-79, with a ledge put in by hand for the call to point at.
**Not seen:** 6-7's new level itself.

**Seen by the way, not cured:** on a machine loaded to the full, the goal card's 4.5 s ran out behind the title screen, so it was never seen. A slow phone could do the same. The card's clock
starts when it is made, not when the title opens.
