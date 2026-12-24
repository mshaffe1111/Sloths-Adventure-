# 7-8 in gray (DIRECT-56)

**TAKE COMMITS, NEVER THIS BRANCH'S HEAD.** `t-direct-56` keeps my work; its newest tree is World 7's base with my reports, and that base does not hold 6-7's last cures yet. Merging the head would take them out again.

## Accepted by the lead; the lift's cord grey (12-24, 1:52 PM ET)

`69d0e420b54401bc26a26da6f2dcb2bcb87620b4`, ENG-W6LEAF's one commit on `1f42f8d56`: two pictures, no code. The lead climbed `1f42f8d56` both ways up and accepted it as a level.

- Lock on `1f42f8d56` against t-eng-w6a `40f1b5c0f6`: 3,264 builds, only 7-8 moved (`ways`, `gray`, `proto.hints`).
- Pace test: quick player 136.6 s on Normal, 140.2 on Easy (least 120); longest stretch with nothing to do 4.0 and 2.7 s.
- Frame time by ENG-W6LEAF, one round, against 4-3: middle 1.01 upright, 0.51 sideways; slow end 0.85 and 0.52.
- Open: the fern's tip comes late and stays (engine, with ENG-W6A). The whole suite is running on `1f42f8d56`.

## Painted, with its one line (12-24, 1:31 PM ET)

`1f42f8d5694d1bff5c20908aebd12fdde4fc574d`, four commits straight on the one World 7 tree (t-eng-w6a `40f1b5c0f6`, which holds the album): Pokey's line, and ENG-W6LEAF's three of paint (their `2a2a7253b`).

- **The line:** "You take that side. I'll knock.", Pokey, once, as his friend is in at his own door, thanked in 7-5 or not. Nothing else is said in the level.
- **Played by a recorded touch on the built page, painted:** Normal upright 181 s, Easy sideways 176 s, foot to door, the album fetched on the way, no heart lost, not a pixel off the recording. Stills: `painted-play-upright.jpg`, `painted-play-sideways.jpg`. The fern before he has it: `album-in-the-room.jpg` (ENG-W6LEAF's still, left picture).
- One clash settled by keeping both sides: `sentryArt.ts` (ENG-W7SENTRY's z and yawn, ENG-W6LEAF's two lights).
- Not run: the whole suite, the lock, the frame time on this hash (ENG-W6LEAF measures it against 4-3). No real thumb.

## The album, and no place he cannot get out of (12-24, 1:16 PM ET)

`35104d6fce0f267a181bd99199ee4c3c26795ff5`, one commit straight on `w7base-3rc10` (`5f64c2b238691eca5018d860af17600fdf210d8c`): `level78.ts` and its test.

- **Meeca's album** (`w7_book`): in the room of the ten friends, on a shelf in the far corner, 150 over the floor, hidden by a fern. World x 1056, y 2495.
- **Three ways to be shut in for good, all real, none of them found by my own checks of 12-23:** out through a window before his friend is there, and down the empty lift's hole (a child's hand of mine, DIRECT-64, ENG-BOTS2); up the last stair without having touched the last face, and down his friend's empty shaft (ENG-BOTS2). My nonsense test let the sure hand play on from wherever the nonsense ended, and it seldom ended at a window.
  Cured: his friend's floor at every window, the one under it and the one at the top go from wall to wall; the last face is as wide as its floor and the last stair begins behind it; and old steps lead out of the last shaft.
- **Walk-under slots:** ENG-BOTS2's six, none left (check run with their 1c7fd6a3b in).

**Checked:** 7-8's test 12 of 12, 68 of 68 with its neighbours. ENG-BOTS2's level check: no fault, both settings. DIRECT-64's trap finder: 132 places on Normal, nothing he does not get out of, Easy the same. All my hands home, 40 plays each; 160 of 160 after nonsense; none past a stone.

**Red, and not mine to change:**
1. `finds.test.ts`, "each find sits": a find has to be 320 px to the side of the exit. The whole inside of the tower is 300 wide and the exit is in it; the album lies about 2,100 px under it.
2. Two of ENG-BOTS2's six tests in `waysCheck.test.ts` plant the old faults and look for them.

## The one hash (12-23, 11:46 PM ET). Stopped here for tonight

`5f87fea52807bd70aad5c563258bc85271c31847`, eight commits straight on World 7's base `9cded6b270eb4017bec5569b3158c953f7b55156`: ENG-W6BASKET's paint and lost knock, 7-8's data, the registry with the level's own test, ENG-W6LEAF's sky and "only what is in the picture", the Easy change, and ENG-BOTS2's quick player (tools only; everything below but the pace test was run one commit earlier, on `32ee0746c`).

**Proven on it:** types clean. 7-8's own test 8 of 8. Draw check on 7-8 PASS both ways up. My hands, 30 plays each: all home on both settings; Normal ordinary 1.10 falls, child 9.3; Easy 0.50 and 4.8. After nonsense 120 of 120.
**Played by touch on the built page of this very hash** (11:50 PM): Normal upright, 167 s, and Easy sideways, 183 s, foot to door, no heart lost, not one pixel off the recording. Normal sideways: the same, but two commits earlier. Easy upright: not played.
**Changed for Easy:** the hard place's stone waits while he is on the climb. And one thing nobody had asked for: in storey 3 the wind blows ALONG the ledge on Easy, not over its edge; a hand that thinks 2 to 5 s before every move was carried off there every time. That very slow hand, a little quicker after each miss, now gets home 20 of 20 on Easy (0 of 20 on Normal). With the last tile whole on Easy as well it would fall 0 times there instead of 6.5; not done, the lead's to say.

**Open**
1. The two pace tests of 7-8 are green now. The bots' own test set and the 200 recorded runs were not run with ENG-BOTS2's patch in.
2. Nobody has played it with a real thumb.
3. Not run: the whole unit suite, the lock, the frame time on this hash.
4. Storey 7's first flight has no extra thing to judge. I tried a stone that comes out over his head: he jumps through it.
5. ENG-W6BASKET has the same tower as `3313041638bab8abcb0fe98ab878c1ca2e067203`, without the Easy change.
6. The list for ART-W6 (one thing to see in each storey, with places and sizes) is not written.

## The whole tower (12-23, 10:39 PM ET)

`src/game/direct/level78.ts`, commit `20270ca3a68815cd764fc2a57e3a306066be716d`, one file on ENG-W6BASKET's `5e27c8f21`. In gray, not in the registry. Stills of the new part: `storeys-5-8-upright.jpg`, `storeys-5-8-sideways.jpg`. The hands: `tower78.mts`.

Fifteen flights, four windows, 6,840 high.

| Storey | Flights | What it asks |
|---|---|---|
| 1, 2 | 2 | both sentences |
| 3 | 2 | hold on for him, in the wind |
| 4 | 2 | ask and be gone, from a cracked sill. Then the first window, flag |
| 5, inside | 2 | he lights my way: the ledges after the stone lie in the bar of light; the second time there are two, and one is wrong |
| 6, inside | 3 | ask while he is still coming: a cracked sill, then the next knock is on the very stone he has just pushed, twice running. Then the room, flag |
| 7 | 3 | him first, and they change sides at every flight: in; out, with the face off the way; in, with the knocking place half-way up on a cracked sill |
| 8, outside | 1 | the hard place, as DIRECT-68 flew it, with the heart that comes again. Flag |
| the top | a stair | nothing. Over to him, the look down, the door |

60 plays each, my own made-up hands (not ENG-BOTS2's, and no person), his friend asleep at the foot. A fall is more than 100 px.

| | time, middle | falls | hearts lost |
|---|---|---|---|
| Normal, sure | 120 s | 0 | 0 |
| Normal, ordinary | 168 s | 1.12 | 0.08 |
| Normal, child | 259 s (worst 461) | 8.57 | 0.83 |
| Easy, sure | 124 s | 0 | 0 |
| Easy, ordinary | 170 s | 0.53 | 0 |
| Easy, child | 252 s (worst 307) | 4.68 | 0 |

All 360 got to the door. If he was thanked in 7-5 it takes 2 to 3 s less: the sure hand 118 s on Normal, 121 on Easy. After 20 to 80 s of nonsense begun on every flight 400 of 400 got home. The longest stand anybody is made to take at the foot is 2.6 s, 3.2 on Easy (4.3 and 4.8 before).

NOT CHECKED: up without the stone in storeys 5 to 8; the flags after a lost life; a thumb on the page; the draw check and the frame time.

**Rough, worst first**
1. WHO RUNS AT THE HARD PLACE FALLS EVERY TIME. Knocking there while his friend is still on his way up brings the stone later than usual, and the tile goes: a sure hand that never looks fell 12.3 times on Normal. ENG-W6BASKET lets his floor go up by itself after the window; then the face there goes.
2. THE ORDINARY HAND LOSES 1.12, the aim is 1.5 to 3. Most of it is one ledge, the cracked one in storey 7's second flight (0.42).
3. THE TIME IS JUST AT THE LINE: 120 s, and 118 for whoever was thanked.
4. IN THE DARK THE LEDGES ARE STILL SEEN, faintly, without the light.
5. His friend is up long before Pokey on the last stair: not side by side yet. ENG-W6BASKET builds it.
6. While Pokey is inside, the outside is bare: his friend's plain floors and nothing else.
7. Some petals hang half hidden under a sill.

## His friend remembers 7-5 (12-23, 10:14 PM ET)

Commit `043a5efd037456291819e7a878915ceac8318e48`, on `7b49d351d` (it holds the storeys too). Whoever was thanked in 7-5 finds him awake, and he goes in with no knock (`THANKED=1`). 40 plays each: all home both ways. Awake, nobody waits more than 1.2 s at the foot; asleep it is still 4.3 s, 4.8 on Easy. ENG-W6BASKET is shortening that.

## The foot and storeys 1 to 4 (12-23, about 10:10 PM ET)

`src/game/direct/level78.ts`, commit `153667ae260c1ed94e681d025f16d199e1f9b269`, one file on `2571c5d95`. Not in the registry. Stills: `storeys-1-4-upright.jpg`, `storeys-1-4-sideways.jpg`. The hands of that hour: `fly78.mts` in c27c9bc8d.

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
