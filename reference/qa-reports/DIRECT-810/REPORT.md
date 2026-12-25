# 8-10, the Monarch, in gray (DIRECT-65)

**Not fun yet: the lead has played round one by hand, DIRECT-64 cold; Matt has not.** Written 7:13 PM ET, 12-24.
Build it: `python3 tools/testlink/build.py --toy w810`. The page is round one; rounds two and three are there on `#all` (or `#two`) only.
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
**Not fun yet: only my scripted hands and a finger script have played it.** Written 7:35 PM ET, 12-24. Pictures: `round-two-upright.jpg` (the leap missed, the long road, the stair, awake beside her), `round-two-sideways.jpg`.

**8-2's piece as it stands** (2a7f723b1, not a line of it changed): four flowers over a drop, a stump under each. He hangs, lets go, and crosses on the dream's boughs to the flower she hangs by; there he lets go again, and wakes beside her. Early, she is two flowers off; late, at the next one; at white, two pages. A ring round her for how long she still reads (16 s, Easy 22); then she moves on.
**After the lead's "too easy":**
- Page one is as it was.
- From page two on **a leap of 230 px**: a plain running hop makes 200, so he uses the last of the bough, or hops twice. Under it a **long road**, and a stair up at either end: who misses loses seconds, nothing else.
- **On the last page she hangs behind him**, on the side she did not come from. She is there already as he falls asleep, so "page out = she stays" holds.

16 dice a row: a hand that never makes the leap (one plain hop) lands on the long road twice a round and is there all the same: 42 s, 16 of 16; about 1.4 s a miss for a hand that climbs well. **She never had to move on.** So it asks more now, but it still does not cost the plan's three tries for a child. I did not shorten her 16 s, as told. And who dares on page one never sees the leap: two pages at once, and the last one hangs behind him, over the plain road.

# Round three: be there first
**Not fun yet: the same.** Pictures: `round-three-upright.jpg`, `round-three-sideways.jpg`. `src/game/monarchRound.ts`.

She stops for him no more: she flies her round, always the same, five perches (Easy four), 4.3 s from one to the next (Easy 4.8). Awake he only hears her pass. **Eyes shut he sees the round, and her on it.** So he goes where she is going to be, hangs himself up there, upside down, and shuts his eyes.
- **Dot's four beats count her last seconds, and only when it is HIS perch she is coming to.** So they tell him he chose right. Shut in time: she hangs up beside him. At white: two pages. Open: she takes him (a heart, on Easy none; the first time nothing).
- Awake again, a gold ring stands where he saw her going and runs out as she comes there; out of the picture it is at its edge.
- Twice round without a page, and he sees her light with his eyes open too.
- After the ninth page she yawns, shuts her eyes, and the fireflies come and sit down on her. The built scene would begin there.

One play a row ("next, beat 3": goes for her very next stop, shuts his eyes at the third beat):
```
normal next, beat 3       --- 149 s pages 1 taken 1 hearts 1 dared 0 longest wait 1.5
normal one after, 3       WON 52 s pages 3 taken 0 hearts 0 dared 0 longest wait 4.1
normal two after, 3       WON 56 s pages 3 taken 0 hearts 0 dared 0 longest wait 11.2
normal next, white        --- 149 s pages 2 taken 1 hearts 1 dared 1 longest wait 1.6
normal after, white       WON 31 s pages 3 taken 0 hearts 0 dared 1 longest wait 4.3
normal after, at once     WON 52 s pages 3 taken 0 hearts 0 dared 0 longest wait 4.1
normal never shuts        --- 149 s pages 0 taken 14 hearts 14 dared 0 longest wait 4.3
normal stays at 4         WON 73 s pages 3 taken 0 hearts 0 dared 0 longest wait 20.3
normal stays at 0, white  WON 35 s pages 3 taken 0 hearts 0 dared 1 longest wait 20.4
easy next, beat 3       WON 25 s pages 2 taken 0 hearts 0 dared 0 longest wait 1.9
easy one after, 3       WON 30 s pages 2 taken 0 hearts 0 dared 0 longest wait 5.6
easy two after, 3       WON 39 s pages 2 taken 0 hearts 0 dared 0 longest wait 14.2
easy next, white        WON 12 s pages 2 taken 0 hearts 0 dared 1 longest wait 2
easy after, white       WON 16 s pages 2 taken 0 hearts 0 dared 1 longest wait 5.1
easy after, at once     WON 30 s pages 2 taken 0 hearts 0 dared 0 longest wait 5.6
easy never shuts        --- 150 s pages 0 taken 13 hearts 0 dared 0 longest wait 4.9
easy stays at 4         --- 147 s pages 0 taken 0 hearts 0 dared 0 longest wait 0
easy stays at 0, white  WON 12 s pages 2 taken 0 hearts 0 dared 1 longest wait 4.4
```
- Always grabbing the very next stop fails on Normal: there is no time to get up a bough. The one after is the way; white saves twenty seconds.
- Who hangs at one place all the time and sleeps wins too, slowly: a one-thumb child can. ("stays at 4" on Easy has no fourth stop: the hand's fault, not the round's.)

**One finger on the built page, all three rounds in one go, no heart lost:** sideways, Normal, daring: 30 + 32 + 31 s. Upright, Easy: 23 + 30 + 30 s. Round three upright, Normal, third beat: 52 s (before the last changes to its looks).

## For the lead
1. **Words, for your yes:** two ruled pages are over 12 words. I cut and added nothing: 8-7 "Seven walked over him, and then the bird." 8-9 "The bird slept, and he did not. I had nothing to write."
2. The whole guardian is about a minute and a half for a hand that knows it; the plan says three minutes. A person will take longer; how much, only a person can say.
3. Not in: her wingbeats, "Rest a thumb to sleep", the built opening and the built last scene. Nothing of it heard, nothing measured on a phone.
