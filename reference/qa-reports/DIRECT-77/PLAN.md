# 7-7 "HEAVY SLEEPER", with edges: the plan (DIRECT-54, Wed 12-23). Paper; ENG-W6HERD builds rooms 1 and 2 in gray

**Ruled by the lead, 3:29 and 3:43 PM:** he LEANS, with his whole body; he can't pull; off an edge a stone lies a floor lower and never comes up. The question of every room: *which one, and off which edge?* The catch comes once, near the end. A wrong promise undoes THAT ROW, not the room. Kept from SCOUT-W7's plan (PLAN-77, t-w7-scout): no hearts, the arms, the bear, the face in the tree, the laugh (at once on Easy, after 4 s on Normal).
**Ruled 4:17 PM: 7-7 is OUTSIDE.** No walls left and right and no frame: ruins on a slope in gold light, the valley behind. Where the solver needs a wall (the sides of every room) stands a tree trunk or a tall stone. The first thing and the last (the hand; the slope and the arms) at the usual size, Pokey 79; the view opens for the rooms.
Pictures: `rooms.png`, `end.png`. The rooms in px: `rooms.json`. **CHECKED** = my solver says so (`models/lev.py`, answers in `rooms.txt`). **SUM** = reckoned. All else is a GUESS; nobody has played it.

## The one thing a child says
**"You can't get him back up! So think FIRST!"** And at the end nothing, because it is quiet.

## The rule, in three lines he can see
He puts his shoulder to it: one eye opens, a breath, and it rolls as long as he leans. Let go, and it settles. Off an edge it drops straight down and sleeps on. Where it lies it is a floor. Where it can't be right any more, it wakes, laughs, and trundles back to where it lay before that push.

**After a wrong push:** one breath (2.0 s, Easy 2.5), then the laugh (ruled 5:08 PM; it replaces the 4 s and Easy's laugh at once). **The right one stirs** (ruled 5:14 PM, one rule for 7-3, 7-7 and 7-9): after two wrong pushes in the same place, Easy after one, the stone that is next opens one eye and looks toward its edge. Which one, from every place: `next.json`.

## Room by room (each drops into the next: the hollow opens under him, and Pokey jumps after)
| | rows | s, quick / child (SUM) | rows lost, child / grown-up (SUM, made-up hands) | The one new thought | What a child tries first |
|---|---|---|---|---|---|
| **In** | 1 | 8 / 12 | - | The great hand lies in gold light, the little one asleep in it. He leans it off the fingers | - |
| **1 Two edges** | 2 | 8 / 13 | 0.5 / 0.2 | It never comes up again. Nobody is kept from the wrong edge: **that laugh is the lesson** | right, he walks that way |
| **2 A floor** | 3 | 14 / 22 | 0.8 / 0.3 | The hole swallows the little one. The big one is a floor | the little one first |
| **3 On his back** THE TURN | 4 | 20 / 29 | 1.3 / 0.4 | **The big one isn't for the little one. He is for POKEY to stand on** | the little one straight after the big one |
| **4 He goes alone** | 3 | 12 / 19 | 0.5 / 0.2 | Three floors, two edges on each, no help | right: the short way down |
| **Rest** | 0-1 | 12 / 18 | - | The valley, and the old tree with the face, asleep. The bear on a shelf 240 up: a big one off the left edge, and he reaches it. Or he walks by. FLAG | - |
| **5 The whole road** | 5 | 23 / 35 | 1.3 / 0.4 | Room 4 again, with company: the big one goes the road before him, into the hole | the little one after the first push, before the hole is filled |
| **6 The other way** HARD | 5 | 20 / 32 | 1.3 / 0.4 | The second big one goes off the OTHER edge and rolls all the way back over the first | the near big one off its near edge, before the hole is filled |
| **The slope** | 1 | 8 / 11 | 0.5 / 0.2 (GUESS) | He leans, and there is nothing to lean on: **flat on his nose.** The little one trundles off down four steps, asleep. Over it, past it, and BE THERE | he lies there and looks |
| **The arms** | 1 | 14 / 16 | 0 | below | - |

**PLAYED, 5:04 PM (`rooms-played/README.md`): the climbing was missing in these sums.** With it the rooms take about 164 s for a sure hand and 175 for a child, the whole level **about 3:40 and 4:15**, lost pushes on top. No padding.
CHECKED: every room can be done, every one has wrong rows on the way, and without any one of its big ones it can't be done. Rooms 1 to 5 have one shortest way, room 6 two.

## The last half minute
**The slope comes right before the arms, nothing in between** (SCOUT-W7's wish, and it is right: the arms only mean something if somebody had to be there a moment ago). He catches it: it bumps against his feet and sleeps on. Behind his feet is an open hole. He has 1.7 s to spare, a child 1.4 (Easy 2.5 and 2.2; SUM). Too late: into the hole, a laugh, and it sits at the top again.
Then once more. The gold goes red, the floor falls away a little, it rolls by itself, and he runs ahead, as he just has. **And there is no room for him.** A hollow, worn smooth, in two great arms. Somebody is there already. It rolls in. Everything holds still, 2.0 s. The arms close. No sound. Then the voice, very low: NOT.

## Nothing idle over 4 s
He is the one who pushes, so his thumb is always on something. The longest hold is 3.4 s, breath and row together (SUM); no 5 s of "right" on flat floor any more. The little one knows him after room 1, so from then on it is the short breath with the yawn.
**The honest number:** of 24 rows 34 s are leaning against a sleeper. If a held thumb counts as "nothing to do", that is about a fifth of the level, just at the limit. **Ruled 3:46 PM: a held thumb is not "nothing", but the second breath goes from 1.2 to 0.9 s all the same**, because waiting is what grows old, not pushing. That takes about 5 s off the sums here.

## For the engine
| What | First room | State |
|---|---|---|
| Drops square at any edge, sleeps on, is a floor there; left like right | 1 | ENG-W6HERD, being built |
| Settles at the nearest cell (80) when he lets go | 1 | asked for |
| He stands under a ledge (200 px of air) and leans there, away from it and back under | 1 | asked for |
| "Can't be done any more": `keeps` in `rooms.json` holds every arrangement that still can | 1 | the table is there |
| **The 4 s on Normal have a hole** (found by SCOUT-W7): in that time he could push a second stone, and one row back would not be enough. So **if he leans on any stone in those 4 s, the laugh comes at once** | 2 | S |
| The hollow that opens and lets him drop into the next room | 1 | a wall that opens will do in gray |
| One room whole on the screen, upright 640 wide, never smaller. Sideways rooms 4 and 6 (800 high) draw back before each choice, as in 7-9: he is about 41 px there, 30 on the lowest phone (REPORTED, SCOUT-W7) | 4 | as 7-9 |
| He falls on his nose; the stone rolls by itself; stops at his feet (the catch, HAVE in the toy) | slope | S-M |
| The arms wait, and close | arms | M, art |
| A test player who leans, and reads `rooms.json` | before any count | M |

## Where it is weak
- **The whole road was seven pushes and took a minute when it was played;** it is five now and stands fifth, the harder one last (the lead, 3:46 PM: without asking).
- **After a wrong push:** 4 s of nothing and then the laugh are 8 s in all. Asked of the lead: one breath, 2.0 s, instead of 4.
- **The hollow must be the better joke of the two:** he rolls in, turns over once, sinks with a long out-breath, and with that breath the wall goes down.
- **What would prove it wrong:** a child who laughs with the stone and then does the same again. Then the laugh is the prize and not the lesson; so it must be a better joke to see him sink into the hollow. Try rooms 1 and 2 for that.
