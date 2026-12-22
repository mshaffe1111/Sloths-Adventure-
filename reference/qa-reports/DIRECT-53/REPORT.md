# DIRECT-53: 5-3 "Not One Crumb"

**STATE:** final. t-direct-53 24575068dfae366d791c020a04961198c09dd546 (on ENG-W5JOIN's J3 and ENG-W5D 7b7e22dfe), handed to the lead, ENG-W5C and ENG-WATCH3 at 2:03 PM, 12-22.
**EXACT NEXT STEP:** none here. For the lead: the two misses under "Checks" (11 carried runs by touch without the second jump; the frame time, cured by ENG-W5D 4257b45fe, which must be in what ships).

## What he plays (31,232 px; the grown-up bot takes about 2 min 20 s)
1 the carving and the vine. 2 the card, the first sniff, sugar steps, the hill, the snail's hollow. 3 jellies. 4 cookies, and cookies over jelly: the accident that
throws him up. 5 beetles as steps over a drop, cream at the edge; THE BRAVE WAY over it (a bough, three crumbling shelves, a stump with the best find). 6 the stump
among crumbs, the first rest, then jelly stairs. 7 THE TURN: let it break, twice; then three cookies with nothing under them. 8 the platter: shells, cream, cookies,
the third break, and straight after it THE CRUX. 9 the icing slide and the ribbon.

The first third teaches: a miss lands on a low cloth and costs the climb. From beat 5 a drop is a drop on Normal: one heart, back on the ledge he left. On Easy every drop
is a dip with a sugar step to climb out by. Gold light all the way, the brief's word.

**The crux** (85 to 93% of the way): a flag; four cookies 240 px down with nothing under them and no way back up; a small ledge with its own flag; three steps up over
nothing. The middle one stands 142 px up, so it asks for a second jump at its top. A leaf carries him along but never up. Easy goes down by three low steps, over a low cloth.

## HARDER (Matt, 12-22), before and after
The first version had no real drop at all. Bots then played on exact keys; from the crux on they play on the phone's touch layer with the second jump and the leaf in hand.

| Normal, median of seeds 1 to 12 | first version | before the crux, keys | before the crux, touch | final, touch | asked |
|---|---|---|---|---|---|
| kid | 0 (seeds 1 to 8) | 2 (0 to 6) | 0 | 2 (0 to 3) | 2 |
| adult | 0 (seeds 1 to 8) | 1 (0 to 2) | 0 | 1 (0 to 3) | 1 |
| slow child | 0 (seeds 1 to 8) | not counted on that head | 1 | 1 (0 to 5) | 8 at most |
| middle, expert | 0 (seeds 1 to 8) | not counted on that head | 0, 0 | 0.5, 0 | |
| where the crux is | none | 73% | 37% | 93%, 5.4 s after its flag | 60% or later |
| straight running | 87 s, 58% | 8 to 12% | 9% | about 12% | under 15% |

The touch figures before the crux are ENG-WATCH3's; the rest are my own runs of their levelcost, or castBots for the first version.
**Without the leaf, final, touch:** kid 2 (1 to 6; one play put past a spot), adult 3 (1 to 4).
**Easy, final, touch:** kid and adult lose 0 in 24 plays, nobody put past a spot; 11% straight (it was 78%).
**Runs over 700 px still there on Normal:** the last touch run listed 1,216 px round the second cookies (11 of 12 plays) and 794 px after them (4 of 12); the slide and
the ribbon home, 2,851 px, which the lead let stand as the reward.
**Where tries are lost** (final, kid and adult, 24 plays): the crux 18; the drop from its flag, x 26418, the kid 7; the shells in beat 5, x 10533 to 10719, 2 and 3.
The adult loses 56% of its tries at the crux: the lead's ruling allows it, the flag being within 10 s and nobody put past.

## The old 5-3's tests, gone with it (ruling A), and where each rule lives on
| test | rule | lives on |
|---|---|---|
| w5Order "the first orchid is alone on clear grass" | a first orchid is taught | NOWHERE until 5-7's own test: orchids stand first there now |
| w5Order "a row of orchids crossed with plain jumps" | rows are crossable | one orchid (hop, cup, shut) is tested on 5-7 and 5-9; a ROW is untested |
| w5Order "waiting at a row its first orchid is in view" | he sees the next one | NOWHERE for a row |
| w5QA6 "5-3's first row: a running hop" | crossing on the beat | NOWHERE for a row |
| w5Stages "the closing orchids: a harvest" | closing sooner as it goes on | NOWHERE |
| w5Sway.test.ts, whole | Matt's swaying orchid (10-31) is crossed by waiting | NOWHERE: that bloom stands in no stage now |

**For the lead:** Matt's swaying orchid has left the game with the old 5-3. And gen2/worlds/w5.ts still says 5-3 teaches the orchid; I left it for whoever lays 5-7 and 5-9.

**Shared tests I changed, and why**
- artDress: World 5's pair was 5-2 and 5-3; a hand-made level wears no dressing, so it is 5-4 and 5-5. The rule is unchanged. Once those are hand-made too it needs another pair.
- platformPlan: it needs 20 stages to look at and 5-3 leaving made 19, so it now looks at every stage of a world (30), not the first six. The bar is unchanged.
- My own test: Easy's sugar need no longer be Normal's, since every Easy dip has its own way out, and that is now asked for; two cookie runs over nothing, not one.

## Checks
| check | on | result |
|---|---|---|
| tsc; directLevel53; every test that reads the story lines | the final head | clean; all in 305 of 305 |
| stageQuality, farSky, w5RealReach on 5-3 | afb048688, the same road | 25 of 25; 2 of 2; green |
| page plays to the door | afb048688: adult Normal, both ways up. The final head: kid Easy upright, kid Normal sideways | 4 of 4, 0 lives, 0 errors, 140 to 154 s |
| stills | afb048688 for the crux; abe831783 and just before for the rest | looked at, both ways up; Easy's new crux NOT looked at |
| castBots seeds 1 to 40, touch, both settings | the final head | 360 of 360 to the door, none under 2:00 (shortest 138 s). Easy: 0 lives, nobody carried, 160 of 160. **Normal: MISS, 11 runs of 200 carried past a spot**, named below |
| castBots seeds 1 to 40, keys, both settings | d04d39819, before the crux | 360 of 360 to the door; 2 kid runs carried (seeds 19, 28). NOT RUN again on the final head |
| drawcheck | the final head | PASS both ways up |
| **frame time beside 4-3, bar 1.2** | the final head, one run each | **MISSED:** median render and readback, mean of 8 spots: 48.9 against 34.4 ms upright (1.4x), 48.0 against 37.1 sideways (1.3x). See below |
| lock, 2 layouts | the final head against ENG-W5D 7b7e22dfe | only 5-3 moved in play; 5-9 lost the snail to 5-3 (the brief) and some dressing with it; 5-2 and 5-5 lost three empty lists |
| 26 shared test files that know the levels | the final head | 26 of 26 green |
| about 200 shared test files | d8842ad82 | 3 red, all red on ENG-W5D 25e352491 too: padsRow (toy 5-73), rudeRow and treeFold (toy 5-54). INHERITED |
| the whole unit suite | | NOT RUN here: the lead's word, once, in ENG-W5JOIN's bar |

**The 11 carried runs** (Normal, touch; the bot gives up after 3 falls at one spot, the slow child after 8): from the crux's flag, x 26027 (the four cookies): adult 15 and 28, child 15, 36,
38 and 40, kid 28; the crux's steps: kid 33, 35 and 6; the slices in beat 5: adult 40. castBots does not hand its bots the second jump and the leaf, as levelcost
does; with them nobody was carried in 60 plays. So a child who has forgotten the second jump can stand in front of this crux for a long time.

**The frame time, again on line A** 54dae073a (World 5's light in two pictures), two rounds, 5-2 beside it (logs/frametime-lineA-54dae073a.txt): 5-3 upright 1.19 and 1.34, sideways
1.39 and 1.44: **MISSED**. 5-2 passes, 1.07 to 1.19. So what is left is 5-3's OWN cost, not World 5's look as this report first said. Beside 5-2 sideways it paints about 1.0
million pixels a frame more in drawFeast (49 more draws) and 0.9 million more in staySky. ENG-W5D has both. tools/time53.sh measures it.
**CURED by ENG-W5D 4257b45fe** (line A 283728e8d plus one commit; logs/frametime-4257b45fe.txt): sideways 1.02 and 1.03, upright 1.13 and 1.08: PASS. The cost was the canvas's slowest
smoothing as the cakes and far things are enlarged, not the area. Before and after look the same side by side. This branch does NOT hold that commit: it is in line A's keeping.
**With the new icing edges**, ENG-W5D b7677a477 (it holds the cure): sideways 0.99 and 0.98, upright 1.16 and 1.01: PASS (logs/frametime-b7677a477.txt). On a run over new ground, one run each,
the first 8,000 px or so: worst frame 52 ms upright and 61 sideways against 4-3's 100 and 99; median 21 and 26 against 16 and 21 (logs/worstframe-b7677a477.txt).

**A child who jumps only once** (tools/one-jump.mjs, the real page): the four cookies need no second jump, he crosses with no fall. At the middle step he falls every 2.9 s, and Dot says
"Jump, then flick up again in the air!" after the THIRD fall (ENG-W5E has it for J6). A child who does not jump at the cookies at all falls five times, loses a life, and Dot says nothing of it.

## Found, not mine
1. After a sniff a thumb still held was lost: ENG-W5D cured it; tools/held-thumb.mjs shows it, logs/held-thumb-cured.log.
2. The reach player could not get past a LET IT BREAK: ENG-W5D taught it.
3. The far things: their feet hung over the drops, and the first cure emptied the horizon for half the level. ENG-W5D put it back, with farSky.test.ts to keep it.
4. "Careful! Webs are sticky..." is said here after his first fall, and there is no web in 5-3: ENG-W5E gives 5-3 its own line.
5. Sugar, cookie, fork and spoon are stand-in pictures: the painter's.

## Learned (for the next builder)
- Measure on the phone's touch layer with the moves he really has. On exact keys the kid lost 2; by touch the same road cost him nothing.
- Height beats width. A leaf and a second jump swallow any gap; only up over nothing asks for the jump at its top.
- The far side of a drop must be level or higher: a lower one reads as a step down, and he walks off.
- A last gap after a row of steps should be the shortest: he leaps early from the one before.
- Easy needs things to do as well. A shallow trough under everything made 78% of it straight running.
- A cure can cost more than the fault. Look at the whole level again after every merge, not at the spot that was cured.
