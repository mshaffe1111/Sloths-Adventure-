# "Jump" is said where the way on needs it (ENG-W6HERD, Thu 12-31; for the release after 0.10.32)

**Corrected at 10:13 AM:** the first count (below, kept) took "Flick up to hop up or over." for what every new child hears in 1-1. It is not. On a new phone the COACH speaks there, "Flick up and forward to jump."; the other line is for who comes without him (a save from before).

## What was wrong, and what is so now (all 161 layouts of 1-1, by the engine: thumb right, no hop)

| | before | now |
|---|---|---|
| the coach says "jump" at a place she simply walks up or over, Normal | 5 of 161 (52, 64, 110, 116, 154) | 0 |
| the same, Easy | 6 of 161 (and 118) | 0 |
| the other line, said where one can walk on, by the child and middle hands | 3 to 9 in 40 to 60 plays | 0 or 1 in 161 |
| all levels (one layout each): the line between low rocks, ground below | 148 and 144 places | none known; 564 of 4,942 gaps and steps a running thumb clears by itself (a slit over water, a raft, World 5's low furniture): the hop is right advice there |

One rule for both: `src/game/hopAhead.ts` walks on in thought as the engine does (he goes up 23 px by himself, 26 in the air; a springy cap throws him; a dip he can walk through is none) and tells the first step or gap that needs the hop. The engine is its judge in `hopAhead.test.ts` (97 to 98 of 100 places the same).

**Before the first place?** At the first place she always just stands: in no layout, on neither setting, does it cost a heart or a life. In a third of the layouts it lies 500 px from the start, 1.8 s of running. On the real page, a brand-new phone, both ways up: a child who reads the first line ("Slide your thumb to run") and then runs has "jump" on the screen 0.5 s before to 0.5 s after she stands there, and 1.1 s before where the place is further off (four layouts tried; how the old coach did with this same child was not measured). Who runs from the first moment, under the stage's card, stands there 3 s till the coach may speak: the card is in the way, not he.

`1-1-the-first-place.jpg`: the moment the words are whole. Upright 8, 5, 1, 116, and the same sideways.

# The first count: where "Flick up to hop up or over." is said and he could simply walk on

ENG-W6HERD, Thu 12-31, on ad3754b181 with 90e75b332a. A list; nothing was changed.

**The cause:** `lessons.ts` pickLesson, `want('gap')`: all floors within 120 px of his height, sorted; more than 60 px between the end of one and the start of the next is a gap. It never asks whether a floor runs through below. The lesson is said ONCE on a phone, so only the first place a child comes to counts.

## What a new child really hears (the project's own child and middle hands, whole levels, lessons open)

| level | plays | heard | he could have walked on |
|---|---|---|---|
| 1-1 child, Normal | 60 layouts | 60 | 4 |
| 1-1 child, Easy | 40 layouts | 40 | 9 |
| 1-1 middle, Normal | 40 layouts | 40 | 3 |
| 1-2 to 1-9 child, Normal, as if never heard before | 8 each, 64 | 64 | 2 (1-7, 1-9) |
| 1-2 to 1-8 child, Easy, the same | 4 each, 28 | 28 | 1 (1-5) |

In 1-1 every child hears it, so on a phone that began with 1-1 it is spent there. `1-1-three-places.jpg` shows three of the 1-1 places: he stands among low rocks one hops on, and the ground runs on below. Not needed, but not wrong either. (The three in 1-5, 1-7 and 1-9 are less sure: the edge it spoke of already lay behind him. 1-9 on Easy was not in yet as this was written.)

## Every place where it would be picked (one layout a level, Normal / Easy)

Standing every 40 px on every floor; then, thumb right and no hop, does he get past it? "walks on": yes, the line is not needed. "hop": a block or a step stops him, the line is true. Places with a real gap, a drop or water are not counted here. "first": the first place of the level is such a one.

| level | walks on N / E | hop N / E | the first few, Normal (x he stands at: gap from-to) |
|---|---|---|---|
| 1-1 | 8 / 10 | 33 / 22 | 13514: 13822-13925, 15190: 15457-15596, 16196: 16342-16408, 29578: 29885-30092 |
| 1-2 | 0 / 1 | 20 / 16 | 7413: 7747-7832 |
| 1-3 | 1 / 1 | 5 / 3 | 27071: 27411-27544 |
| 1-4 | 4 / 2 | 0 / 0 | 429: 765-915, 475: 581-1021, 168: 474-634, 375: 701-1021 |
| 1-5 | 4 / 4 | 10 / 6 | 7568: 7847-7960, 13811: 14141-14273, 18822: 19152-19284, 28203: 28533-28665 |
| 1-6 | 5 / 1 | 11 / 2 | 29102: 29112-29250, 46187: 46197-46340, 9973: 10252-10365, 24157: 24183-24539 |
| 1-8 | 1 / 0 | 3 / 0 | 14055: 14081-14417 |
| 2-9 | 1 / 1 | 7 / 4 | 24578: 24917-25004 |
| 3-1 | 2 / 2 | 0 / 2 | 198: 536-693, 807: 900-1007 |
| 3-4 | 1 / 1 | 1 / 1 | 5274: 5600-5670 |
| 3-6 | 1 / 1 | 1 / 1 | 25314: 25640-25900 |
| 4-3 | 1 / 1 | 0 / 0 | 10654: 10980-12410 |
| 5-1 | 2 / 2 | 8 / 6 | 14339: 14410-14480, 20074: 20165-20235 |
| 5-2 | 4 / 4 | 16 / 25 | 12019: 12264-12386, 12299: 12464-12595, 13314: 13569-13790, 21361: 21601-21673 |
| 5-3 | 5 / 2 | 5 / 4 | 24923: 25121-25201, 6168: 6226-6460, 6820: 7154-7226, 7240: 7544-7628 |
| 5-4 | 0 / 1 | 0 / 1 | 15875: 15971-16481 |
| 5-6 | 2 / 2 | 11 / 12 | 5849: 6155-6285, 25566: 25872-26012 |
| 5-7 | 3 / 4 | 0 / 0 | 762: 1010-1138, 844: 890-1015, 1339: 1675-1775 |
| 5-8 | 2 / 4 | 0 / 0 | 3714: 3888-4742, 3806: 3888-3982 |
| 5-9 | 1 / 1 | 2 / 3 | 8004: 8316-8426 |
| 6-1 | 1 / 1 | 2 / 2 | 22818: 23044-23190 |
| 6-4 | 1 / 1 | 6 / 6 | 4419: 4728-4815 |
| 6-6 (first) | 1 / 1 | 1 / 1 | 774: 1040-1130 |
| 6-7 | 1 / 1 | 8 / 8 | 1754: 1802-1868 |
| 7-1 | 9 / 9 | 14 / 14 | 9554: 9884-9970, 10744: 10910-11120, 12214: 12530-12700, 12854: 13110-13420 |
| 7-2 | 2 / 2 | 8 / 6 | 6599: 6749-6915, 1014: 1220-1394 |
| 7-4 | 1 / 1 | 0 / 0 | 6572: 6628-6822 |
| 7-5 | 2 / 2 | 10 / 10 | 6874: 7190-8020, 9859: 9935-10015 |
| 7-6 | 2 / 2 | 2 / 2 | 7074: 7198-7280, 3910: 4000-4180 |
| 7-7 | 1 / 1 | 5 / 5 | 6208: 6246-6340 |
| 7-8 | 1 / 1 | 2 / 2 | 454: 640-740 |
| 7-9 | 2 / 2 | 1 / 1 | 384: 700-934, 2914: 3100-3334 |
| 8-1 | 2 / 2 | 2 / 2 | 13019: 13234-13315, 6478: 6809-6870 |
| 8-2 | 3 / 3 | 4 / 4 | 584: 770-840, 974: 1300-1400, 2264: 2440-2510 |
| 8-7 | 1 / 1 | 0 / 0 | 2190: 2410-2475 |
| 8-9 | 8 / 8 | 7 / 7 | 1774: 2062-2665, 2414: 2750-3458, 3214: 3542-3798, 3654: 3982-4643 |
| 8-10 | 2 / 2 | 0 / 0 | 734: 1074-1886, 7972: 8310-8380 |
| 9-1 | 8 / 7 | 1 / 1 | 10629: 10877-11150, 15584: 15902-15988, 19299: 19606-19716, 19659: 19828-19904 |
| 9-8 | 2 / 2 | 7 / 7 | 992: 1056-1154, 993: 1057-1163 |
| 10-1 | 9 / 9 | 3 / 3 | 2154: 2311-2538, 5936: 6246-7126, 14253: 14573-15453, 19089: 19409-19649 |
| 10-3 | 14 / 14 | 4 / 4 | 5071: 5403-6283, 9537: 9845-10183, 9977: 10295-10407, 13545: 13748-14111 |
| 10-5 (first) | 1 / 1 | 0 / 0 | 274: 520-589 |
| 10-6 | 8 / 7 | 5 / 5 | 5702: 6040-7246, 10068: 10345-10550, 11261: 11567-11741, 14987: 15293-15447 |
| 10-7 (first) | 9 / 9 | 5 / 5 | 1414: 1720-1927, 1734: 2057-2177, 4078: 4416-5364, 6570: 6903-7783 |
| 10-9 (first) | 9 / 10 | 7 / 7 | 1694: 2011-2083, 2625: 2928-3728, 9227: 9536-10694, 11680: 12014-12894 |

45 levels, 148 places on Normal, 144 on Easy. 3-10 is not in it: no first lesson speaks in a guardian's room (lay.ts), and without that rule it comes there 2.6 s after the start, over his first words.

**Not measured:** the other layouts of the levels that have several (but 1-1); the way down and to the left (thumb right only).
