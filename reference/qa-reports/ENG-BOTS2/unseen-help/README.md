# Help that nobody sees: the count over Worlds 1 to 7

ENG-BOTS2, 12-25, for the lead and DIRECT-65. The count first, then the rule the lead ruled on it (GO at 4:37 PM). Counted on 9cb9895ccb57ebea320607f19efc3b72e9c5fdcc with 2-2's pond
cured (so the pond that started this no longer shows here).

## The rule, built: `1-help-for-who-has-just-failed.patch`

For the release after 0.10.26. Made on 0949a72e1c3b1ff1dc173b2a881f72affe79604f; it applies on d19f04f2c11a4179a9777834a4b73b4758993401 too (checked, not run there).

**What a line for who has just failed does now** (one mark on the line, `failed`; its senders are the same three as before: the second life lost in one
spot, the help ladder's third put-back at one piece, a piece of a level that finds him lost):
1. It is never "said before" at a new place. At the same place it does not come twice: each sender asks once for each place.
2. It waits for neither the gap between two lines nor his blinking, and any card he has had time to read makes way. That time is time he has played:
   Dot's own clock stands still while he blinks.
3. A warning of the water makes way once he has been in the water ("This river's deep.", "The water's rising!"). Every other warning stays.
4. Once he is past the place it is dropped.
5. Two helpers' lines start 6 s apart at the least.
6. "Wait for the log" only with a log near him; otherwise "Flick up a little before the edge." Off a swinging vine: "Let it swing. Then flick up." Off a
   rope: the level's own rope line (only 4-4 has one), otherwise the general one.

**Then `2-at-a-rope-creep-along.patch`, on top of it** (the lead, 12-26: ropes get "Slide your thumb to creep along."): the general line at ropes is gone; 4-4 keeps its
own rope line, as ruled before. The help ladder has the same words at his third fall, so the same words from the other helper within 20 s of play are not said
twice. failedHelp.test.ts 11 of 11, that rule red when taken out; the 510 tests on Dot's lines and queue green.

**Counted again, the same 70 levels, 235 lines due after falls (Tips / Help):**

| | before | after |
|---|---|---|
| thrown away as "said before" | 181 / 181 | 0 / 0 |
| seen | 53 / 53 | 225 / 225 |
| within 1.5 s | 40 / 39 | 210 / 206 |
| the slowest | 68.4 s / 68.4 s | 4.7 s / 4.7 s |

The 10 not seen: 7 at 7-4, where the same words were already up, and 3 behind a warning that keeps its place (2-8, 6-2, 6-5). Two help lines were never closer
than 6 s. **Who does not fail** sees the same lines as before, line for line, in 67 of 70 levels; in the other three (2-2, 2-8, 7-4) the bot fails by itself.
(This count was run before point 6's vine and rope lines, which change words only.)

**Seen on the page**, by touch input, upright and sideways, at 2-8, 5-1 and 4-4, three places each, three falls at each (`on-the-page.jpg`, `raw/on-the-page.txt`):
he gets help at every place. The page showed two faults the count had not: 2-8's rising water in front of the help, and 4-4's card that counted as unread
for 21 s. Both are in the rule and its test now, and BOTS.md has the lesson as a rule.

**Tests:** failedHelp.test.ts, each rule with its broken twin; all 168 files that read Dot's lines, 1,767 tests, none red; castBots 30 of 30;
tsc, chunkcheck, generalitycheck and knowncheck green. tierBots 9 of 9 (1-1's recorded runs have not moved).

**Not proven:**
- The full suite, drawcheck, clipcheck and paintcheck have not been run with it.
- "Let it swing. Then flick up." and the rope line have not been seen on the page, only in the test. My finger got hold of 4-4's first rope alone, and there the
  level's own line was already up.
- The animals' round was not counted again.
- 8-2's `now` is not in this tree (it lives on t-direct-65). When 8-2 joins, `now` comes out of engine.ts, dotLines.ts and stagePiece.types.ts, and dream.test.ts
  calls without it; `helped(about)` stays. DIRECT-65 has not read this patch yet.
- The words "Let it swing. Then flick up." are the lead's.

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

## What the count meant for the rule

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
