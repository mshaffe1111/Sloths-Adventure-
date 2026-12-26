# ENG-W5D, turnover (3:59 PM ET, Sat 12-26): PAUSED by the lead, till they write "go on"
**Last code:** b8e19ca86c0e30954d2f430f8d8581bad7f9cb6a on t-eng-w5d (reports on top of it). No pull request.
- 2ee3051ab72de5326874ade2d0bfcffd53b8e351: 9-8 in paint, petals seen. On Matt's page.
- e8bf7b90402cc747696da9c76db3c839543768bd: 9-8 in its place in the game. **Take this one, not decdf5937**, which leaves two tests red.
- b8e19ca86c0e30954d2f430f8d8581bad7f9cb6a: 9-9 whole in gray, WORK IN PROGRESS, on top of it.

## NEXT, in this order (the lead's orders)
**9-8, READ-1's cures** (their report: t-read-1 at 9328a6c673e0be5fa738e762cb3af240ee672d6f, reference/qa-reports/READ-1/cold-9-8-painted-21555be6f/). None is begun.
1. The shaft's last gate does nothing: he comes up through the end of the floor left of it, the fourth lantern dark. Close it, with a test.
2. Turning back into the spark is never taught: one harmless place before room three where he naturally jumps over it.
3. A lantern touched before the thread is tied says nothing: a wisp or a dull clink, or let it count.
4. Two bounces under the three wicks count as one. The lead's late thumb took 230 s there against 142 s before, so this matters most. (Look first at BEHIND.wick and `comes` in behindHim.ts.)
5. The third gate opens only about 1 s before the spark is there: make it 2 s.
6. Sideways, lanterns light and gates open outside the picture: show what just answered him for a moment, never while he must jump.
7. Green stitches on the cloth in the window, more each time.
8. Room three is room two mirrored: change what it asks, or let it go if the level stays over 2:00.
**And the lead's test:** for every petal, flag and find, nothing opaque is painted over it, one rule for every direct level with its own painted wall. Only 9-8 has such a test so far (behindHimPlay.test.ts, PAINTED OVER NOTHING). One phone picture each way with petals in it is owed to the report.

**Then 9-9** (toy w99: The whole, or a room). Five rooms and a knock: one thing at a time, which two, down the shaft, all three, the door. Sure hand 1:43, late 1:58, child 2:26 to 2:49 headless; late hand on the page 2:04 upright, 2:08 sideways. On paper every room has a way to its end from every state. 28 tests of it green, tsc 0, generality PASS. Open:
- NOT looked at on the page since the last changes (the way out hidden behind the door, things that lie apart, the ground filled).
- Its goal words, Dot's four lines (way.9-9), LEVEL_99 in world9.ts; 9-1's stick for the stand-in; the paint. The cold reader is DIRECT-59.

## The whole suite: NOT finished
On decdf5937 the first 360 of 1,320 files ran: two red, both from 9-8's place, both cured in e8bf7b904 (ascentFair, dressLoad; run again, green). The engine fix ee3d7f4b8 (ENG-W6MUD has it on World 8's tree) was in all of it, and nothing was red because of it. The other 960 files are still to run.

## Not mine, seen on the way
tools/perf/filelist.mjs fails: src/assets/hero/hero-story.webp is on no level's list and not in filelist.nolevel.json. It is so on main b1670be5f too.
