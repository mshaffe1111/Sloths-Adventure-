# The whole test list on 31ef2695bc (0.10.32, second morning hash), Thu 12-31, 9:55 to 10:48 AM ET

1,557 files, every one run once, each on its own, on full trees. **No new red.**

| Share | Who | Files | Green | Red |
|---|---|---|---|---|
| 1 and what is new or changed | ENG-W6MUD | 244 | 243 | 1: levelHolds |
| 2 | ENG-W9HEAT | 223 | 222 | 1: validate |
| 3 | ENG-W5T | 222 | 221 | 1: validate/world1 |
| 4 | ENG-W5F | 222 | 222 | 0 |
| 5 | DIRECT-63 | 222 | 220 | 2: levelHolds, lessonsWait |
| 6 | DIRECT-62 | 222 | 222 | 0 |
| 7 | DIRECT-61 | 222 | 222 | 0 |

(Share 1 took the 20-odd new and changed files too, so some ran twice.)

## The reds: what, whose, since when
| Test | Says | Since | Now |
|---|---|---|---|
| src/game/levelHolds.test.ts | 1-10 asks for the golden snake, 5-10 for the spider, and lays none | the joins of 12-30; red on ad3754b181 | CURED in the join after it (ENG-W6LIGHTS, ENG-STEPFOOT) |
| src/game/lessonsWait.test.ts | 1-10 normal: nothing would be said there anyway | the joins of 12-30; red on ad3754b181 | CURED in the join after it (ENG-W6LIGHTS' stricter test) |
| tools/validate/validate.test.ts | tests 40 to 43 | old; red on ad3754b181, not in CI's list | stands |
| tools/validate/world1.test.ts | five of seven, 1-1's measures | old; red on ad3754b181, the same numbers, not in CI's list | stands |

## Green, but proves nothing here
- tools/store/checkStoreBuild.test.ts, test 5: skips itself without a store build. REL-52 runs it on the final hash.
- src/game/gen2/worlds/w1Arc19.test.ts, test 11: marked TODO and fails (R-165.312).
- tools/inspect/chaseBots.test.ts: an old TODO (the child bot at the fork, 1 of 3 seeds), the same file as on ad3754b181.

## For the final hash
The same seven shares, 27 to 53 minutes each; share 1 also takes share-1-new.txt.
