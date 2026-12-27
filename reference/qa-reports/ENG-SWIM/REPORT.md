# ENG-SWIM: is swimming a joy in ten seconds on a phone?

**By everything I can measure and see, yes on 6-60, but no thumb on real glass has told me so yet; what would make it more so is his own painted float and leap, because the two moments he should be happiest are borrowed drawings.**

What makes me say yes: he is at a run's speed 0.80 s after he starts, and then a little quicker than he runs (302 against 285). Let go and he glides three of himself and rolls onto his back. Leaps on the spot grow (79, 121, 148 px), the fish that follow him leap too, and a clumsy scripted thumb is never held up for more than 1.5 s there. What I cannot say: how it feels under a thumb. That is Matt's to judge.

6-61 (clear beside gray) is **not** a joy by itself: it is a lesson, and it still costs the bots lives (below).

## State and next step
- Judged head **7e945a0ce88e6c159bf5f244d0aa5d53949d7bda**, branch `t-eng-swim`, base db5991b365c2410e8af774c5fe2ec930d96f5807. Every number in the bar below is from it.
- **For Matt's link:** a04039f1ce36af83adaea34256ca60d262a94a06, the same swim merged with ENG-W5JOIN's 262b76e18e69cd1764f540a8cc7cd6ae2655a1fa. tsc, 11 test files (96 tests) and 6-60 played to its door both ways on the real page are green; the lock, the bots and drawcheck were **not** run on the merge (`logs/merge.txt`).
- **Next step:** Matt swims 6-60 on his phone. The lead has ruled no new work on the swim until then.
- **To open them:** `#fixture=swim` (6-60), `#fixture=clear-gray` (6-61), `#fixture=mud` (6-62), in dev and in the test-link build (`VITE_QA_BUILD`). The live build ignores all three (tested).

## What changed
| What | Where |
|---|---|
| The numbers, the row, what a bad row says, the mud, gray's cost, how the level check sees water | `src/game/openWater.ts:15` `OPEN_FEEL`, `:45` `OpenWaterRow`, `:82` `waterFaults`, `:149` `swimView`, `:184` `mudStep`, `:191` `graySwum` |
| The swimming, built on 6-7's: a pool with no `feel` swims as before | `src/game/swim.ts:33` `SwimFeel`, `openStep`, `leapOut`, `:391` `depthAt` |
| His poses, and the list of what is owed | `src/game/heroSwim.ts` `openFrame`, `drawOpenSwim`, `SWIM_OWED` |
| The engine: entering, leaping, wading, camera, leaf, shake, gray | `src/game/engine.ts:8817-8978`, `:7972`, `:3208`, `:3496`, `:2524`; each hunk marked ENG-SWIM |
| Water, sand, fish, rings, drops, mud | `src/game/pieces/openWaterPiece.ts`, `src/game/openWaterArt.ts` (all stand-ins, one lookup) |
| The row in a level, and lines that go once he has done them | `src/game/direct/lay.ts:275`, `:674`, `:903`, `:1145` |
| The toys and their words | `src/game/direct/swimHarness.ts`, `src/game/threadFixtureStage.ts:368` |
| Bots that swim, the poor thumb, the trace, the stills | `tools/inspect/swimSkill.ts`, `swimBots.ts`, `poorThumb.ts`, `swimTrace.ts`, `swimShoot.mjs`, `swimWords.mjs` |
| **Shared drawing, seen on every stage:** "Touch the door!" steps aside of the score. The lead said to keep it | `src/game/labelSafe.ts`, `src/game/sanctuaryDoor.ts:96` |

## The bar, on 7e945a0ce (logs in `logs/`)
| Check | Result |
|---|---|
| tsc | clean |
| generalitycheck | PASS, 26 literals, 26 known |
| Toys, level check, both settings | no errors on any of the three (`toys-levelcheck.txt`). I found no tool that prints `bad 0`; this is what I ran for it |
| Lock against the base | **102/102 stages unchanged**, 3,264 of 3,264 builds the same |
| My tests | openWater 12 pass 0 fail; openWaterThumb 3 pass 0 fail |
| Planted faults | 15 planted, 15 turned their check red (`planted.txt`) |
| Bots, seeds 1-12, both settings | **324/324 reach the shrine.** With no life or heart lost: 6-60 108/108, 6-62 108/108, **6-61 68/108** |
| Poor thumb, 72 runs | no life lost in clear water; longest with no headway 2.4 s. 6-60 and 6-62: 48/48 across. **6-61: 3 of 24 across**, because it never aims a jump |
| Test files that import a file I touched | 439 files, one process each: **438 green, 1 red, and that one is inherited**: `tools/validate/validate.test.ts`, the same 4 tests failing with the same words on the base run alone (`validate-on-base.txt`). `gen2/dark.test.ts` was cut off by my script's own 900 s limit, and passes 25 of 25 without it (902 s) |
| drawcheck on the toys | PASS, 6 of 6; worst 5.60 of 7.5 screens a frame. Its own spots stand him on roots, so the mud never starts there; run again with him floating in its way (`PERF_SPOT_AT`): PASS, 2 of 2, worst 5.81 (`drawcheck.txt`, `drawcheck-mud.txt`) |
| Cost a frame | the water itself: 6-60, 13 images over 0.33 of a screen upright, 36 over 0.39 sideways, plus a flat tint (0.16 and 0.25); 6-62 while he floats and the mud comes over him, the most it ever asks: 31 images over 0.85 upright, 58 over 0.93 sideways (the mud's own share 13 over 0.34 and 16 over 0.43). No gradient, filter or clip a frame. Its step took under 0.01 ms on an earlier head. I have no frame time from a real phone (`water-cost.txt`) |
| Stills at 2x, 390x844 and 844x390 | in this folder; I looked at each. `mud-*`, `sand-*` and `door-words-*` are this head; `bank-*`, `leaps-*`, `petal-line-*`, `two-waters-*`, `words-*` and `first-swim-*` are from earlier heads and show the older sand |

**6-61 plainly:** 79 lives in the 108 runs, every one to gray water at a jump, none to clear: child 39, middle 29, expert 10, the kid 1, the adult 0. Much of that is how these bots jump: the same gaps over the game's ordinary deadly water cost 35 lives in 54 runs, against 46 over gray (an earlier head, not repeated on this one). It is still too many to call the gaps fair.

**The test list:** 439 files import a touched file. Not run: the gen2 bot files `lureBots`, `rootBots`, `sporeBots`, `darkBots`, `moonBots` (for the join), and the 142 files that import only types from a file I touched, which tsc covers.

## Owed
- **The painted frames:** `PAINTER.md`, one page. The water, sand, fish and mud are code-drawn stand-ins. His crawl, underwater stroke, tread and surprise are 6-7's painted poses; his float, glide, leap, dive, kick up and shake are those same poses turned, until they are painted.
- **Dot's second card, sideways:** "Slide down to dive" sits **in** the water on 6-60, over the first petals. It is taller than the others because it carries "Skip tips", and does not fit above. It came when Dot joined the toy (f39248b26), after I had told the lead the lines sit above the water. The leap line still does. The first line's card sits under the shelf, partly over water with nothing in it yet. Not fixed: no new work until Matt has played. `dot-cards-sideways-before-and-after-merge.webp`.
- **Loading:** a real level must have `stageSheets.ts` ask for `swim` and `w6-stilt`. The piece only loads them as it starts, so the first second could show him without his swim drawing.
- **Words:** all of `SWIM_WORDS` are the lead's to settle.
- **6-61's gaps** need a level designer's eye before gray is used in earnest.

## Found, not mine
- Small black blocks behind the hanging roots on World 6 bank ends, plain against bright water. The lead says ENG-STEPFOOT has the cause and a cure drafted.
- World 5's door (`src/game/w5Look.ts:1462`) draws its own "Touch the door!" and does not step aside of the score.

## Hours
9:47 AM to 12:03 PM ET, 2 h 16 min of the 3 h budget. The merge for Matt's link came after this and is not in these numbers.

## For the level builder
**`LEVEL-BUILDER.md`**, one page: each piece, its row, its limits, what must never be set.
