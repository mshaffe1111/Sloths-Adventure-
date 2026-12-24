# The goal card has its whole reading time (ENG-W5T, 12-23)

**The code:** `goal-card/4-goal-card-clock.patch`, one commit on t-eng-w6a `599a19204f0c0baf7f0a7aecc9971373b15a3dbd`; `git am`. With World 6's base, not in 0.10.21.

**The fault, every level.** The card's clock (3 to 6 s, by its words) started when the card was made. The stage's title covers the screen from then until the first pictures are drawn, up to
8 s. On a fast machine the card lost about a second; on a slow one it was over before the title opened.
**The cure.** The title says when it is shut and when it opens (`introCard.ts`); the card's clock waits for that. A retry has no title: the card starts at once, as before.
**On the page**, 6-7, this machine loaded to the full, a picture every half second: `goal-card/slow-machine-before-after.jpg` (above before, below after).
**What a player notices:** the card stands about a second longer over the start of every level, and Dot's first line, which waits for it, comes that much later. A touch still sends it off.

**6-7 is "The Old Mill"** in the stage plan. The other eight names in World 6's rows are the names of the levels laid now.

**Checks:** `goalCardClock.test.ts`, three new cases, red without the cure; 52 test files that touch these, 583 cases, all pass; tsc clean. Drawcheck and clipcheck not run.
