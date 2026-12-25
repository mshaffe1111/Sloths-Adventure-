# 8-10, the Monarch, in gray (DIRECT-65)

**Not fun yet: the lead has played round one by hand, DIRECT-64 cold; Matt has not.** Written 7:13 PM ET, 12-24.
Build it: `python3 tools/testlink/build.py --toy w810`. The page is round one; round two is there on `#two` only.
Pictures: `round-one-upright.jpg`, `round-one-sideways.jpg`. Base bcaac3325; taken, not rebuilt: DIRECT-59's thumbs on the glass and freshThumb (2a7f723b1), ENG-W6BASKET's tap hook and lids (746a63a41).

# Round one
Three pages (Easy two): she comes from ahead, then from behind, then from above, one bough up. Hearts, a life, back in the middle; what was read stays read. The first time cannot be lost.
- **The nearer she is, the more she reads.** Four beats 0.8 s apart, each a note higher: one, two, three, white. Let go at white, and she reads two pages.
- **Page out = she stays. Wings open = not yet.** She folds her wings only when he sleeps, and only where one breath reaches her.
- **Where she hangs, only shut eyes show.** From page two on, either side of him.

## The lead's four, and DIRECT-64's seven
| | What | Now |
|---|---|---|
| L1 | she looked the same when she was not to be reached | my fault: asleep before she had set out, the dream drew her hanging with her page where she was not. Now she is drawn where she is: far off on the wing, or hung with her wings open, or folded, page out |
| L2 | 800 px away at the right end | the same phantom. A test tries every 60 px of the floor: page out only within 480 px, and always when he let go at the third beat |
| L3 | the feathers' beat | even, 0.8 s, and heard; from the third to her hands 1.5 s now, not 0.5 |
| L4 | the ring hides her | 2 px thin far off, thick as he comes near |
| 1 | "Now. Eyes." | "Now. Shut." |
| 2 | letting go counts at once | from the moment the thumb lifts she may not take him; tested from 45 px |
| 3 | the menu | the world stands still while a finger is on it or it is open; a second finger too |
| 4 | the bird's first line | no lid moves till it has been read (4.4 s) |
| 5 | feathers sideways | drawn up to 1.8 times as large, to the eye as upright |
| 6 | two pages must be seen | two boxes of the bar glow at white, and she carries two sheets |
| 7 | something alive in the dream | she turns her page, every 3.6 s; the thumb ring comes back after 4 s of nothing |
| | the way up for the third page | one of Dot's feathers stands on the last step, lights run up the steps, awake and asleep, and she stays away 2.4 s longer while he is not up |

## For Matt's page (after W8-PITCH-1's and DIRECT-64's plays, both YES)
- **A forgotten second finger** keeps no eyes open (`src/game/restingFinger.ts`): one that has lain still since before the other lifted counts as not there, till it pushes or comes down anew; nor does one at the phone's side edge that only lies there. By real touches: eyes shut and she stays, 12 of 12: left, right and at the edge, down before the thumb or after it, both ways up. A lone thumb that rests keeps them open, as before.
- **How:** a thumb that lifts off the glass, under "Now. Shut."; at every coming till he has once let go in time, then never again.
- She turns her page half a second after the dark opens, every time.
- **The way up for the third page:** the step he takes next is lit from end to end, with Dot's feather on it; out of the picture, a sign at the picture's edge says which way.

## Checked, real engine, 24 dice a row, 120 s at most
```
normal  f1 ordinary  won 24/24    35 s visits 3.0 lost 1.0 hearts 0.0 dared 0.0
normal  f2 child     won 24/24    36 s visits 3.0 lost 0.0 hearts 0.0 dared 0.0
normal  f2 ordinary  won 24/24    35 s visits 3.0 lost 0.0 hearts 0.0 dared 0.0
normal  f3 child     won 24/24    36 s visits 2.9 lost 0.0 hearts 0.0 dared 0.1
normal  f3 ordinary  won 24/24    36 s visits 3.0 lost 0.0 hearts 0.0 dared 0.0
normal  f3 sure      won 24/24    35 s visits 3.0 lost 0.0 hearts 0.0 dared 0.0
normal  dares (1.0)  won 24/24    31 s visits 2.0 lost 0.0 hearts 0.0 dared 1.0
normal  greedy (1.3) won 24/24    32 s visits 2.0 lost 0.0 hearts 0.0 dared 1.0
normal  slow 1.4     won 24/24    44 s visits 3.4 lost 0.9 hearts 0.9 dared 1.0
normal  blinks       won 23/24    75 s visits 8.5 lost 5.5 hearts 0.0 dared 0.0
easy    f1 ordinary  won 24/24    24 s visits 2.0 lost 1.0 hearts 0.0 dared 0.0
easy    f2 child     won 24/24    24 s visits 2.0 lost 0.0 hearts 0.0 dared 0.0
easy    f2 ordinary  won 24/24    23 s visits 2.0 lost 0.0 hearts 0.0 dared 0.0
easy    f3 child     won 24/24    23 s visits 1.9 lost 0.0 hearts 0.0 dared 0.1
easy    f3 ordinary  won 24/24    23 s visits 2.0 lost 0.0 hearts 0.0 dared 0.0
easy    f3 sure      won 24/24    23 s visits 2.0 lost 0.0 hearts 0.0 dared 0.0
easy    dares (1.0)  won 24/24    17 s visits 1.0 lost 0.0 hearts 0.0 dared 1.0
easy    greedy (1.3) won 24/24    18 s visits 1.0 lost 0.0 hearts 0.0 dared 1.0
easy    slow 1.4     won 24/24    24 s visits 1.8 lost 0.3 hearts 0.0 dared 1.0
easy    blinks       won 24/24    29 s visits 3.0 lost 1.0 hearts 0.0 dared 0.0
```
f1, f2, f3: lets go at that feather. "lost": visits without a page.
- Tests: `src/game/monarch.test.ts`, 17. Nobody is ever touched with his eyes shut, nor from the moment his thumb lifts.
- One finger on the built page, all won, the page ends: upright 29.9 s and sideways 30.0 s (daring), upright 35.2 s (first feather), sideways 36.6 s (third), sideways Easy 23.5 s.

## What I am not sure of
1. Letting go too early costs a visit but hardly any time now: she comes on from where she is. Kinder, and a little less of a question; daring is where the choice is.
2. **Nobody has heard her hum or the four beats.** `her-hum-one-meeting.mp3`; hum loudest 0.4 s: far -33 dB, near -26, asleep -23, a plain effect about -18. The toy has no music.
3. The tune sinks as his eyes shut (`conductor.ts` sinkMusic: by his lids, not by the bar, for a bar of that tune is as long as a whole sleep; 78 % of it gone when he sleeps, back at once). The toy has no music, so it has a test and no ear. Her wingbeats are not in. Not measured on a phone.
4. `pieceSounds.test.ts` is red in this tree, not by 8-10: three sounds of 8-2's dreamPiece have no line in its list (nor at 2a7f723b1).

# Round two: the way over is only there for a sleeper
**Not fun yet: only my scripted hands and a finger script have played it.** Written 7:18 PM ET, 12-24. On the page at `#two`: it follows round one by itself, and the chip, top left, goes straight to it. Pictures: `round-two-upright.jpg`, `round-two-sideways.jpg` (from before the glowing boxes).

**8-2's piece as it stands** (2a7f723b1, not a line of it changed): four flowers over a drop, a stump under each. He hangs, lets go, and crosses on the dream's boughs to the flower she hangs by; there he lets go again, and wakes beside her.
**One rule carries over from round one, how near he lets her come:** she takes the flower she has just come by as his eyes go. Let go early, and she is two flowers off; late, and she is at the next one; at white, and she reads two pages. Asleep on his feet, without a flower, there is no way to her: her wings stay open.
In the dream he sees her, a ring round her for how long she will still read (16 s, Easy 22). Out of the picture she is at its edge, on her side. When the ring is empty she moves on to another flower.
8-2's own "Let go." after 6 s on a flower is kept quiet here: he holds on because he dares, and it is Dot who tells.

One play a row ("dreams": his ways over, s):
```
normal first     WON 41 s pages 3 comes 3 taken 0 falls 0 dared 0 dreams 5.8 5.8 5.8
normal second    WON 37 s pages 3 comes 3 taken 0 falls 0 dared 0 dreams 3.5 3.5 3.5
normal third     WON 39 s pages 3 comes 3 taken 0 falls 0 dared 0 dreams 3.5 3.5 3.5
normal dares     WON 32 s pages 3 comes 2 taken 0 falls 0 dared 1 dreams 3.5 3.5
normal third .5  WON 40 s pages 3 comes 3 taken 0 falls 0 dared 0 dreams 3.5 3.5 3.5
normal never     --- 149 s pages 0 comes 14 taken 14 falls 0 dared 0 dreams 
normal lost 3 s  WON 52 s pages 3 comes 3 taken 0 falls 4 dared 0 dreams 6.7 9.6 6.7
easy first     WON 31 s pages 2 comes 2 taken 0 falls 0 dared 0 dreams 6.3 6.3
easy second    WON 28 s pages 2 comes 2 taken 0 falls 0 dared 0 dreams 4 4
easy third     WON 30 s pages 2 comes 2 taken 0 falls 0 dared 0 dreams 4 4
easy dares     WON 20 s pages 2 comes 1 taken 0 falls 0 dared 1 dreams 4
easy third .5  WON 30 s pages 2 comes 2 taken 0 falls 0 dared 0 dreams 4 4
easy never     --- 149 s pages 0 comes 14 taken 14 falls 0 dared 0 dreams 
easy lost 3 s  WON 39 s pages 2 comes 2 taken 0 falls 2 dared 0 dreams 7.2 10.1
```
One finger on the built page, all won, the page ends: upright, daring, 31.9 s; sideways, first feather, 39.6 s; Easy upright 30.0 s; both rounds in one go upright (30 + 32 s).

**For the lead**
1. Page four, "He let the lights go up to bed. He did not see that one stayed.", has 15 words, and the law is 12. The short one from the same row of w8-journey.md is in: "He put the jar down. The lights went up to bed."
2. I doubt it is hard enough: nobody who heads for her loses a try, and the ring never ran out on any hand but a lost one. The dream road is plain on purpose, one bough between two flowers; there is room for more.
3. A bough shorter than a running hop is flown over by a finger. Every one here is 144 px or longer.
