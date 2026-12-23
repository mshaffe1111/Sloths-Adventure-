# DIRECT-64: 6-4 "Low Tide". State, 12-23, 12:12 PM

**State.** The level is in the game's files (`src/game/direct/level64.ts`, its words, goal line, clue, journal) on World 6's base 5a02e1901. Bots play it out and home. Not finished: no test of its own yet, the tests that pin the old 6-4 not yet
re-found, the bar not run.
**Exact next step:** take the next base (jump through mud, mast, footprints, spoon, camera, fish), lay mast, prints and fish, write `directLevel64.test.ts`, start the whole unit suite, then the bar.

## How hard, measured (the shared hand 1.1, 120 crossings each; about)
A sweep of gap and rise (`leaps-by-gap-and-rise.ts.txt`): a flat or a very high leap catches nobody. **150 px across and about 77 px up** catches a child about 3 times in 10 and a grown-up 3 to 5 in 100: he can't decide between one jump and two.
| Puddle | x | Child misses in 100 | Ordinary hand | Easy, child |
|---|---|---|---|---|
| 1 | 3695 | 31 | 5 | 0 |
| 2 | 4185 | 30 | 5 | not run |
| 3 | 5575 | 27 | 3 | not run |
| long one, two roots | 5870 | 33 | 5 | 0 |
| long two, two roots | 6700 | 26 | 4 | 0 |
| last but one | 13,590 | 31 | 5 | not run |
| last | 14,230 | 32 | 5 | not run |
**Added up: a child loses about 3.0 tries on the way out, a grown-up about 0.35.** On the layout just before (gaps of 165) Easy was 0 at all seven. The fish (27 and 38 in 100 for one who never looks) are not in yet.
The planks over the bilge: 0 of 150, they catch nobody. The keel, the dives and the gray: NOT measured, the hand cannot swim.

## The crux
It took a bot 8.7 s; now 12.9 s. The gray wakes once he is past the table, so it swallows the table behind him. It keeps about 560 px behind a steady swimmer: about 5 s of standing still and it has him. The keel stands 130 px out of the water with a
shelf before it. The bots go through the cabins instead, the wreck's other road.

## Bots on this layout (with my patch to the route tool, `tideWay-shut-mud.patch.txt`, ENG-W6TIDE's to take)
6 of 7 home with nobody lifted: adult and kid, Normal, seeds 1 and 2, and kid, Easy, 1: 2:15 to 2:21; expert 1: 2:34. **Expert 2 was lifted on: he had jumped through the stern's undug mud on the way out** and met it shut on the way home.

## Open faults, told to their builders
1. **He jumps into or through undug mud**, 30 to 52 of 80 tries at all seven walls (`jump-into-undug-mud.ts.txt`). ENG-W6MUD, urgent.
2. The route tool plans through a wall he left shut. ENG-W6TIDE, with a patch.
3. A fish inside the sea's stretch is refused. ENG-W6TIDE and ENG-W6A. The row waits in the level as a comment.

## Rough, named (`crux-and-dives.jpg`)
1. The gray's front is an upright olive wall with a soft edge, not gray and not of this evening.
2. Dark straight-edged strips under hanging wood (ENG-W6TIDE is on them).
3. **Dot says "The water's watching. Don't give it anything to talk about." when he is hurt.** She sits on the door, 5000 px away. It is World 6's general line for a hurt, levels 1 to 5 (wayside.ts). The lead's to rule.
4. One gray stump where the mast's nest will be. No table, chair, prints or spoon yet.
5. In the stills I set him down from place to place, so "You dig" and "That's mud" show on the way home. The lines get their own trace.
