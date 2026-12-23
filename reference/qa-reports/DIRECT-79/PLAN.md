# 7-9 "THE GOLEM'S HALL": the plan (DIRECT-54, Wed 12-23). WAITING FOR THE LEAD'S GO

Picture: `halls.png`. Read: plan-79, w7-face, w7-old's 7-9 with its ruling, plan-75. Looked at and read the code of SCOUT-W7's two gray pages (`w7-four-page`, `w7-order-page`); my keys did not reach the second one, so what it does is REPORTED by their runs.
**CHECKED** = a search or model of mine ran it today (`models/`). **GUESS** = nobody has. No thumb has touched halls 5 and 7.

## The one picture a child tells a friend about
**"Everybody on his arm! And then he held his own hand!"**

## The rule, and it is the lead's: HOLD HANDS
All four on a piece, standing: it goes.
1. **Air under it: down a floor.** There it feels for a hand beside it: the wall's, or another piece's. A hand: it stays, and it is floor now.
2. **No hand: it closes on air, twice, and carries everybody back up.** Nothing is lost.
3. **Plain floor under it: it pushes itself up a floor, and takes everybody along.** NEW, mine, and it is the turn. He has been trying to get up for three weeks; now somebody is standing on him when he tries.

What a piece lands on goes along with it. A piece goes again only when somebody has stepped off or hopped: **one hop from Pokey means "again!"**

**Why the push.** With holding hands alone nothing can ever be in the wrong place: every ride that holds is a right one, and looking for the hand is the whole question. That is a lovely room, and SCOUT-W7's two rooms are the best of it. But it doesn't get harder with more pieces: the best hand-only hall I found, six pieces, is through in 11 rides pressing at random. With the push, a ride can be undone and a floor can be taken away again, and the same size of hall wants 80 (both CHECKED). It also saves the ramp and the five-second walk back up.

## Hall by hall (each 660 px wide, floors 200 apart, going DOWN inside the tower he has just walked round)
A "try" here is a ride that brought them nowhere. Quick hand; child / grown-up; all GUESS.
| | s | tries | What happens | While the others arrive |
|---|---|---|---|---|
| **1 Three hats** | 12 | 0 | He walks past three sentries. A moment later three hats go up and they fall in behind him, late and in step. Floor to run up and down on (the laugh) | that IS the joke |
| **2 An arm, then a foot** | 26 | 1/0 | The arm: walls both sides, four fingers, down it goes, and a hand comes out of the wall and takes it. The foot: its far end is open, so he has to stand near the edge. Beyond it a hole one hop wide with a petal: he can, they can't. **Three hats go up at the edge, and nobody moves.** That is how he learns the line can be cut | hop for a petal; go nearer the edge |
| **3 Hold hands** | 29 | 2/1 | SCOUT-W7's room. Three in a row, one hand on the far wall: the far one first | a petal over each piece |
| **4 The sleeper** | 16 | 1/0 | One has nodded off standing. Three toes are up, one hangs. He goes back for him. Once in the level, never again. FLAG | he is the one who walks |
| **5 The push** (THE TURN) | 24 | 1/0.5 | C goes down and holds on to B. The way on is B, and B has floor under it: they all go UP, and up there is A, which was over a hole before. Then A, three floors in one go, each landing a deep note lower: the best three seconds in the hall | the hand is feeling its way down, and he sees it |
| **6 Both walls** | 22 | 1/0.5 | SCOUT-W7's second room: the ends in either order, the middle last, two hands at once. FLAG | |
| **7 The whole of him** | 34 | 3/1 | Six pieces, five floors, four rides: A, B, C, A. Each lays the floor or the hand that the next one needs. **With the last ride he lies there hand in hand from wall to wall.** Nobody says anything | he is looking for the next one |
| **8 The brow** | 14 | 0 | see below | the furrows go smooth, one by one |

**In all** 2:57 for a quick hand, five to six minutes for a child.

## The honest number
**It is not a level that costs hearts.** I count 9 lost rides for a child and 3 for a grown-up, which is the 8 to 9 / 3 to 4 you asked for, *if a lost ride counts as a try.* In hearts it is perhaps 1 and 0: only for falling past an edge after a petal, and none on Easy. A wrong ride costs 3 to 7 s and says at once why. So it is the hardest level for the head and one of the gentlest for the thumb. If the world needs a spike of hearts before the boss, it should be 7-8's hard storey, not a chase in here.
Easy: the same halls; the right piece's hand is already open and waves a little.

## The hard hall, in numbers (CHECKED)
- 38 places the hall can be in, **none of them a dead end**. Pressing at random: 80 rides, the middle of 200 runs.
- On the right way there is one wrong ride on offer at each of the three middle steps, and it costs that ride and one back.
- That is not much choice, and it is on purpose: the picture is big, and a child has five floors to read. A second hall with 87 places is in `models/halls.py` if this one is too easy in the hand.
- **Room to stand:** the four want 3 x 32 px behind him, shoulder to shoulder (the toy has 44). On a piece 190 wide that leaves him 70 px to stand in; with 44 it would be 34, too fine for a thumb.

## The last 20 seconds
Hall 7's last ride: hand in hand, wall to wall. Out by the door, one floor on, and the biggest piece of all lies across the whole hall. "THAT'S THE FACE! From the TREE!" Everybody on: four furrows go smooth. It goes down, past his own hands and feet, which slide in behind it from both sides, foot, knee, belt, chest, hand, each a note lower, and there he sits, whole. It opens its eyes. GOOD. The sentence lights along the wall. There is a crack in the floor. Three hats go up, and stay up there.
No walk: he rides it.

## What each phone sees
Upright: a hall whole, five floors and all, with Pokey 51 px (79 as a rule, 62 in the toy). Sideways the view is 540 high, under three floors: the view goes with him, and hall 7 is first shown once from top to bottom, 2 s, at the flag. In halls 3 and 6 nothing he needs is more than one floor away. **Hall 7 sideways is the weak place of this plan:** what he needs next can be two floors down.

## The engine
| | Piece | Size |
|---|---|---|
| A | **A piece that counts who is on it, goes, feels for a hand, comes back or stays, pushes up; knocks on** | M, 4 h. The heart: first |
| B | **Three who follow:** late, in step, stop at an edge, never hop, shoulder to shoulder when he stands | M, 3 h (7-5's sentries by then) |
| C | The hall as data and its check: every place it can be in, none dead (`models/both.py` is that check, small) | S, 1 h |
| D | One nods off and is fetched | S |
| E | The view: a hall whole upright, the look down sideways | S, look at what 4-9's look down gives |
| F | The body coming together, 3 s, a picture | S-M |
| G | Bots: one that thinks (C's search) and one that presses at random | M |
| H | Art: pieces a child can name (hand, foot, knee, belt, chest, brow), a wall that holds out a hand | the lead's |

## What would prove it wrong, and for you to decide
- A child who doesn't see why a piece came back up. The gray pages can tell: try 3, then 5, then 7.
- A child who stops noticing the three. Then hall 4 has failed, not the rule.
1. **The push:** may I have it as the turn? Without it hall 5 goes, and hall 7 becomes a third room of holding hands, prettier than it is hard.
2. **A lost ride counts as a try:** yes or no? If only hearts count, this level is a 1.
