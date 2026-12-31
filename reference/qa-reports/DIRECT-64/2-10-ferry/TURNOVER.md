# 2-10 THE FERRY: turnover (DIRECT-64)

Written 5:00 PM ET, Wed 12-30. IT IS THE REAL 2-10 NOW (direct/level210.ts), on the one guardians' base 20061a4507. The toy pages w210 and w210p still show the same layout alone.

## What went out with the old fight
bossDefs 2 (CROC), bossBot's hand for it, lairCroc.ts, lairCrocObjects.ts, three lair pictures, the flood with its piranhas (bossArt.ts), three props of the effects sheet (their pixels still lie in boss-fx.webp), the float line, his lists in ten tests.
Kept on purpose: crocSprite.ts, croc-anim.webp, croc-atlas.webp. The story scenes and the map's crest draw him from them.
Rules those tests held moved to a guardian who is still fought (the crash into the wall: the General; a body that never hurts, the closing flicker: 3-10; the taps in the entrance: 5-10).

## What only the real game showed
1. The level's walls close at the exit, and it stood beside the start: Pokey was held fast. It stands at the far end now (test).
2. The frame keeps every line down but its own words. Six of Dot's hints went past it: the toy page showed them, the game never did. They are words of the row now, called by name (`FerryRule.cues`), and level210.test.ts forbids the old way.
3. JOIN THE ONE CLEAN COMMIT, NEVER THE BRANCH t-direct-64. The branch once held 3-10's files from an older base and took them out again: joined before 3-10, git drops 3-10's page without a word and calls ten more of its files deleted (tried, 12-30). The clean commit has 2-10 alone, straight on 20061a4507; with it all of them stay.

## Files of his own
| File | What |
|---|---|
| src/game/ferry.ts, ferry.test.ts | the rule, 49 tests |
| src/game/pieces/ferryPiece.ts | the guardians' frame's piece with his back under it |
| src/game/pieces/ferryPaint.ts | draws him |
| src/game/direct/level210.ts, level210.test.ts | the level: his row, all his words, the layout; 8 tests of the real one |
| src/game/direct/ferryHarness.ts | the toy's id |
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

## All his words, in order
| When | Who | Words |
|---|---|---|
| one opens | Dot | Get on his back! He can't bite there! |
| first bite | he | Ptoo! All fur. |
| help | Dot | When he tips, run up to his tail! |
| halfway up while he tips | Dot | Higher! Right up to his tail! |
| won | he | Hmpf. Then we go where it is deep. |
| two opens | Dot | His bite can throw you to the vine! |
| then | he | Come closer. I can hardly see you. |
| first bite | he | Ptoo! Still fur. |
| after a bite | Dot | Be on his tail when he bites! |
| 16 s without a lamp, and no help said | Dot | Lure him! Then back to his tail! |
| help | Dot | Go close! When he gapes, run back! |
| won | he | My jaw is tired. Is that the village? |
| three opens | Dot | They're coming along! Keep him level! |
| each steps on | the three | Hello. / Room? / Morning. |
| first wave | Dot | A wave! To the front, then back! |
| the first one is on | Dot | They go one way. You go the other! |
| help | Dot | Stand where nobody else stands! |
| one falls in | he who fell | Oh. |
| given on Easy | he | Oh, hold on tight, then. |
| the end | he | Upside down! / It stays crooked. |

## The card at the end (the lead, 12-29)
In the real game now, one for all guardians (commit 6124ff21db): a row's `won` stands big at the top for 3 s, the name small under it, clear of the head (`GuardianPiece.endCard`, engine `onCard`, `components/GuardCard.tsx`); then the level is won. A row without `won` ends as ever.
The talk after it says CROCUS REX alone: storyBosses.ts gets `won: ''` for him as the real 2-10 is joined (the lead, 12-29; guardianFaults says so where it is forgotten).

## One more line in the engine
`FocusBox.holds` (with still 'both'): no flight moves the view. Unset, nothing changes; only round two of 2-10, sideways, sets it.

## The words that changed after DIRECT-53
Round one, halfway up: "Higher! Right up to his tail!" (twice at the most). Round two: "Lure him! Then back to his tail!" first; the help "Go close! When he gapes, run back!". Round three: "They go one way. You go the other!" as the first one is on; the help "Stand where nobody else stands!".
