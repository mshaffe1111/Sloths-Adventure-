# DIRECT-59: 5-9 "Table for One", the plan re-drawn (10:56 AM ET, 12-22)

**The shape:** a stairwell. He climbs right, turns, climbs back LEFT over his own head, turns, leaves one room through the CEILING, and goes on up. plan/stairwell.jpg.
**The rooms**, one scale, his way in blue, the likeliest miss in red: plan/rooms-1-4.jpg, rooms-5-7-9.jpg, rooms-10-11.jpg. Eleven rooms; room 8, the two
flowers, stands between 10 and 11 since 11:07 AM and is not in the pictures (it adds 440 px across and 226 up).
**State:** PLAYED = every bot, both settings, seeds 1-3, on this branch. LAID = its piece's own maker takes it, both settings, alone in its piece's branch. Nothing has been
played with all the pieces together: that needs the third join.
**No room can be skipped.** ENG-W5E's real-engine flight: 218 px up is out of reach of every flight on either setting; 195 px up is, across 274 px. The one exception
is by the lead's ruling: the chair rooms on Easy (ledge 170).

| # | room | way out | up | what holds the door | he knows it | state |
|---|---|---|---|---|---|---|
| 1 | Seating: turn your back, the chair brings itself | right | 220 | 220 up | 9 s | LAID |
| 2 | Cakes: the cookie goes nowhere, stand on it | right, thrown | 240 | 240 up | 6 s | LAID |
| 3 | A tune: three notes | right | 200 | 274 across, 200 up | 5.5 s | LAID |
| | landing: he turns | | | | | |
| 4 | And its answer: back over his own head | LEFT | 200 | the same | 5.5 s | LAID (three notes; the maker's own backwards tune, `echo`, to be tried) |
| 5 | Under the cloth: there is no over | LEFT, flat | 0 | a cupboard over it to 330 up | 4.5 s | LAID |
| | landing: a vine up, he turns | | | | | |
| 6 | Thirsty: run past it, there, back, there | CEILING | 230 + 105 | 230 up | 14 s | LAID to the ledge; the ceiling played on plain floors only |
| 7 | The view: three petals on one breath | right | 226 | 226 up | 5 to 6 s | PLAYED 27 of 27 clean, 24 first try |
| 9 | THE EMPTY ROOM: a chair | right | 0 | nothing does | 1.5 to 6.6 s | PLAYED 27 of 27 with a stand-in chair; LAID with the still chair |
| | flag, golden post | | | | | |
| 10 | THE SAME ROOM: it is not just a chair | right | 220 | 220 up | 8 s | LAID (`bow: false`) |
| 8 | Two flowers: one breathes in as the other breathes out | right | 226 | 226 up | 5 to 10 s | PLAYED 27 of 27 clean, 24 first try |
| 11 | THE LAST ROOM: cookie, tune, turn, one long leap | right | 256 | shelf 196 over the post across 274; door 220 over the post | 12 s | LAID, cookie and tune apart |

**Room 6's second pour:** petals either side of the flower, so each pour is his own run past it: there, back, there. He draws the tea; he never stands and waits.
**Room 11, proud:** cookie to the post, the tune back left over the room, and from the shelf one long leap with the leaf across everything he has just climbed.
**Room 5 asks little.** It is the breath between two hard rooms and the one flat one. If it bores, its place goes to a better joke, not a longer cloth.

**The rows are written (11:11 AM):** src/game/direct/level59Rooms.ts holds rooms 1 to 6, 9, 10 and 11 on their own pieces; `build59(s, undefined, PIECES_59)` lays them. The whole
level is LAID, both settings, by the makers of the join 0980f5c13 with ENG-W5C 6890597b8's chair rules, and six planted faults are each refused (logs/dropin-laid.txt). Never played.
**Changed from the pictures:** the chair of 9 and 10 stands at 180, not 220: at 220 he is seated on 1 of the 12 places he may stand past it, at 180 on 7 of 19, the ones just past it, where
he comes down and looks up at the door. 9 teaches him to hop over and look; 10 punishes exactly that. 10's ledge is 236 up on Normal, the highest the piece was flown at. 11's door is 357 up.

**The leap is learned first (11:31 AM, the lead's order):** the landing before the empty room is now a gap 330 px across and 60 up over a hollow: more than two jumps carry him, well
inside two jumps and the leaf, petals along its line. A miss is a climb back; the hollow's far wall is 220 up, so there is no way round. Flown in the real engine (skipflight.ts, a full run, the leaf
held): the second jump lands him from 0.07 to 1.0 s after the first, both settings. Everything after it stands 350 px further on and 21 higher than in stairwell.jpg. Room 11's own leap stays at 125 up.
The bots are being taught it (ENG-W5H, by 12:30); until then they will be rescued at both.

## The real rooms are in (12:00 PM, on the third join d5867ccb2)
Every room stands on its own pieces; the stand-ins are gone. 27 of 27 runs reach the last table (every bot, both settings, seeds 1-3), 16 with no rescue (logs/real-rooms-1.txt), with ONE tool line
stood in for (rudeBot.ts:151). Pictures: pics-level/sheet-*.jpg. Found and mended on the way: Easy's start stood 100 px under the ground (the bar guards it now); the last table was cut off by the
world's top; the card stood in front of him.
**TOO EASY, on Normal, seeds 1-3:** the adult loses 0, 0, 1 tries (wanted 2 to 3), and never in room 11, the crux. The kid's and child's losses are all the chair's seat in 9 and 10, over and over in
one spot, and the chair does not start again with its room yet: not a result.
**TOO SHORT:** the adult's runs are 95 to 126 s on Normal and 87 to 93 s on Easy, under 2:00.
**Rough, engine art:** a root with a flat cut foot under ledges that overhang (03, 05); dark slits beside the jelly's column (03); room 5's cupboard is a lump of earth.

## Open
1. **Two flowers (8): FAIR, IT IS IN**, right before room 11. On ENG-W5H's 0.6 s hop: 27 of 27 clean, 24 on the first try (logs/bar-view2-hop06.txt; it was 17). It now
   costs the bots no more than room 7 does, so it is not yet hard. The crux stays room 11's.
2. **Length:** about 1:45 on paper for someone who knows it, UNDER 2:00. Cure without a filler room: the foot, both landings, the way to 9 and the top become real flights of
   stairs with two roads (a bough over, a hollow under), about 4 s each, about 20 s in all, plus the butler's cup at the foot. Still tight: the bots decide.
3. **The turn back left:** the whole stairwell is laid (src/game/direct/level59.ts, plain steps where a piece is missing). 18 of 18 runs reach the table through every room;
   child, middle and expert 10 of 10 with no rescue, kid and adult 8 of 8 rescued (logs/stairwell-whole.txt). With ENG-W5H.
   ENG-WATCH3's levelcost.ts (6e225f4b0, counts a room's miss as a try) names two places where the kid and adult are put past, with the plain stand-ins: room 3, and x 1592, the landing
   where he must go LEFT to the vine and climb. Look at both first at the join. Child, middle and expert take the vine unaided (10 of 10).
4. **The ceiling:** a door out must stand on a floor, so room 6's door is its ledge, and he hops up through the floor above.
5. **The golden post's teeth:** take it and rooms 10 and 11 become one (ENG-W5F's row). Its card must say so.

## Harder as it goes (HARDER.txt, 12-22): the target is kid 5 to 6 lost tries, adult 2 to 3, on Normal; Easy stays a cruise
Now, with the eight stand-ins: no room asks for much, so no number here means anything yet. Room 7 loses nobody a try. That is the fault, not the pass.
| room | lost tries wanted, kid / adult | how it gets there, all data |
|---|---|---|
| 1, 2 | 0 / 0 | as they are: they teach the door |
| 3, 4 | 1 / 0 | 4 is 3 again, mirrored, with the maker's backwards tune: the old rhythm drops him |
| 5 | 0 / 0 | the breath |
| 6 | 1 / 0 | three passes under the spout, the last one ending on the flower |
| 7 | 1 / 0 or 1 | petals at the piece's narrowest (70) and widest apart |
| 8, if it is fair | 1 / 0 or 1 | two flowers, moved to stand before 11 |
| 9, 10 | 0 or 1 / 0 | the joke does it |
| 11 THE CRUX | 2 or 3 / 1 or 2 | the last leap goes from 24 px up to 125 px up, across 274: a run, a second jump and the leaf, about 77% of the best flight there is. Easy keeps 24 px |
**Runs that ask nothing, over 700 px:** the foot, 1,000 px: DONE, its stairs are broken by two gaps over a hollow (nobody is stranded: logs/stairwell-broken-foot.txt); the butler's cup comes with the join. The way from room 7 to room 10, about 1,220 px with the empty room in it:
named story rest one. The top, 1,000 px: story rest two, cut to 5 s.
**The brave way:** the golden post: take it, and 10 and 11 are one room.

**Ruled by the lead, 12-22 11:02 AM:** the difficulty plan and the 125 px last leap: yes. The two flowers stand right before room 11, if fair. In a room a miss costs the try and
never a heart; its own door is the set-back. The kid and adult bots' trouble at the turn back left is their route, not the level (ENG-W5H, ENG-BOTS2): until it is cured
no count from those two is written down as a result.

## The old 5-9
- w5_snail leaves for 5-3, which ships before or with this level (the lead). The defeat-the-spiders goal and Easy's 5 (EASY_GOAL_59) retire with the old level.
- Tests naming it: goalsEasy, firstTimerBot, quotaReach; in gen2 gameReal, game, feel, doubleTaught, pipeline, w5Arena. Also stageSheets, stageClue, pokeyJournal,
  generality.known.json. Each is re-found by property or moved when the level is laid. First lessons, medals and badges: not traced yet.
