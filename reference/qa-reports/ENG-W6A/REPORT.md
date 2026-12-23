# ENG-W6A: World 6's shared water

Branch `t-eng-w6a`, base 2aefee46341bb50ef3b40d19e34e78059fab1ea7. **Code head: 597d0d914e7ec930fe8bea255bfabfa287ba4b0b.** Everything below was CHECKED by me on that head
unless it says otherwise; the log is named beside it, in `logs/`. For the level builder: `LEVEL-BUILDER.md`, one page.

## Worst first
- **NOT FINISHED: the 530 test files, the play comparison and the last bot runs are still running on this head. Cells that say STILL RUNNING are not results.**
- **No thumb on glass has played any of this.** The bots say it can be crossed and is fair. Whether it is fun is Matt's to say: `#fixture=clear-gray`, `rings`, `waterlight`.
- **Held sideways the leaf in the roof is mostly above the picture.** The shaft and the water tell it. A lower leaf would stand in front of the trees he reads.
- **"Dark he must not cross: 700 px"** in the builder's page is worked out from his speeds, not flown.
- **After a put-back, a card moving off his feet is shown by a test, not by a still**: no card was up in the runs I shot.
- **The plain-hop losses are the game's own.** These bots miss about 9 in 100 hops of 76 to 86 px over any drop, wet or dry. Gray now matches that. It is not lower.
- I read the lead's 7:23 and 7:50 messages only at 8:17. His points are in, later than they should have been.
- Commit cf08a586c was pushed with one test red (my own new card test). 597d0d914, minutes later, is green.

## What it is
| Job | What | Where |
|---|---|---|
| 1 | The swim joined, through its own merge a04039f1c. One field for "goes past here", `passX`; the swim's `gone` is gone | `direct/lay.ts`, `engine.ts` |
| 1 | A fault of the join: World 5's full-leap bot skill never ended in water, so 6-62 fell from 108/108 to 73/108. Bots only, not the game | `tools/inspect/firsttimer.ts` leapPad |
| 2 | Gray costs what World 5's drops cost, by World 5's own rule | `openWater.ts` GRAY_PRICE, `engine.ts` pricedFall |
| 2 | Gray has him 36 px under its top, not 20; banks 14 px or more over it | `openWater.ts` GRAY_UNDER, GRAY_LOW |
| 3 | Rings, then up | `ringsUp.ts`, `ringsArt.ts`, `pieces/ringsPiece.ts`, `tools/inspect/ringsSkill.ts` |
| 3 | No card over a warning, nor over his feet and the next gap | `pieces/index.ts` piecesGuideDangers, into World 5's GuideView.dangers |
| 4 | Light clears gray; gray may touch clear | `waterLight.ts`, `waterLightArt.ts`, `pieces/openWaterPiece.ts`, `tools/inspect/lightSkill.ts` |

## Why 6-61 was unfair (job 2)
1. **The water was quicker than the game's promise.** From a bank 14 px up it had him 0.165 s after the lip. Easy allows a late jump up to 0.167 s.
2. **The lesson began at its hardest:** 100 to 112 px, level, from the first gap. Now 66 px and a step down (running straight on lands past it), then 82, then a level 92.
3. **Part of it was the test.** The bots ran on an input that makes short hops a phone's touch cannot make.

| 6-61, 108 runs | lives lost | put back | reach the door |
|---|---|---|---|
| before (ENG-SWIM's log, repeated on the join: 68 of 108 clean) | 79 | | 108 |
| now, the same old input (3a8d578fc) | 0 | 24 | 108 |
| now, the phone's touch | 0 | STILL RUNNING | STILL RUNNING |

**The lead's question: does the late-jump fix change any live stage's play? No.** It lives in the open-water piece, and no live stage lays open water. 48 live stages have ordinary
deadly water, whose code is untouched: 2-1 2-2 2-4 2-5 2-7 2-8 2-9 3-2 3-3 3-4 3-5 3-6 3-7 3-8 3-9 4-2 4-3 4-4 4-6 4-7 4-8 5-1 5-2 5-6 6-1 6-2 6-3 6-6 6-7 6-8 7-1 7-3 7-5 7-6 7-7
7-9 9-1 9-3 9-4 9-5 9-6 9-8 9-9 10-1 10-3 10-6 10-7 10-9. STILL RUNNING

## The proof
| Check | Result | Log |
|---|---|---|
| tsc; generality | clean; PASS, 24 literals, 24 known | |
| Lock against the base | **3264 of 3264 builds the same, 102/102 stages unchanged** | `lock-597d0d914.txt` |
| Test files that import a file I touched | STILL RUNNING | `tests-597d0d914.txt` |
| My tests | openWater 16, waterLight 9, ringsUp 8, ringsCard 3, openWaterThumb 3: all pass | |
| Planted faults | job 2: 7 of 7 red. Job 3: 6 of 6. Job 4: 13 planted, all red in the end; two were green at first (below) | `job*-planted.txt` |
| Drawcheck, 6-60 to 6-64, both shapes | 10 of 10 pass. Him afloat in the light: worst 5.80 of 7.5 screens, 278 of 400 pictures, no gradient, filter or clip a frame | `drawcheck-*.txt` |
| Bots, seeds 1-12, both settings, phone's touch | STILL RUNNING | `bots-*-597d0d914.txt` |
| Bots with the skill off | 6-63: 91 put-backs against 28 on the same 27 runs. 6-64: 0 of 18 reach the door | `job3-bots-no-skill.txt` |

**What the planted faults found.** A leap out of the dark had him on the very frame he left the water, because his feet are still under as he takes off. And a leap with a second jump
out of the light landed him as if he had fallen in from the dry, with no second. My first tests passed over both. Both are cured, and each has a plant that turns red.

## Stand-ins, for one painting order (Pokey stands 89 px)
| Picture | Size drawn, px | Now |
|---|---|---|
| Spear | 30 wide, 165 out of the water | code-drawn |
| Big cross-eyed fish: up, looking at him, down | 104 by 112 | code-drawn |
| Otter: rising, startled with his basket, diving | 65 by 101, 84 by 78, 98 by 85 | cut from Matt's own runner sheet, a light rim added |
| Warning rings; the water's hump; the splash; a drop | 22 to 130 wide; 96 by 26; 96 by 44; 9 by 13 | code-drawn |
| Great roof leaf; the hole in the roof | 230 by 78; 290 by 130 | code-drawn |
| Firefly with its glow; the shaft of light | 84 by 84; as wide as its light | code-drawn |
| Lit water, sand, weed, small fish | ENG-SWIM's stand-ins | `reference/qa-reports/ENG-SWIM/PAINTER.md` |

All words in the three toys are stand-ins too: `SWIM_WORDS`, `RINGS_WORDS`, `LIGHT_WORDS`.

## Stills (I looked at each)
`job2-gray-*`: before the new rings. `job3-rings-*`, `job4-light-*`, `job4-firefly`: `job4-*` were shot at 5a77361b8, whose light is drawn the same; its rings are the older, thinner ones.

## Found, not mine
- `stageQuality.test.ts` red, 5-9 "typical 70 s": the lead says it is World 5's own, known on J8. I did not run it on the base.
- Matt's link a04039f1c has the join's bot fault in its tools. His game does not.

## Learned
- Plant a fault in every rule, and when one stays green, look at what the test really does. Two of mine never leapt.
- `RealPlay` holds him unhurt unless `safe = false`. A test of anything that hurts passes for nothing without it.

## Hours
6:53 AM to STILL RUNNING ET. The session tool shows me no cost.
