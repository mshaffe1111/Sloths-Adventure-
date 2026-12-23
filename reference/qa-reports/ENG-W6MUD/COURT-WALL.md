# The court's wall (7-3), a gray toy (ENG-W6MUD, 12-23)

**What it is:** five by five blocks behind him, every one with its eyes shut. He fills five chairs in the carving beside it and steps out; one breath, and five of the blocks open their eyes and slide out as seats, one after another, **in the order he filled them**: first one in, first one up.
**Play it:** `python3 tools/testlink/build.py --toy court` makes one page (tools/testlink/dist-toy-court); in a dev build `#fixture=court` or `__play('7-85')`. The switch, top left: he fills the chairs himself, or a ready order; Normal or Easy.
**Look:** `court-first-climb.jpg`, `court-last-climb.jpg` (upright and sideways).

## The rule, and its row
| `way` | What the chairs do | In 7-3 |
|---|---|---|
| `stay` | come out one after another, a quarter of a second apart, a breath after the carving is done; stay | first climb |
| `leave` | all out; each goes a breath after he treads on it | second climb |
| `call` | only the first two are out (Easy: three). He treads on one: its own goes a breath later, and in that same breath the next but one has come out (Easy: next but two). Its eyes open in its block the moment it is called | the last climb |

`courts: [{ id: 'last', x: 2600, floor: 1360, way: 'call', lists: [0, 1] }]` in a beat. `x` the middle of the middle column; `floor` the top of the doorstep, which the level lays itself, 100 wide or more. `lists`: which order each flight is, 0 the first carving he finishes on the level, 1 the second. A flight is 360 high; its sill is laid here.
Keep 152 px clear on both sides of `x`, up to 100 over the top: a terrace may run on from the last sill as a ledge under 50 thick. `courtFaults` says so in words.
A line may wait on `court:<id>:out` (the chairs are all out for the first time): that is p73order's moment.
He is given the whole wall in the picture while they come out, both ways up. A wall told its order while he is over 700 px off is simply out when he comes.
A flight is whole again when he stands on the ledge under it, and after a lost life. A dig's squares are no order: a level may have both.

## Counted
| What | Result |
|---|---|
| All 120 orders, first climb, sure hand | 120 of 120 up (courtWall.test) |
| Three hands, three orders, both settings, three walls, 60 plays each: 3,240 climbs | every one up (`logs/court-hand.txt`) |
| Off the wall, last climb, Normal, a play | sure 0.02 to 0.07, ordinary 0.07 to 0.13, child 0.05 to 0.20 (SCOUT-W7's model: 0 / 0.1 / 0.2) |
| Time up | first climb 7 to 9 s; the last 17 to 19 s, Easy 15 to 18 |
| The longest he stood and waited for a chair, last climb | 1.3 s, on a chair that has 0.7 left |
| On the built page, touch, both ways up | the five come out, he stands on the first, no page error (`tools/testlink/courtplay.mjs`) |

**What the hand cannot say:** it knows the rule. Whether a child says "I put him in his chair and climbed up him" is for a person to see.

## Three things to know
1. **On the widest orders he can pass a chair by.** From the first chair on the far side a double jump (184 up) reaches the third over it. On the first two walls that is a short cut of a second. On the last it gains nothing: the chair two up is not there yet.
2. **The last climb is fair, perhaps kind.** A hand that waits hardly ever falls. What it costs him is finding that out. If the lead wants it harder, the one number is the breath.
3. **The chairs carry one plain face.** The animal he put there goes on the back when the art comes: the piece knows the column and the place in his order, not yet which animal.
