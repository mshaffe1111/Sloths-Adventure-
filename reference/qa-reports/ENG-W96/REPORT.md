# 9-6 Ash Fields, whole, in gray (ENG-W9HEAT), Sat 12-26

`python3 tools/testlink/build.py --toy w96` (the switch, top left, opens it at any of its places), or `?fixture=w96` (stage 9-96). Rule: src/game/mudCoat.ts. Level: src/game/direct/level96.ts. Main b1670be5f is in it. In no world's list yet.

**Little ones grab, big ones ask, and one of them follows. To stay beside somebody with the coat IS giving.**

## What I do not trust, worst first
1. **Whether place 4 is found:** he trots after the coat, and lies down where he gets it. Nobody is stuck, but whether a child then thinks "I lead him" only a child can say.
2. **Whether place 5 is found:** till then a greedy one is to be hopped over. Here nobody sits under the ledge, and he is to let them have it. Who is robbed sees it by himself (the robber trots to the wall and lies down there); who hops over both stands at a bare wall with his coat, and has to go back.
3. **A child still needs over three minutes on the page:** 3:13 to 3:24 (it was 3:21 to 3:33). Without a page it is 2:20 to 2:47 on Normal, 2:07 to 3:00 on Easy.
4. **The hand that knows needs 94 s, as before:** the new ways up are no slower than the old one, so they gave it no seconds.
5. Seven of the ten climbs are still a hop on a sleeper's back.
6. The coat in his paw, the shorts, the tail, the lift: all stand-ins. The top one of the pile is a tall bundle, not yet a cat curled up. No real phone, nobody has heard it.

## Three other ways up (the lead, Saturday 2:09 PM)
| place | whom has he helped | how that one helps him |
|---|---|---|
| 5 let them | two greedy little ones | whoever has a coat trots to the wall and lies down, the second on top of the first. That ledge is 258 high: from one of them no jump gets there, from both one does, with an early second hop or a late one |
| 7 up to him | a big one up on the ledge, a paw hanging down | Pokey holds the coat up to him; he falls asleep up there, and his tail comes down: a climb |
| 8 for somebody else | the tired little one | the big one, who has no coat himself, cups his paws and lifts Pokey up. (Bring him a coat too, and he sleeps, and is a step like the others) |

**A rule I changed:** a stop of a second beside the one who follows laid him down in the wrong place, in one play six times over. Once fresh mud has woken him there, away from the wall he takes it only after twice as long. At the wall it is as before.

## The places, each a new question
| | question | what is new |
|---|---|---|
| 1 give | will you stay with him? | a shy big one under a ledge |
| 2 keep it | can you keep it? | a greedy little one on the way: hop |
| 3 to whom | who gets it? | two big ones: over the shelf with petals, or low and long |
| 4 where | where does he lie down? | he follows the coat |
| 5 let them | what if they have it? | the robbers are the stairs |
| 6 past a robber | two things at once | lead him, and hop |
| 7 up to him | how do you give it to somebody up there? | hold it up; his tail; then mud up the tail, past a greedy one, to the next big one |
| 8 for somebody else | who needs it more? | the tired little one; the big one hands it on, or smiles when Pokey does it; then he lifts him |
| 9 all of it | | one puddle, a greedy one, one who follows and has a tired one beside him, the ledge |
| 10 the end | | the paw, mud on his head, a cloud |

## The lead's and SCOUT-W7's points of Saturday
- **Not only standing gives:** 0.8 s standing, 1 s pushing on the spot, a hop beside him the moment he lands. Going by, or a leap that comes down beside him, gives nothing.
- **The coat goes to the little one:** the big one looks over to him and smiles, a paw on his heart, then at Pokey; he is not sad till Pokey has walked off.
- **He who follows never goes where Pokey cannot get out:** his way lies on one floor, with its mud, and a level that says otherwise does not build. By the end of his way he shuffles up to the wall, so no pocket is left.

## Found on the way
- A child could put the follower to sleep in the wrong place and stood at the wall for ever. Now fresh mud that goes by, or stands on his back, wakes him.
- He trotted so close that any short stop gave him the coat. Now he keeps 146 px off, and comes near when Pokey has stood for 0.7 s.
- Hopping at the ledge beside the big one did not count: the hop was too high for the check. It does now, and it is tested.

## Measured, without a page (five plays each for child and late), all to the door
| thumb | Normal | hearts | Easy | hearts |
|---|---|---|---|---|
| has understood | 94 s | 0 | 95 s | 0 |
| kind (the tired one first) | 96 s | 0 | 96 s | 0 |
| late | 106 to 115 s | 0 | 101 to 119 s | 0 |
| child | 140 to 167 s | 0 to 3 | 127 to 180 s | 0 |
| holds right | 146 s | 0 | 147 s | 0 |

## Measured on the built page, a finger on the glass, upright and sideways, fourteen plays, all to the door
| thumb | Normal | hearts | Easy | hearts |
|---|---|---|---|---|
| has understood | 98 and 100 s | 0 | not on the page | |
| kind | 100 and 110 s | 0 | not on the page | |
| late | 154 and 155 s | 0 | not on the page | |
| child | 193 and 195 s | 2 and 2 | 195 and 204 s | 0 |
| holds right | 149 and 152 s | 0 | 151 and 155 s | 0 |

A robbed Pokey has new mud and stands there again within 8 s, reckoned at a run (a test).

## Tests, on 35064cda1 (the code has not changed since)
- 9-6's own, its thumbs, the heat, piece hook and sounds, the CI list, Easy's hearts: 88 of 88. levels.test.ts, every direct level, sound, hero, the link's own: 754 of 754. tsc, the generality check.
- Each new way was broken on purpose, seven faults: six turned their own test red. The seventh (the lift no longer telling the engine it holds him) did not: no test sees that one.
- Not run: the full list, the draw check, the lock against main.
