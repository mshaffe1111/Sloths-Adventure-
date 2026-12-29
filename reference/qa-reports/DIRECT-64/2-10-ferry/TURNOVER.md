# 2-10 THE FERRY: turnover for the join (DIRECT-64)

Written 11:56 AM ET, Tue 12-29. Read NOTES.md first. He lives in a toy (id 2-70) so far; 2-10 itself still has its old fight.

## Files of his own
| File | What |
|---|---|
| src/game/ferry.ts, ferry.test.ts | the rule, 35 tests |
| src/game/pieces/ferryPiece.ts | the guardians' frame's piece with his back under it |
| src/game/pieces/ferryPaint.ts | draws him |
| src/game/direct/ferryHarness.ts | his row, all his words, the layout; `ferryPainted` puts it in paint |
| src/toy/FerryToyApp.tsx, FerryPaintToyApp.tsx | the pages w210, w210p |
| src/assets/w2-ferry/crocus.webp, .json | 0.47 MB, one sheet, 2040 x 1525 |
| reference/art/w2-ferry/ | how it was carved: `python3 sheet.py` makes the sheet again |

## Lines in shared files
| File | Line | Held by |
|---|---|---|
| guardian.ts | `GuardianCast.drifts?(g)`: px the country has gone by; unset: never | the drift test in ferry.test |
| pieces/guardianPiece.ts | `drifts()` | the same |
| stagePiece.types.ts | `StagePiece.drifts?()` | the same |
| engine.ts | `+ this.pieces.reduce(... q.drifts ...)` in the call of renderScenery | the same (it reads the line) |
| direct/lay.ts | `Beat.ferry`, its faults, its floor; `endsSelf` knows it | ferry.test plays it |
| stageGenerator.ts, pieces/index.ts, threadFixtureStage.ts | one line each | the same |
| setDowns.test.ts, pieceSounds.test.ts | one entry each | themselves |
| tools/testlink/vite.testlink.config.ts, toyblank.json | w210, w210p | the toy build |

## To do at the join
1. The real 2-10: its beat gets `ferry: ferryPainted(...)`, its old arena goes ("new replaces old").
2. storyBosses.ts, Crocus Rex: `won: 'UPSIDE DOWN'`, and his tip ("Hit his head when the jaws close") must go: nobody hits him now. His defeat text fits as it is.
3. The guardians' base came by cherry-pick (f295376f7e4dde74a6edec4847cf6a547b04fd51), not by merge.
4. levels.test whole, drawcheck, clipcheck with him in the list.

## All his words, in order
| When | Who | Words |
|---|---|---|
| one opens | Dot | Get on his back! He can't bite there! |
| first bite | he | Ptoo! All fur. |
| help | Dot | When he tips, run up to his tail! |
| won | he | Hmpf. Then we go where it is deep. |
| two opens | Dot | His bite can throw you to the vine! |
| then | he | Come closer. I can hardly see you. |
| first bite | he | Ptoo! Still fur. |
| after a bite | Dot | Be on his tail when he bites! |
| 12 s without a lamp | Dot | Go closer! His bite lifts you! |
| help | Dot | Lure him! Then back to his tail! |
| won | he | My jaw is tired. Is that the village? |
| three opens | Dot | They're coming along! Keep him level! |
| each steps on | the three | Hello. / Room? / Morning. |
| first wave | Dot | A wave! To the front, then back! |
| help | Dot | They go one way. You go the other! |
| one falls in | he who fell | Oh. |
| given on Easy | he | Oh, hold on tight, then. |
| the end | he | Upside down! / It stays crooked. |

## The card at the end (the lead, 12-29)
At the top of the picture both ways up: UPSIDE DOWN big (`row.won`), Crocus Rex small on its own line (`row.name`). So far only the toy page draws it (`src/toy/FerryToyApp.tsx`, `.mt-end`). No screen of the real game shows a guardian's card yet: `guardCard` is used by the toy pages alone, so whoever joins 2-10 draws it in the game the same way.
