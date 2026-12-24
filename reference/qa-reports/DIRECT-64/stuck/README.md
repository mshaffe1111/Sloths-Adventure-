# Is there a place he cannot get out of? (DIRECT-64, from 12-24)

The tool: `npx tsx tools/engine/stuckcheck.ts <level> [normal|easy] [--secs 60] [--json file]`; what it counts stands at its head. Its two yardsticks: 6-7 of main 406ed7d66 (a pit, no way out) and of 1d175cce9 (its first cure: from the pit's ends hardly a way out).
`tools/`: at.ts (what stands round a place), fresh.ts (a fresh game played wild from a place), ends.ts (a child's tries from both ends of a floor), root68.ts, cellar67full.ts, window78.ts, page78.mjs (one place each).

## World 6, main 406ed7d66, Normal and Easy

| Level | Named | Stood in |
|---|---|---|
| 6-7 | the pit after the first raft, x 5,436 to 5,551, y 1,500 | REAL, on the page, both settings. Cured: dec7e1748f on live main (0.10.23), read there again whole on both settings: nothing |
| 6-1 | x 6,357 to 6,387 and 6,273 to 6,312, y 1,628; x 23,278 to 23,333, y 1,576 (Easy) | no: to the right he is out in 3 to 19 s |
| 6-4 | three dips in the mud, x 8,746 to 10,126 | no: from every end out in 1 to 6 s |
| 6-6 | x 1,060 to 1,440, y 860 | no: 26 plain moves lead out |
| 6-7 | the cellar's root rooms (Easy) | no: under the root; full of water, swum out of in 5 to 14 s |
| 6-8 | between the pale root's stumps, x 1,110 to 1,550, y 2,054 | no: under the root to the right, 3 to 7 s |
| 6-9 | x 16,557 to 16,694, y 928 | no: to the left, 4 s |
| 6-2, 6-3, 6-5, 6-10 | nothing | |

That table was made with the first finder, which did not try floors from their ends. **Again with today's, whole (12-24, `w6-main-406ed7d66-whole/`): every place of all ten levels tried on both settings, 360 to 785
places each (6-10: the foot of its fight only, 50 and 54). The pit in 6-7 is still the only place he cannot leave.** 6-4's dips, 6-6 and 6-7 at y 1,980 were tried from both ends and the middle: out in 0.6 to 3 s.
6-8 Normal, between the pale root's stumps: no hop leads out (the sides are 200 high, his is about 170); the way is DOWN, under the root, in 3 to 7 s to the right. That is what the root is for; on Easy a hop does it too.
Walls he can slip into from below, listed as "skips" and none of them one: 6-1's stone steps (he lands inside a step's end and walks out), 6-7 x 10,464 (from the right back to the left, where he came from),
6-8 Easy x 1,284 (the same way up as beside it).

## World 5, main 406ed7d66, Normal and Easy (12-24, `w5-main-406ed7d66-whole/`)

**No place found that he cannot leave, in any of the ten.** Every place found was tried, 446 to 1,237 places a level and setting, all with today's finder. Three were tried by hand on the engine as a child would
(5-3 Easy x 10,512; 5-5 Normal x 4,620 to 4,960 and x 14,583 to 14,963): out in 0.6 to 2.5 s. No wall he can rise through skips anything.
NOT TRIED: single spots in 5-6 (22 on Easy, 24 on Normal) and 5-7 (12 and 10) where a stone stands once the pieces are back on their marks; 5-10's fight (51 and 55 places round it only).
(A first round this morning, with the first finder, named 36 places; none of them held him.)

## Worlds 4 to 1, main 406ed7d66, Normal and Easy (12-24, `w4-to-1-main-406ed7d66/`)

Every place found was tried in 39 of the 40 levels. **ONE REAL: 4-9 on Easy, four times (`../4-9-shaft/`), cured on this branch.** Worlds 3, 2 and 1: nothing.

| Level | Named | What it is |
|---|---|---|
| 4-9 | x 13,083, 19,115, 25,146, 31,178 (Easy) | REAL: the shaft between a door's two walls |
| 3-8 | x 11,554 to 12,030, y 2,290 | no: nobody comes there but through its gate, and that stays open behind him (two real runs: Left held, he walks out) |
| 4-5 | x 9,820 to 10,920, y 3,100 | the road itself: the pit with the net, the knot and the second net. The first-time player got through the whole level without any help in 4 of 16 runs with the thumb taken from it, so through here too; from the right he falls in at its net again. Its other three (y 4,200): out to a flag in 4 to 27 s |
| 4-8 | x 13,470 to 14,480, y 1,160 | the road itself: the guard, the lookout and the vine behind him (x 14,450). The first-time player got through the whole level without any help in 6 of 16 such runs |
| 4-10 | NOT SEARCHED | the fight ended by itself during the search |

NOT ASKED FURTHER: 4-5 and 4-8 with every order of nets, fruit and monkeys. The fights in 1-10, 2-10, 3-10: 31 to 54 places round them only. Each generated level was read in ONE layout, the first.
Walls he can slip into, listed as "skips": 2-6 Easy and 2-7, one place each, both from the right back to the left.

## Worlds 1 to 3, three more layouts, live main 1d238af0b5f45d2620a97f084ad1aaf0f6ebb359 (0.10.23), Normal and Easy (12-24, 5:42 to 6:39 PM; `w1-to-3-layouts-1d238af0b/`)

Layouts 2, 3 and 4 of the 19 levels that change with the layout (1-1 to 1-9, 2-1 to 2-9, 3-1; the other 11 are the same in every layout): 114 of 114 searches whole, **nothing he does not get out of.** With layout 1
above, four layouts of each; Play draws from more than four.
Walls he can slip into from below, on every layout, all from the right back to the left and out of each again: 2-4 Easy, 2-6 Easy, 2-7.

## World 7, the tree t-eng-w6a at 52fb9dbef1e060f3d8f608e96005dd70b998fa18, Normal and Easy (12-24, today's finder; `w7-52fb9dbef/`)

**No place found that he cannot leave. No wall found that he can rise through and so skip a lesson, a flag or a locked door.** For what was searched, and that is not everything:

| Level | Searched | Named | What it is |
|---|---|---|---|
| 7-1, 7-2, 7-5, 7-7 | the whole length, 300 to 1,300 places each | nothing | |
| 7-3 | the whole length, 107 places | x 3,794 to 3,964, y 1,220 | no: his own chair always stands in that shaft as a floor when he is there |
| 7-4 | the whole length, 250 places | the bottom room, y 7,985; x 5,507 to 5,513, y 572 | no: the palms and the vine come by themselves (DIRECT-58's test); the other: out to the left in 4 s |
| 7-8 | the whole tower, 217 and 315 places | the shaft's floors | Easy no: eight wild runs of a minute from y 5,725 all went on to other floors, up or down. Normal, y 1,530 to 2,240: closed on both sides till his friend answers a call; the finder does not call him, so that room is NOT TRIED here |
| 7-6 | **only from x 10,400 on and the flags before it** | x 10,561 to 10,746, y 2,540 | no: a rock he digs through stands right of it, his flag left of it; the finder does not dig |
| 7-9 | **only the first hall and the brow (42 places)** | nothing | halls 2 to 8 NOT TRIED: he gets on by rides with the three |
| 7-10 | the foot of the last fight only (29 places) | nothing | the fight itself NOT TRIED |

Walls he can rise into from below: two were listed as "skips", neither is one. 7-1 Easy, x 14,017 to 14,043: from the right back to the left, where he came from. 7-2 Easy, x 5,055 to 5,267:
from beside flag x 5,101 he can hop on to the carved slab in the tower's doorway (y 6,632) while standing inside the wall over it; he walks off it again to the left, and the way on is the door under it.
In 50 of 2,052 hops on the engine, none on Normal; eight tries on the page did not do it (I put him down a step too far out). On the page he stands before the slab's wall and it looks like a ledge.

`tools/walk.ts`, `tools/wild.ts`: one place held one way, or played wild for a minute.

`tools/stuckplay.ts` (the level's own hand plays it whole, another thumb takes the pad every few seconds) and `tools/stuckbot.ts` (the same with the first-time player, for 7-8 and 7-3): for places
stuckcheck cannot come to. They need tools/inspect/wayHands.ts, which is in t-eng-w6a and not on this branch: copy them into tools/engine there. Results for World 7 follow.

## World 7 again, where the finder could not go (12-24, on t-eng-w6a at ca0a30f00f4d3f1a95e5b0e86e9258440adf37f5; `w7-play-ca0a30f00/`)

Nobody is put anywhere: the level's own hand (or its bot) plays from the first step, and another thumb takes the pad every few seconds for 3 to 9 s: runs one way with double jumps, stands, goes down, does anything.
**No place found that he cannot leave.**

| Level | Runs, both settings | Thumb taken | Came to the door |
|---|---|---|---|
| 7-9, all halls and the brow | 150 | 2,261 | 150 |
| 7-6, all its digs | 144 | 2,525 | 144. Ten times its hand hung on a root and did nothing; any thumb got him out all ten times, in 2 to 8 minutes |
| 7-8, the room at y 1,530 to 2,240 with the rest | 54 (the first-time player, grown and child) | 994 | 54, never helped on |
| 7-4 | 48 | 691 | 48 |
| 7-5 | 72 (Normal 48, Easy 24) | 1,228 | 72 |
| 7-3 | 24 (its bot) | 779 | all, but 14 only after the bot had helped itself on: it dithers at the foot of the last ladder and falls back at the ten. From there any thumb alone, 12 times of 12, was up on the last road in 15 to 168 s |

7-3's shaft (x 3,794 to 3,964, y 1,220): looked at on eight real runs (`tools/drop73.ts`): his own chair waits at y 689 and goes down with him to y 1,000, level with the road, never lower. Its foot at y 1,220
is not to be reached in play.
NOTHING LEARNED this way of 7-1, 7-2 and 7-7: their hands stop when they are thrown off their way. Those three were searched whole by the finder (above). 7-10's fight: DIRECT-65's.
A first count of 7-5 Normal (16 of 24 not home) was the tool's: RealPlay has no way back from a life lost, he fell on for ever. Hearts are filled up now.

### 7-6's ten holds: what ONE plain thing does there (the lead's question, 12-24; ca0a30f00; `w7-play-ca0a30f00/7-6-ten-holds.txt`)

He hangs on a wall he dug. Seven thumbs, each held 20 s: right, left, up, up and right, double jumps right, double jumps left, down.
- A sideways push alone does NOTHING, either way, in eight of the ten; in the other two (seed 16) the push away from the wall lets go, the push at it does nothing.
- Up moves him at once in eight of the ten; in five of those (x 13,368) he is up on the sill in 2 to 4 s, in a sixth (x 12,780, up and right) within 14 s.
- Two real corners: **seed 16, both settings, x 13,368, y 3,466** (up, right, up-right, jumps right all dead; left, down, jumps left work) and **seed 7 Normal, x 6,714** (up as far as y 2,206, then up, right, jumps right all dead).
Run one: `stuckplay.ts 7-6 normal --every 9 --seed 16 --thumb ur`.

### After ENG-W7DIG's cure, 376cf9239850d669ea86e6ecba6be0095d2069f1 (12-24, 4:45 PM; `7-6-holds/`)

- The 144 runs again: 144 at the door, thumb taken 2,534 times. Six times the hand still hung on a wall and did nothing for a minute (it only pushes right).
- At each of those six one plain thumb gets him on: up and right, or jumps right, 1 to 14 s. No dead corner is left at any of them.
- **Every hold asked** (`stuckplay.ts 7-6 normal --every 9 --holds`: on a wall, every few seconds, right, up, up and right, jumps right, 1.5 s each): **0 dead of 2,590.** The same question on ca0a30f00: 72 dead of 2,556,
  at eight walls (x 3,854, 5,114, 6,074, 6,394, 6,714, 7,034, 12,408, 13,368). In that round 3 runs of 144 did not come home: the hand's own clock ran out at the last wall; nothing was dead there.
- What stays, and is the lead's rule: a push away from a wall, alone, half way up it, does not let go. A push at the wall in the low corner (x 13,368, y 3,466) does nothing either; up does.

### f4a626025 (ENG-W7DIG, a fresh push up under his own roof): this tool cannot see it

`--holds` now asks under roofs too (it had asked on walls only). The four plain thumbs: 0 dead of 2,961 holds, 475 of them under roofs. Up ALONE: 62 of 396 roof holds and 26 of 2,841 wall holds do not move him, most
under the last hall's roof (y 2,770). All these numbers are THE SAME on 376cf9239 and on f4a626025: the change is about how a finger that lifts and pushes again is read, and this tool holds a direction. Their own test
(climbPush.test.ts) or a finger on the page is what shows it.
