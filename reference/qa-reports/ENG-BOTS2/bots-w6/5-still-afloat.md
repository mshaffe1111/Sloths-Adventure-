# 6-4: the bots that lay still against the wreck, and what a two-second look costs there (ENG-BOTS2, 10:10 PM ET, 12-23)

Cures: 5-still-afloat.patch, tools/inspect/tideSkill.ts alone. Goes on top of 4-way-down.patch; both checked to apply on t-eng-w6a 110d27a6304a79e32c482f8c5b29c0f8512270c7. FOR AFTER WORLD 6's RELEASE.

## Three faults, all the bots'
1. x 3,220, against the keel: he had drifted past the one deck out (x 3,290 to 3,390) and pushed on at the keel, 140 px high. NOW: pushing half a second with his way high over him, he turns back to where it leaves the water.
2. x 9,046, on the sunken hull: his way goes by under it; he held his thumb down on its top for a quarter of an hour. NOW: he swims to its nearer end and dives there.
3. x 3,770, against the stern: his place on the way was looked for only ahead of him, so it ran on before him as fast as he swam and went through the stern. NOW: in one long swim the nearest point of the way counts, behind that place too.

## What a look costs (two seconds, thumb off, at every new 400 px of water), by touch, HAND_EYE=own, on 5646a4d62 with the three cures

| 6-4 | tries a run, sure / ordinary / child | median time, s |
|---|---|---|
| Normal, no look | 0.04 / 0.08 / 0.08 | 151 / 147 / 199 |
| Normal, he looks | 0.33 / 0.38 / 0.58 | 216 / 207 / 260 |
| Easy, no look | ordinary and child 0 | |
| Easy, he looks | ordinary and child 0 | |

24 plays a bot (Easy has no sure bot). All 240 home. So looking costs about 0.3 tries for the sure and the ordinary hand, 0.5 for the child, on Normal. The 0.8 / 1.0 / 0.9 I once gave was the bot's.
WHERE, Normal, tries a run: the wreck on the way home, x 3,000 to 4,300, 0.2 / 0.29 / 0.54. Before it 0.12 / 0.08 / 0.04, after it nothing.
WHY THERE: with his thumb off he is carried up 150 px a second. Under the stern the way through is 320 px down, so two seconds of looking cost him about five: two up, two or more down again. Those the gray had there were 7 to 12 s out from the flag or the last put-back.
NOT A FAULT of the level by the numbers. It is the one place in 6-4 where stopping to look is dear.

## Nothing else moved
- The level's own way, every bot, seeds 1 to 12, touch, on 79a4602a66, with patches 4 and 5 and without: 6-4, 6-7, 6-8, Normal and Easy, 0 of 324 plays differ. (This also covers Easy of 6-4 and 6-7 for patch 4, not compared before.)
- 6-7 and 6-8 with a 2 s look, 24 plays each: the same tries before and after (0.38 / 0.75 / 0.12 and 0.38 / 0.62 / 1.5).
- On 110d27a6304a79e32c482f8c5b29c0f8512270c7 with both patches: directLevel64, 67, 68, tide, tideCheck, castEngine, routeTime, wheelRide: 95 of 95 green; tsc clean.
- Only 6-4, 6-7 and 6-8 of Worlds 1 to 6 have a tide, wheels or mud to dig, and the new lines are behind that test, so no live level reaches them. The 200 recorded runs were not run.

## 6-6: I had it wrong
I wrote that the bot lay still, afloat, at x 6,601 and 20,550. It does neither.
- x 6,601: it flies with the leaf from the stump at x 6,110 to the bank at x 6,620 and comes down about 90 px too low.
- x 20,512: it dives under the low bunch at x 20,112, stays at the bottom past the end of the light, and comes up at the bank in the dark; the gray has it 0.7 s later. Swimming on top it hops out at once (seen in the same play, next try).
Still the bot's, still left out of 6-6's number, and not cured: that is fireflies' skill, not the tide's.
