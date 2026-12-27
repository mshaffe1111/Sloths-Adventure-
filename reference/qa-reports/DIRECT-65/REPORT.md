# DIRECT-65: 6-5 "The Spear", two in one basket

**State now (5:45 PM ET, 12-23): ROUND 3, on World 6's 6 PM base 112f92b07.** The lead played a4cb19588 whole and ACCEPTED it at 5:08 PM; READ-2 says yes too. Since then, each told to him: his two find lines, the sitter's crossing, the raft's ride, and the put-back at the long runs.
**Next step:** the lead plays the last hash. "She stays" (the picture that holds them both) waits for ENG-W6STROKE's commit and goes in as its own step.

## ROUND 3 (12-23)
**What changed after round 2:** the lamps stand on pillars; three crossings between the hides, each a different one; two long runs with about half a second to spare on Normal (Easy keeps its time); an otter asleep with a petal on his nose on the last walk; Meeca's rattle in plain sight on the high boards; the joke on the first long bank; the raft's ride shorter; the sitter's root nearer and the boards past him near and low.
Pictures: `round3-lamps-on-pillars.webp`, `round3-sitter-crossing.webp`, `round3-raft.webp`.

"The last head" is the one that carries this report: World 6's 6 PM base 112f92b07 and ENG-W6BASKET 8ace9b8ab joined.

| Check | Result | On |
|---|---|---|
| Lay checks, petals, both settings; tsc | clean | 93b1c6c60; tsc on the last head too |
| The level's 16 tests, with the basket's, finds, lines, wayside, gray and hand-made | 109 of 109 | the last head |
| Pace, both settings | whole: 173 s Normal, 170 s Easy, never 4 s with nothing to do | 93b1c6c60; its test again with the cure in |
| Lock, 102 stages, 2 layouts, against 112f92b07 | only 6-5 moved | the last head's code |
| drawcheck, upright and sideways | PASS | 93b1c6c60 |
| 40 seeds, five bots on Normal, four on Easy | 360 of 360 home, 0 lifts; one child caught, once. Normal 148 to 228 s, Easy 148 to 219 s | the last head's code |
| Frame time against 4-3 (bar 1.2) | 1.14 upright, 1.12 sideways | 93b1c6c60 |
| Both long runs, both settings, after one and two put-backs | home every time | the last head |
| The long runs by the clock, first try | home 0.4 s late, caught 0.8 s late | the last head |
| Tests that touch finds, story, badges, words, saves (23 files) | green | 4a125b13c |
| All five lines come up, 8 of 8; the joke, "Hop over!" and "I can't look" read whole, 8 of 8 | yes. "He thinks we are lunch." is up 3.1 to 3.6 s, to the lip of the first crossing (it was 1.5 s; the lead, 6:01 PM). "Be STILL!" goes once he is still | the last head |

`gen2/dark.test.ts` ran out of my own 15 minutes, neither green nor red. It plays rolled levels only, never 6-5.

READ BY OTHERS (reported to me): ENG-BOTS2, tries lost, sure / ordinary / child: 0.2 / 0.35 / 2.6, the child on the lead's aim. ENG-W5D: no red floor at 686cd5ccf and at 94b24b6a4 (the raft's two banks have moved since, x 11,340 to 12,420).

**The sitter's crossing.** On a4cb19588 3 of 360 runs needed a lift, all there: they leapt over him from the first root and fell three times on the far boards. Now none does.

**Set back at a long run (Normal).** Whoever was caught there, set back and ran, was caught again every time, 15 to 20 px short, 12 of 12 tries: a put-back started the otters' clock afresh and left him 2.6 s, a look leaves 3.4 s, and the run takes 2.6 s. Found by one child run of 360. Cured by one line in the basket piece; the test "set back at a long run, once or twice" is red without it.

**Waits.** RULED by the lead, 5:36 PM: the lunch in the basket stays at 4.4 s, he watches somebody hide his lunch. The raft: 4.3 s on both settings before, 3.9 s at the most now (its way 70 px shorter). Easy's one breath 3.6 s. Nobody else stands still for 4 s but a dreaming child bot, now and then.

**Tests I changed, each on the lead's ruling:** `finds.test.ts` (a find in plain sight needs its picture, not a fern) and `wayside.test.ts` (the joke may stand in the first quarter). None loosened to get green.
**Not run by me:** the whole unit suite. It runs once on ENG-W6A's joined head (the lead's ruling).

**Learned in round 3**
- 40 seeds find what 5 do not: one crossing in a hundred runs lifted a quick hand, and no picture showed it.
- Two crossings can pass every rule and still feel the same. Write down what the hand does at each before laying it.
- Time a long run by the clock, a thumb late by 0.1 s at a time, not by the sum.
- Test the second try, not only the first. My clock test of the long runs always began fresh, and the trap was in coming back.
- A table of each run's longest wait hides the second longest: the lunch hid the raft on Normal.
- Runs side by side must each write their own file: mine garbled each other and looked like failures.

## ROUND 2, after READ-2 and the lead's ruling (12-23, 2:49 PM ET, code 4f70d4572). What is below this part is round 1

**Twelve hides, no two alike.** Pictures: `round2-twelve-upright.webp`, `round2-twelve-sideways.webp`.

| | READ-2's level | now |
|---|---|---|
| stops in a basket, kid, Normal (`tools/run65.ts`, seed 1) | 24 | 12 |
| standing still, kid, Normal | 63 of 177 s | 38 of 182 s (21%; 4.9 s of it is the raft's ride) |
| adult / child, Normal | 170 / 230 s | 182 / 252 s |
| kid / child, Easy | not read then | 178 / 222 s |

CHECKED on this code: lays and passes the level check on both settings, petals and hearts reached; the level's 13 tests; dotLines and basketRow tests; the bots: seed 1 (adult on Normal, kid and child on both, middle on Easy) and seed 2 (all five on Normal; adult, kid, child, middle on Easy), all home, no catch. The bots ran just before one picture-only basket was moved 52 px.
Waits over 3 s: the lunch in the basket 4.4 s (a show, he must hold still); Easy's one breath 3.4 to 3.6 s, its other lips 3.0 to 3.4 s.

NOT RUN on round 2: 40 seeds, the lock, the draw check, frame time, the thumb simulation, the whole unit suite, the lines trace. Every number for them below is round 1's.

STILL OPEN: the picture that holds them both when she stays (ENG-W6STROKE, waits for a commit); the ruled wall (ENG-W6TIDE); the day-green fern and the dark band (ENG-W6A); the basket hanging over the raft's edge when he pushes on (ENG-W6BASKET).

## The lead's points
| Asked | Laid |
|---|---|
| Matt's shorter joke; two clearer lines | in, word for word |
| The last spear takes the front basket, coming at him | the line draws him to it; up over a hung board, over the spear, in again. Seven rafts, not eight |
| No two otters side by side in one pose | 5 of 15 taken out; one stands on the board |
| Less gray upright | the world ends 255 px under the water's top |
| One surprise in the long run of baskets | the second root of "one breath" has no basket |
| Two wider leaps in the crux | 150 across, 77 up, twice |
| 2.2 s between looks in the crux | on the lid's own stretch. On the rafts the piece needs 3.1 s |

## What is counted
| Check | Result | On |
|---|---|---|
| Lay checks, petals, level check, both settings; my 12 tests; tsc | green | 890a50102 |
| Five bots, both settings, seed 1 | all finish, nobody lifted; Normal 182 to 235 s, longest wait 3.0 s; Easy 172 to 217 s, longest wait 3.2 s | the crux as in 4c37d7bdb |
| drawcheck, both shapes | PASS | 4c37d7bdb |
| Lock, 102 stages, 2 layouts, against 9c1a5c0f8 with 9c329d67d | only 6-5 moved | 4c37d7bdb |
| The crux's roots, hand 1.2, 200 crossings | misses in 100: sure 0, ordinary 13, child 52 | the crux as in 4c37d7bdb |
| The bare root, a late thumb 150 times | child 149 over, ordinary 149; Easy all | 86d0e9ec4 |
| The brave way in 5 | flown: 2.5 to 3.0 s, seen after 3.6 | the same ground, earlier |
| stageQuality | green | an earlier lay, owed again |
| The whole suite | not run through: 134 files on 86d0e9ec4 and 33 on 4c37d7bdb, no red | owed |
| Lines on the real page, real speed | each once, in order, the otter's too; with the old words, sideways Easy to the end of beat 5; upright Normal only to the first hop | owed again |

## Known, and not cured
- **Easy, waits just over 3 s:** 3.1 s at "one breath"'s first lip and on the rafts, 3.2 s once for the slow child bot.
- **The dock's end, x 3,046:** the slow child bot stood 5.0 s there once (Easy, seed 2). Traced: 1.9 s of its own dreaming, then one look it froze for though it was already out of the watch. ENG-W6BASKET has it.
- **DIRECT-57, fresh eyes on 86d0e9ec4:** leaned forward at the first basket and the end, bored at the first line of rafts (changed since).
- **A recorded play runs out of step upright at the crux's look along** (DIRECT-57); the page itself is right.

## Two gaps a light tap could not clear (12-23, evening)
Both were found only when the bots ran on short taps; by touch nobody ever fell there.
- Beat 4's first gap: 0 of 16 plays home on Normal. 84 px now; 160 of 160 home (three inputs, both bots).
- The lid's first gap on Easy, 96 px: 20 of 20 fell there eight times and were lifted over. 61 px now; 60 of 60 home, 20 on each input, nobody lifted. On short taps every one of the 20 still runs off the lid's second lip once and is set back, free: the bot does not hop there.

## Not mine, told
- `hand.ts` starts its run-up inside a watched stretch: he is caught, put back with a basket on, and then "gets nowhere". Its readings at x 9480 are that, not the level.
- Headless crash on World 6's hours: cured by ENG-W6A. The broken lid that came back: cured by ENG-W6BASKET.
- The other basket's glow is faint in my stills.

## Learned
- Laying the row as data before the plan found the lid, the bots at the wall and the long waits in the first half hour.
- Measure an idea before asking for it: I proposed wider gaps, and the hand clears 160 px as it clears 126.
- When a tool says "stuck", look at what he is wearing. Three times it was my test, not the level.
- Gate the push on the check. I pushed one head with Easy not laying (59a9b795d) because the commit did not wait for it.
