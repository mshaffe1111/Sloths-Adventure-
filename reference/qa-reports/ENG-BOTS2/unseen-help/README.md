# Help that nobody sees: the count over Worlds 1 to 7

ENG-BOTS2, 12-25, for the lead and DIRECT-65. Counted only, nothing is built. Code: 9cb9895ccb57ebea320607f19efc3b72e9c5fdcc with 2-2's pond
cured (so the pond that started this no longer shows here).

## The answer

**Three of four help lines for somebody who has just failed are never seen, because the same words were already said once in that level.** Waiting
behind a card nobody taps is the small part, and Tips and Help hardly differ.

| | falls, Tips | falls, Help | animals, Tips | animals, Help |
|---|---|---|---|---|
| help lines due | 235 | 235 | 49 | 49 |
| **thrown away: "said before"** | **181 (77%)** | **181 (77%)** | **30** | **32** |
| seen within 1.5 s | 40 | 39 | 11 | 11 |
| later than 1.5 s, or never, for another reason | 14 | 15 | 8 | 6 |
| ... of these more than 1 s behind another card | 6 | 7 | 1 | 2 |
| ... of these behind a level's own warning | 0 | 0 | 1 | 1 |
| ... of these only waiting (he blinks, or the gap between two lines) | 8 | 8 | 7 | 4 |
| seen, but he had already got on | 4 | 3 | 2 | 3 |

## Where: thrown away, of all that were due (Tips)

**After falls, 23 levels:** 2-1 5/7, 2-2 8/11, 2-3 3/4, 2-4 4/7, 2-5 3/4, **2-8 35/38**, 2-9 5/7, 3-4 2/2, **3-8 12/14**, 4-3 1/2, **4-4 16/18**,
**5-1 20/22**, 5-2 7/9, **5-3 10/12**, 5-4 2/5, 5-5 5/7, **5-8 10/11**, 6-1 4/6, 6-2 5/6, 6-3 4/5, 6-5 9/13, 7-4 7/8, 7-5 4/5.

**At animals, 9 levels:** 1-3 6/7, 1-5 2/3, 1-7 1/2, 1-9 6/7, 2-5 2/5, 2-8 1/2, 2-9 3/4, 3-9 2/4, 7-4 7/8 (7-4's are the bot's own failures, the same
in both rounds).

The words lost most after falls: "Run first, then flick up and forward!" 103 times, "That spot again. Slow down and look first." 40 times.

## What it means for the rule

1. **"Help for who has just failed does not count as said before at a new place"** is the sentence that matters: 181 of 235 and 30 of 49.
2. **"Never kept waiting"** is needed too, but mostly against the blinking and the gap between two lines, less against cards.
3. **Which warnings make way** hardly matters outside 2-2: one line in both rounds stood behind a level's own warning (2-5, x 4,240). 16 levels have
   such warnings at all, 23 in all. So the narrow form is enough: the warning gives way to help about the very thing it warned of, and every other
   warning keeps its place.
4. **Seen after he had got on:** 2 to 4 lines a column. Small, but he is then told how to do what he has just done.

## Found on the way: on Help, "Wait for the log, then flick up." where there is no log

On Help this line comes after a second life lost in ANY water. Of 44 times it was due, 39 had no drifting or pushed log within 700 px: 2-2, 2-8, 2-9,
3-8, 4-4 and 6-5. Once help is no longer thrown away, this wrong line would be seen much more often, so it should be put right with the rule or before it.

## How it was counted

The child bot on Normal plays each of the 70 levels once (layout 1). Beside it runs a copy of the page's line queue (the game's own GuideQueue,
DotSay, StruggleWatch and help ladder lines), once on Tips and once on Help, with cards nobody taps.
- **Falls:** in every stretch between two flags, at the first drop with nothing under it, he is pushed down up to three times. The engine does the
  rest. He failed twice or more at 167 places.
- **Animals:** in every stretch, at the first animal near him, he loses a life up to three times at the same spot: 33 places in 8 levels.

**What this is not:**
- Not how often children fail: he is made to fail in every stretch.
- Not the page itself: a copy of its queue. Only 2-2's pond was looked at on the page.
- 32 of the 70 levels gave no help line in either round, and not every level could be made to fail: where a fall lands him on lower ground, nothing is
  counted, and the bot did not finish 1-10, 2-10, 3-10, 4-10, 2-8, 7-4 and 7-9. No layout but the first, and no Easy (there a fall mostly costs no life).

`raw/`: the two rounds, their scripts and the table's.
