# DIRECT-59: 5-9 "Table for One"

## ONE MORE ROOM, HIS OWN CHAIR, AND TWO MINUTES (12-23, morning to noon ET; newest)

**What is new**
| what | how it is now | where to look |
|---|---|---|
| Room 14, "the whole breath" | One flower does both: its low stump is there in the dark, its high petal in the light. He crosses right, turns on the ledge with his card (no room for a chair), leaps back left over his own head, and once more, the long leap, to the door. No waiting: one breath | day-1223/room14 |
| The last scene | He sits down in his OWN chair first (lilac; every chair that wanted him was rose) and says his line. Only if he missed: every try at once, 5 s, dimmed, lace in the corners, the others seen through, the bar still. Then back in the chair. Nothing missed: he sits, and the door is his | day-1223/last-scene |
| The ways between | Three broken stairs and a climb before room 12; three breaking boughs, a hill and a climb before room 14 | day-1223/ways |
| The flowers in the rooms | Their own quicker breath (about 6 s, Easy 7): what he needs is there within a second and for most of it. The valley of 5-8 keeps its own | level59Rooms.ts TURNS |
| Room 13's leaves | They open the way he goes; the first is there after 0.6 s (3.3 before) | |
| Dot's flower line | Said to everyone, in the first flower room, and no door takes it away | |
| A table's card | Stays up 3.2 s once seen, inside the view. ALL World 5 tables | w5Play.ts |
| No long fall | Outside the rooms a floor has him within 800 px. A test finds any other | directLevel59.test.ts |

**Numbers** (final code 93a2cdec8fa092cb55e2f10dc8ad0bb1f795b07d)
| what | result |
|---|---|
| 72 plays, bots under ENG-BOTS2's rule "goes once the thing has come once" (its patch, laid on this code in a side copy) | 72 reach the door, 0 lifts, 0 lives, NONE under 2:00. Quickest 124.2 s (grown-up, Easy); quickest on Normal 130.9. The kid's middle: Normal 159.9, Easy 132.4. logs/bar-72-watch-once-93a2cdec8.txt |
| castBots 1 to 40, as the join has them | 358 of 360, none under 2:00. Two lifts: kid Normal seed 19 in room 4, child Easy seed 13 at x 1,629. logs/castbots-1-40-93a2cdec8.txt |
| Room 14 by the shared hand 1.1, misses in 100, sure / ordinary / child | Normal 0 / 7 / 55, Easy 0 / 0 / 18. Every room: day-1223/hand-v1.1-room-by-room.txt |
| Ways round room 14 (d59fly.ts, real engine, Normal) | none: 0 of 60 straight for the far ledge, 0 of 180 to the perch, 0 of 180 to the door; one flight off the perch, 2 of 60 |
| Standing over 5 s, child and kid, same bots as the 72 | 1 to 3% of a play, the longest 8.3 s once (logs/stands-93a2cdec8.txt) |
| The built page | adult Normal upright and sideways, kid Normal sideways, kid Easy upright: the door, 0 hearts, 0 lives, 0 px drift |
| The lock against the join's 648eeb399, 4 layouts | only 5-9 moved, 101 of 102 stages unchanged |
| drawcheck 5-9 | PASS both shapes. The last scene's picture itself is NOT among its spots |
| level check, tsc, generality, what-holds-it-up | 0 errors on both settings, clean, PASS, PASS |
| Tests | On 93a2cdec8: 530 green and 2 red when I stopped the run (67 files asked; the last few had not reported). On the merge with the join's 1a956c44b: the World 5 files (5-7 to 5-9, w5*, moon*, rooms, doors): 568 green, 2 red. One was mine: w5TableCard (a card held up for 3.2 s was still up when he had dropped under its table), cured right after and green. The others: fallEnds, 5-7's edges at x 0 (red on the join's own tip too), and w5Dare's post line (red on the join's 648eeb399, green since 1a956c44b) |

**What is not as asked, or weak**
1. Room 14 takes a sure player 6.7 s, not the 12 to 16 asked: in 440 x 460 px more could only be had by waiting or repeating. The two minutes come from the ways between.
2. An ordinary hand misses room 14 only 7 in 100. For that hand rooms 12 and 13 are the harder ones; 14 is the child's.
3. The standing numbers lean on ENG-BOTS2's rule (a bot goes once the thing has come once). Under the old rule (it watches a whole turn first) it was 21 to 26% of a play, the longest 11.3 s in room 12.
4. In the last scene each lost try is drawn at several of its moments, so that there are at least six of him: a child misses his hardest room only one to three times.
5. The stills of the last scene are staged with real tries out of six child plays, not filmed in one play.

6. stageTimeRooms.test.ts case 1 is RED: the model says 157.8 s, the grown-up took 140.9. It is the model's one constant, TIME.roomSec 2.9 s a room, measured on this level when its flowers were slow; measured the same way now it is 1.69. Not changed by me: the lead has REL-52 measure it again, and ENG-W5JOIN writes the line in the join.
7. Not run: the whole suite, the frame time against 4-3 (pairwalk), clipcheck.

**Shared files, for ENG-W5JOIN:** w5Moon.ts, w5MoonLook.ts, w5Rooms.ts, w5RoomsLook.ts, w5Play.ts, engine.ts, realReach.ts, tools/difficulty/hand.ts, tools/inspect/firsttimer.ts, tools/engine/heldUp.ts and heldcheck.ts (ENG-W5D's, taken as they are).

**Learned**
- In a room of 440 x 460 px everything under 200 px is within two jumps: sweep every way round a room in the real engine BEFORE tuning it. I tuned one shape for ten minutes that could be walked around.
- A catch floor just under a row of jumps becomes the way: either two jumps under it, so he can come back up, or he runs in below it.
- A new way needs its falls looked at too: "how deep is it off this end" is now a test.

---

## THE LOOK AGAIN, SECOND ROUND, 12-22 11:58 PM to 12-23 12:18 AM ET (the lead's seven points)

| the lead's point | now |
|---|---|
| 1. Stuck 20 s at x 3,530 and x 6,121 | Not seen again. On the last layout 54 plays (seeds 1 to 6: Normal five bots, Easy four) all reach the shrine, 0 lifts, 0 lives; 81 more on the layout before it, the same. x 6,121's dip and wall were relaid, so that place is cured. x 3,527 never came back on its own seeds, so it is NOT proved to have been the bot. logs/bar-look-again-2.txt |
| 2. Room 6's way out | A climb with orchid holds goes up to the lit flower, a petal over it, and Dot flies up it first. pairs/7-out-of-room-6 |
| 3. The turn | It ends at a plain cliff. As he reaches the flag Dot flies back left past him, petals the way he must go, both shapes. pairs/6-the-turn |
| 4. The climb | One whole trunk with its foot on the ground, the vine from top to bottom, no pale patch. pairs/1-climb |
| 5. The shade step | A solid stump with a foot, hung on two silk threads tied to its bark. It still fades as the flower opens: that is the room's rule. pairs/5-shade-step |
| 6. Room 8's dark slope | Not mine, not touched (ENG-LIGHT) |
| 7. 5-1 to 5-4 | 15 stills opened (table, flag, pit, climb; 5-4 has no table), sideways, Normal, held views on the dev page: nothing broken. The stage card covers the table itself in 5-1 and 5-2. look-again/5-1-to-5-4-after-my-shared-changes.jpg |

**Shared file, for ENG-W5JOIN:** protoArt.ts: World 5's climbs are no longer drawn with the borrowed perch body over the trunk. Every World 5 climb changes look.

**Checked on the last layout**
| what | result |
|---|---|
| built page of the final code | adult Normal upright and sideways: shrine, 144.7 s, 0 hearts, 0 lives, 0 px drift |
| built page, one build earlier (only the stump's threads moved 8 px since) | kid Normal sideways 219.9 s, adult Easy upright 131.3 s: shrine, 0, 0 |
| drawcheck 5-9 | PASS both shapes |
| level and piece tests | 111 of 111; tsc clean; generality check PASS |

**Left, worst first**
1. Room 8's mist stands as a dark slope (ENG-LIGHT).
2. "Touch the door!" stands behind the progress bar sideways in rooms 12 and 13.
3. Dot's late cards, and "No post, no door. It's back to the first one.": not measured again on J7.
4. The opening run is 3.5 s with nothing to do.
5. Not run: the lock, castBots 1 to 40, the whole suite, frame time (pairwalk). Kid Easy was not played on the built page on this layout (bots only).

## THE LOOK AGAIN, 12-22, 10:53 PM to midnight ET (first round; its "Left" list is replaced by the one above; on J7 50bc1c35a302302ac1b4ca1afa02194c9959b901)

Played on the built page before and after, stills opened. Fault list: look-again/LIST.md. Before and after at full size, both shapes: look-again/pairs/ (before first).

**Cured**
1. Where to climb: the climb is the brightest upright thing there, orchids on it as holds, its top joined to its ledge, its foot on the ground. The bark wall beside it is a plain cliff of earth.
   (`holds: true` on a climb, lay.ts; drawHolds, w5RoomsLook.ts: any World 5 level may use it.)
2. The table's card shows only to someone on the table's own floor (w5Play.ts, every World 5 table).
3. The earth under the taught leap, and under every door: floors that touch are laid as one (oneFloor, level59.ts).
4. Doors, one look for each meaning: NEXT alight inside with the white bloom; DONE shut with her lace, a petal over it; NOT YET open and dark.
5. Room 4's step thins out under him, no post through the room below.
6. The turn ends at a cliff; it was a pit that asked for a leap.
7. A flag not yet reached: warm light, no black hole (every World 5 flag).
8. The straight-sided boxes of shade: a floor hung high in the air no longer counts as a pit's wall (protoArt.ts, World 5 alone; SHARED FILE, other worlds' towers unread).
9. New with J7: the cookies' and leaves' threads ruled white lines through the whole level. They end at the floor over them, or thin out at their room's top. Levels without rooms: unchanged.
10. Easy: a heart at every flag.

**Checked on the cured level**
| what | result |
|---|---|
| built page, Normal, last build | adult upright and sideways: shrine, 147 s, 0 hearts, 0 lives. Kid upright, one build earlier (only the threads' ends were drawn anew since): shrine, 189 s, 0, 0 |
| built page, Easy, one build earlier | kid upright and sideways 195 s, adult sideways 130 s: shrine, 0 hearts, 0 lives. Adult upright on Easy: not played |
| bots, Normal and Easy (child, kid, middle, adult, expert; 3 to 4 seeds each) | all to the shrine, no lifts, no lives; ENG-W5JOIN's two stuck spots (x 3,527 and x 6,121) do not come back on the same bots and seeds |
| ENG-WATCH3's count, 8 seeds | Easy kid 1 (0 to 1): OK. Normal adult 3: OK; Normal kid 3 against 5 to 6 (the lead accepted 3.0 this afternoon). The plain walk at the end is gone; the longest left is the opening, 3.5 s |
| drawcheck 5-9 | PASS both shapes |
| level check, pickups | 0 errors, both settings |
| tests | directLevel59, petals, w5RealReach, pads, rooms, moon, chairs: 108 of 108; generality check PASS |

**Red, and whose**
- stageQuality's time test: 5-9 "typical 68 s". The plays take 130 to 195 s. The model does not know rooms' waits (ENG-W5JOIN).
- easyMode 4 now stops at 5-5's flag at x 650. In that test 5-9 is not reached; its own hearts are laid at all its flags.
- Red on J7 without my commits too: perchBody, perchFooting, perchVine, stageQuality "one species", w5Fair, w5Lips, w5Order, w5Play, w5QA5, w5QA6, w5SpiderView.
- w5ReachPieces 'rooms': the plant now runs on 5-9 with each room's floors its own (`build59(..., false)`); with floors joined the search got through with the lesson off.

**Left, worst first**
1. Room 8's mist stands as a dark slope from the low bank to the high one, sideways above all (x 5,190 to 5,640; pairs/4-doors-sideways.jpg). ENG-LIGHT's w5GapMist, mistLine.
2. Room 6's way out is up through the floor, with only a lit flower on it: the weakest "where next" in the level.
3. Dot's late cards, and "No post, no door. It's back to the first one.": not measured again on J7.
4. The other World 5 levels were not looked at with 2, 7 and 8.
5. Not run: the lock, castBots 1 to 40, frame time (pairwalk).

## EVENING, 12-22, 5:41 to 6:02 PM ET (stopped again on the lead's word; this part is newer than all below it)

On release B's base 4cda5837c3b77f0f2be644f528e6e62d23e96acf, merged. NOT in any join yet.

**Changed (level data only)**
- Room 7 on Easy: a second petal between the first and the door. What cost the kid was the one 166 px climb off a single petal. Normal is the same.
- Room 13 on Easy: the petal stands at 140 across, 240 up. Nearer, he waited for its light on the third leaf until that folded under him: one fall in every run.
- The last walk: one polite chair between his table and the shrine, on BOTH settings (Normal had 4.6 s there too). Walked by, it only bows; whoever stops with his back to it is
  asked to sit. If the lead wants it on Easy only, it is one row in level59.ts, `one-more`.
- Room 10's bank: its ledge and the landing after it are one floor, and room 9's floor and room 10's near floor are one floor. The straight seam and the small dark square are gone
  (evening/upright.jpg, evening/sideways.jpg).
- Petals on every landing: 16 on Normal, 15 on Easy. The longest stretch without one is 1,230 px (it was 3,700 from x 3,090; petals.test's line is 2,080).

**The 68 s question: THE PLAYS ARE RIGHT, THE TEST'S ESTIMATE IS WRONG.** In the real engine on Normal, to the shrine: adult 134.9 to 182.7 s, middle one 149.7 (seeds 1 to 6), kid 191.8 to
244.6, middle one 209.5. The model says typical 68, fast 57: it times the way walked and knows nothing of a room's waits (the light, the butler's rest, the leaves, the chair) or its
tries. Logs: logs/bar-one-more-normal.txt, bar-evening-normal-1-3.txt. The bar must not come down; the model needs the rooms (stageTime.ts, ENG-W5JOIN's).

**Checked**
| what | layout | result |
|---|---|---|
| bar seeds 1 to 6 | before the petals and the joined floor of 9 and 10 | 24 of 24 to the shrine, no lifts, no lives. Falls and misses a run: kid Normal 3.17, adult Normal 2.67, kid Easy 0.67, adult Easy 0 |
| bar seeds 1 to 3 | final | 12 of 12, no lifts, no lives: 3.33, 2.67, 0.33, 0 |
| ENG-WATCH3's levelcost, seeds 1 to 12 | before the chair and the joined floors | kid Easy 0 (0 to 2), target 0 to 1; kid Normal 4.5 and adult 3, "OK" by its table |
| level check, pickups | final | 0 errors on both |
| directLevel59 | final | 6 of 6; tsc clean |

**Left, in order**
1. levelcost again on the final layout: does the chair end the 6.2 s run (Easy) and the 4.6 s one (Normal)? By the tool's rules it should; not run. The opening, x 163 to 993, is 3.3 s
   and 822 px with nothing in it (the line is 700).
2. petals.test itself on the final layout (its own numbers pass, the test was not run again), World 5's test files, the drawcheck.
3. Both tapes, Normal and Easy, up and sideways: every tape in tapes/ is for an older layout now.
4. The late cards, and "No post, no door. It's back to the first one.": measure again, ENG-W5T's room cards are in this base (roomLines).
5. The crux is room 10, 65% through; levelcost says "not in the last third".
6. Room 10 costs the adult on Normal one fall a run on average (6 in 6 runs). Accepted by the lead, but look whether it is always the same one.
7. Rough in my own stills: right of room 7, sideways, the taught leap's stepped floor shows two straight upright cuts in its earth. Same cure as room 10's.
8. ENG-W5JOIN has the drawing breach at x 6,715.

---

# The afternoon (to 3:47 PM); its open items 1, 2, 3, 5 and 6 are done above

**Where it stands.** The level is built and the lead accepted it on Normal. Its layout is the one of 7808671b63f1774f5f5a97cf37107dd27ea16213, in J6. For J6.1 the
hash is 3f987f3f546a9ca82a56f75aa9f9f6fc22f24201: the same layout, and the old 5-9's tests moved to a toy. Later commits on this branch hold evidence, this
report and one more tape only. Easy is still too hard, and the open list below is not started unless it says so.

## Open, in the lead's order

1. **Room 7 on Easy** (lead: at most about 0.5 lost there, 0 to 1 in the whole level by ENG-WATCH3's count, Normal not touched). Nothing changed in the level yet.
   - What makes it hard: **the way off the petal**. The door stands 166 px over the petal, so it takes both jumps, and the second must come at the right moment before
     the light goes. The petal's size and the way to it cost nothing in the traced runs: the kid landed on it every time and the misses came after.
   - The door cannot come down: under 218 px over the floor his own jumps reach it with no light at all.
   - Tried and refused by the maker: a second petal at 312 across, 120 up ("as it goes there is nowhere within a hop that stays"). It needs its last petal
     within a hop (110 across, 62 up) of the door's ledge, as room 8's Easy stairs do (petals 56, 112, 168 up). Those three are the first thing to try.
   - Of the 8 extra tries counted in 6 Easy runs, only 3 were falls. The other 5 were him leaving the room and coming in again; in a trace of room 7 alone, 2 kids of 7 flew
     past the door and back. ENG-BOTS2's table counts those; my bar's "lost" does not.
2. **Room 13 on Easy** (found today, needed for the 0 to 1): it takes the kid one fall in **every** run, 6 of 6. He stands on the third leaf waiting for the petal's light,
   and the leaf folds under him: on Easy the petal (186 across, 214 up) can be reached from the leaf, so the bark after it is skipped.
   - A trial with the petal at 140 across, 240 up, 96 wide: 0 falls in 12. NOT proof: rooms 12 and 13 alone, and none of those runs passed the bar as whole runs
     (rescues, and the toy has no way on from 13's door). 124 across, 230 up, 110 wide: still 1 fall a run. Logs: logs/trial-room13-easy-*.
3. **The 6.2 s walk on Easy** (ENG-WATCH3: x 6173 to 6752, the last table; the bar is 6 s). The lead: give it one thing to do, not a trim. Not started.
4. **"No post, no door. It's back to the first one."** must be heard. On the kid tape the game sends it at 110.8 s and it is never shown. First through ENG-W5T's room cards;
   if they cannot give it a place, it goes ahead of the other story line. ENG-W5T has the whole list of late cards.
5. **Room 10's bank.** ENG-STEPFOOT asks for a level change: lay the exit ledge and the landing after it as ONE floor (the landing from x 4120, not 4170, same top, ground to
   the bed; the 50-wide ledge out), then run room 10's checks again on both settings. It cures the straight line between two colours of earth. Not started. The pale band on the
   left bank is every wide World 5 bank's painted rock: the lead's decision. Stills: walls/room-10-upright-7808671b6-left-J6.1-right.jpg.
6. The small dark square at lower left of room 10, upright: unknown on J6.1, outside the new still. ENG-STEPFOOT wants the still with its x and y.
7. **The draw gate fails sideways**: 36.75 pictures a frame shrunk over 2.5 times at x 6715, limit 32 (draw/drawcheck-5-9.txt). With ENG-LAIRDRAW. Upright passes.
8. Never measured: Dot's cards on Easy, sideways and on a new save (the Easy run was stopped; its tape is in tapes/kid-easy-2), the lines trace, castBots seeds 1 to 40, the
   lock, both Normal tapes on the built page by me (the lead said they were playing them). gen2/game.test.ts was stopped before it ended: its three cases that touch 5-9 pass.
9. The stills in rooms/ are from an older head for rooms 4, 6, 7, 8 and 12.
10. World 5's gen2 kit and arena (gen2/worlds/w5.ts, w5Arena.ts) now build no level of the game; only tests use them. The lead's call whether they go.

## Checked

| what | on | result |
|---|---|---|
| bar, patched bots, seeds 1 to 6 | 7808671b6 | 18 of 18 to the shrine, no lifts, no lives lost; falls and misses a run: kid Normal 3.0, adult Normal 2.17, kid Easy 1.83 |
| level check with ENG-AIRREACH's b4c3e5fb1 | 1c2e2676d, same layout | 0 errors, Normal and Easy; pickups clean |
| World 5 and line test files (133) | 7808671b6 | 1,133 pass, 2 fail: waitLine 2 and 4, about 5-6's line; red on J6.1 too |
| directLevel59 | 3f987f3f5's tree | 6 of 6 |
| gameReal, hurtFloor, w5Arena, seeds | 3f987f3f5's tree | pass (seeds 2 was red on J6.1 before) |
| finds 3, findsPlaced 1 | J6.1 | red until line A brings the snail's 5-3; 5-9 has no find, by the lead's word |

Reported by others: ENG-BOTS2, 108 plays, all to the shrine, 105 with nobody lifted (two lifts at x 3,536 to 3,539 were on the turn's landing, floor y 3,756, at the 50 px step up to the left, not in the empty room; about 3 plays in 153, cause not traced). ENG-WATCH3 on J6: kid Normal
3.5, adult 2, kid Easy 2 (band 0 to 1); crux room 10.

## Flown by hand (tools/engine/d59fly.ts, logs/fly-all-rooms.txt; the share of 180 goes, spread over the breath, that got through; "without" = without the room's piece)

| room | Normal | Easy | without it |
|---|---|---|---|
| 4 when the light goes | 120 | 105 | 0 of 60 |
| 5 under the cloth, over the top | 57 | 78 | - |
| 7 one petal | 102 | 129 | 0 of 60 |
| 10 his round | 144 | 144 | 0 of 60 |
| 12 the last room, by the petal | 102 | 132 | from the door in, Easy: 0 of 60 |
| 13 the leap | see the log | 102 | from the door in, Easy: 0 of 60 |

A flown room is perfect thumbs at every moment. Room 7 flies better on Easy than on Normal and still costs the kid more there.

## Polish check

- Walls and ledges: walls/walls-sideways-before-left-after-right.jpg, walls/walls-upright-after.jpg. The three hanging slivers are bark posts, the ledges of 4, 6 and 8 are wooden
  shelves. The lead accepted these pictures.
- Still rough: room 10 (open 5 and 6), the late cards (open 4).

## Learned (proposed, for the lead to rule on)

1. A wall under 44 px wide is painted as a bark post only when its foot stands on a floor. Hung in the air it is a sliver of torn earth.
2. Two floors with the same top that touch are painted as two banks with a straight seam. Lay them as one floor.
3. On Easy, a timed step that is nearer can be worse: he takes it from the wrong place. Trace the kid on Easy in every timed room, not only the hand-flown count.
4. Before replacing a stage, list what else lived in it: its find, its tests, its seeds, its sheets. 5-9's came back as red tests in seven files after the join.
5. "Tries" and "lost" are two counts. A table must say which one it holds.

## Tools left here

d59bar (the bar), d59fly (by hand), d59tape (tapes), d59shoot (stills), d59tips and d59save (what Dot's card says, on a save that has played 5-1 to 5-8).
