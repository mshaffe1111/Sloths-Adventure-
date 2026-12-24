# 7-8 in gray (DIRECT-56)

**TAKE COMMITS, NEVER THIS BRANCH'S HEAD.** `t-direct-56` keeps my work; its newest tree is World 7's base with my reports, and that base does not hold 6-7's last cures yet. Merging the head would take them out again.

## His friend remembers 7-5 (12-23, 10:14 PM ET)

Commit `043a5efd037456291819e7a878915ceac8318e48`, on `7b49d351d` (it holds the storeys too). Whoever was thanked in 7-5 finds him awake, and he goes in with no knock (`THANKED=1` in `fly78.mts`). 40 plays each: all home both ways. Awake, nobody waits more than 1.2 s at the foot; asleep it is still 4.3 s, 4.8 on Easy. ENG-W6BASKET is shortening that.

## The foot and storeys 1 to 4 (12-23, about 10:10 PM ET)

`src/game/direct/level78.ts`, commit `153667ae260c1ed94e681d025f16d199e1f9b269`, one file on `2571c5d95`. Not in the registry. Stills: `storeys-1-4-upright.jpg`, `storeys-1-4-sideways.jpg`. The hands: `fly78.mts` (`WILD=1` for the last two checks).

Six flights of 400, so 2,400 high. Storeys 3 and 4 have two flights each: the first shows the thing, the second asks it harder.

| Flight | What it asks | On Easy |
|---|---|---|
| foot | his friend sleeps at his low door; the first knock wakes him | the same |
| 1 | both sentences | the same |
| 2 | the same, turned round; face and next knock on one floor | the same |
| 3a | one big step for two; the wind pushes him off the face, along the ledge | weaker wind |
| 3b | the wind pushes over the edge; a wide stone 125 under it catches him | weaker wind, none on the climb |
| 4a | the knocking place is a cracked sill; the same wide stone under it | the sill is whole |
| 4b | the first ledge of the climb cracks too; the stone is short | nothing cracks |

120 plays each; my own made-up hands, not ENG-BOTS2's counted ones, and no person. A fall is more than 100 px.

| | time, middle | falls, all | by flight 1, 2, 3a, 3b, 4a, 4b |
|---|---|---|---|
| Normal, sure | 47 s | 0 | 0 0 0 0 0 0 |
| Normal, ordinary | 64 s | 0.28 | .02 .01 .06 .08 .07 .03 |
| Normal, child | 97 s | 3.73 | .35 .16 .43 .75 1.73 .31 |
| Easy, sure | 51 s | 0 | 0 0 0 0 0 0 |
| Easy, ordinary | 70 s | 0.19 | .01 .01 .06 .07 0 .04 |
| Easy, child | 98 s | 2.42 | .32 .21 .50 .56 .60 .24 |

All 720 got up; no heart is lost here. After 20 to 80 s of nonsense, begun on every flight, the way up was open in 240 of 240. Without the stone nobody got up from any flight (8,400 tries; highest 328 on Normal, 348 on Easy, of 400).

**Rough, worst first**
1. TOO EASY FOR THE ORDINARY HAND: 0.28 falls in half the tower. The aim for all of it is 1.5 to 3.
2. THE FOOT WAITS: who knocks and climbs at once stands 4.3 s on the second ledge (4.8 on Easy) while his friend wakes and walks in. Once in the level; the law is 4 s.
3. ONE CAN PASS A FACE: from the stone he can come up onto the sill beside the face, knock and climb on; then nothing comes, and he has to go back down to the face. Never a dead end.
4. The outlines are still alike: two ledges, stone, floor. What each asks differs more than how it looks.
5. The petals under the sills hang half hidden.

## The first storey alone (9:46 PM; the lead's yes 9:50 PM)
`src/game/direct/level78.ts`, on `bdce6ceed`. Not in the registry: 7-8 in the game is still the old one. Stills: `storey-1-upright.jpg`, `storey-1-sideways.jpg` (played in the toy's slot, 7-96, in a scratch tree). The hands of that hour are in 8649f8979.

**The storey, 400 high.** The knocking place at h 0 by the wall; plain ledges at 80 (far side) and 150 (half-way back); his friend's stone at 275; the floor with the face at 400. His friend stands at h 150, half a storey over the knock, so the stone comes out at the height of his own arms.

40 plays each. "Home": both up. Time in s from the start of the walk, with about 4.5 s at the end that only this sample has (it ends when both stand still).

| | home | time, middle | knocks | falls | hearts |
|---|---|---|---|---|---|
| Normal, sure | 40 | 11.3 | 1.0 | 0 | 0 |
| Normal, ordinary | 40 | 13.1 | 1.07 | 0.15 | 0 |
| Normal, child | 40 | 32.1 (worst 77.6) | 2.73 | 2.45 | 0 |
| Easy, sure | 40 | 12.2 | 1.0 | 0 | 0 |
| Easy, ordinary | 40 | 13.9 | 1.05 | 0.13 | 0 |
| Easy, child | 40 | 26.1 (worst 63.5) | 1.90 | 1.63 | 0 |

- **Nobody waits at the climb.** The stone is out when they reach h 150: no wait for the sure and the ordinary hand, 0.03 s for the child.
- **Nobody gets up without the stone.** 1,200 tries on each setting from the ledges, double and triple presses and flicks at every wall: his feet came to 318 on Normal and 338 on Easy; the floor is 400.
- **ROUGH: the child loses the stone.** It goes in 4 s after it came, and the child is still on the ledge: back down, knock again. With a stand-in in my script (the stone waits while he is on the climb) the child needs one knock, 16.4 s on Normal and 17.5 on Easy, falls 0.33 and 0.38. That is an engine rule: asked of ENG-W6BASKET.
- Not shown here: the way straight on from the face to the next knock. That needs a second storey.
- Not done: played by thumbs on the page. The stills are the page; the plays are the engine without a picture.
