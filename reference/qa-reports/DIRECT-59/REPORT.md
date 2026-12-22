# DIRECT-59: 5-9 "Table for One" (stopped 12-22, 3:47 PM ET, on the lead's word: the week's usage)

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
