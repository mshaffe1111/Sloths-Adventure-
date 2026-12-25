# 5:59 PM, 12-24: THE CURE, first hash (for the release after World 7; nothing merged)

**845372254c376c3a2d88484af8c87b7913cb177e**, three commits on the frozen World 7 (bcaac33254617c57b006deb49c87bbf669c2af02). It is in `held-thumb.bundle` here, because this branch's own tree is an older one and I may push to no other:
`git fetch reference/qa-reports/DREAM-82/held-thumb/held-thumb.bundle held-thumb` (needs bcaac3325).

**The rule:** put back with a thumb down, that push does nothing till it is a new one: he lifts, turns, flicks, uses another finger, or moves that thumb 30 px within half a second. One piece of code, `freshThumb.ts`, for the game's two put-backs (the soft fall, the flag) and the toys. Of touchGestures.ts only a getter under `steerMark()`; the rest of that file is ENG-STEPFOOT's.

| CHECKED by me | Before | With the cure |
|---|---|---|
| The 62 flags, thumb held 60 s (`held62.mts.txt`) | a life each within 3 s | all 62 alive, every heart left, not moved |
| All 1,557 flags of levels that go right or left: a life, a heart or a move within 3 s | 62 + 287 | 0 |
| Real page by touch, thumb never lifted for 9 s, then 6 s creeping 40 px (`live-cured.mjs`): 4-4 Normal and Easy, 2-1 Normal | game over | one life (the first fall, before any put-back), then he stands |
| 294 flags of levels that go up, down or stay, right held 6 s (`updown.mts.txt`) | 19 hearts, 23 set back | 1 heart, 293 stand |
| The same, left held | 9 hearts, 17 set back | 1 heart, 293 stand |
| The same, UP or DOWN held | up: 284 stay, 9 climb or walk away, 1 heart; down: 290, 3, 1 | the same |

**Up and down are not held back:** a held up still climbs after a put-back, as before; at none of the 294 did it cost a life.

**Does a normal player lose time? Not with a new push.** Engine: lift and push, a turn, or a flick moves him on the first or second frame, whether it comes 0.1, 1 or 5 s after the put-back (`src/game/heldPutBack.test.ts`; those same tests pass on the old engine). Real page: 63 to 203 ms from the first touch to running, all four ways of pushing.
**What does change:** who is put back at a safe place and just keeps holding used to run on after 0.35 s. Now he stands till they push again. That is the rule asked for, but a player will notice it.

Tests: 9 new; 4 of them fail on the old engine, as they should. Types clean.
**STILL RUNNING:** the bots, the recorded plays and the whole test set. **NOT RUN:** draw check, pixel checks. **Gamepad:** lift, turn and buttons end the old push; there is no 30 px rule for a stick.
**TO COME:** the move on top of ENG-STEPFOOT's hash, with these tests put into `src/game/upAndOver.test.ts`.

# 5:42 PM, 12-24: PUT BACK WITH THE THUMB STILL DOWN: the live game has it too

Asked by the lead: yes or no, with a place; nothing changed. **YES.**

**On the real page, by touch** (`live.mjs`; tree 944b38d48, which holds 0.10.23): stood at a flag, one thumb held the way the level goes, nothing else.
| Level | Flag | Lives lost, game time | |
|---|---|---|---|
| 4-4 Normal | 3,130 | 7.3, 8.9, 10.5 s | three lives, game over |
| 4-4 Easy | 3,130 | 6.8, 8.4, 10.0 s | the same |
| 2-1 Normal | 24,358 | 5.0, 5.9, 7.0 s | the same |

**Every flag of the levels that go right or left, Worlds 1 to 7, layout 1, both settings** (`flags.mts`, the engine alone): 1,557 flags. At 62 a held thumb costs the next life within 3 s, the middle one at 1.6 s. They are in 2-1, 2-2, 2-4, 2-7, 2-8, 2-9, 3-8 and 4-4 (in 4-4 at 10 flags on each setting). At 287 more he is moved or loses a heart within 3 s: most of those are falls that cost only time, but I did not look at each, and some may be something else moving him. Levels that go up, down or stay were not tried.

**Why:** after a put-back the engine keeps his push from him for 0.35 s (engine.ts `inputGrace`), and then the same old push runs him on. A fresh input already ends that pause early (`graceMoves`); nothing makes an old one wait.
**A cure, if it is wanted (not made):** let the pause last as long as the push is the old one, as freshThumb.ts does. It touches every level and every bot, so it wants its own round.
