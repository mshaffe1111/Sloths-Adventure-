# 2-10 THE FERRY: turnover (DIRECT-64)

Written 3:55 PM ET, Sat 12-26. **Paused by the lead at 3:53 PM. Nothing new till they write "go on".** Read this first; NOTES.md is from 3:40 PM, before the rounds went on the frame, and is stale where the two differ.

## Where it stands
All three rounds now run in one go on ENG-W6HERD's guardians' frame: hearts, first miss free, mercy, words, lost lives, Easy and the end are the frame's, not mine.
- `src/game/ferry.ts`: the rule alone. `src/game/pieces/ferryPiece.ts`: the frame's own piece with his back under it. `src/game/direct/ferryHarness.ts`: his row, all his words.
- Three to get in each round on Normal, two on Easy: tips, great throws, parts of the crossing.
- Between the rounds he swims: the bank goes away, the liana on its bough comes by, and goes again. Nothing goes dark.
- The bite is as W8-PITCH-2 asked: his head turns back, Pokey slides in, it shuts for a beat, he is spat out at the middle.

## The lead's rulings of 3:50 PM
| Ruling | State |
|---|---|
| The bite first, as W8-PITCH-2 says | built, tested headless |
| The dunk stays free | done. On Easy it counts toward "given", which costs nothing |
| The liana hangs from a bough across the top | drawn, NOT SEEN on the page yet |
| Round three: they walk slower and stop a second before each looks | built, NOT SEEN on the page yet |
| On the guardians' base, its hearts, misses and Easy rules | done |
| READ-1 plays it cold after the bite | not asked yet; film it first |

## Measured, headless, by the frame's three assumed people (rounds one, two, three)
| Hand | Normal | Easy |
|---|---|---|
| knows it | 17, 34, 21 s | 13, 25, 21 s |
| ordinary | 18, 46 to 64, 21 s | 13, 25, 22 s |
| child | 17 to 23, 77 to 116, 21 s; one or two hearts | 13, 25, 24 s |

## CHECKED
tsc clean; ferry.test 16 of 16; guardian, setDowns, pieceSounds and ciTests 32 of 32; generality check PASS. The page builds.

## NOT RUN
- **The new page has not been opened or filmed**, neither way up. The pictures 1 to 8 here are from before the frame.
- The whole test list, drawcheck, clipcheck, sound by ear, a phone.

## Worst first
1. Nobody has seen the seams: the river going by, the liana sliding in, the tail throwing him on when he stands on the bank.
2. Round two is long for the child's hand on Normal, up to 116 s. Three great throws may be one too many.
3. On Easy the frame gives a round to a held thumb too, after 6 misses or 60 s. Won it is not; the test says so. The lead's to say if that is right with "a held thumb never wins a round".
4. Easy, no thumb on the glass and still on the bank: nothing happens for ever. That is the frame's rule (nobody is playing).
5. The card says "UPSIDE DOWN · CROCUS REX"; storyBosses.ts has no word of its own for him yet.

## The next step
1. `python3 tools/testlink/build.py --toy w210`, film all three rounds and both seams, upright and sideways, Normal and Easy; a lost life in the mouth too.
2. Cure what the film shows, new pictures, NOTES.md written anew.
3. Hash to the lead; W8-PITCH-2 plays it again, READ-1 cold.
4. Said yes to in gray: send ART-W6 the final sizes and where head and tail turn. They paint the three parts by code in his own colors at $0 (their trial: reference/art/w2-ferry/ferry-trial.webp on t-art-w6). His back cannot be stretched out of the old paint; no bought picture is needed.

## For whoever merges
The frame came by cherry-pick of c2c7eabcabeb2df6fd4657a91884b70e76d6cb12 and 31740772ce8c90ef7191b8786511286495a6dce6 (f295376f7e4dde74a6edec4847cf6a547b04fd51 here), not by a merge: that tree and this one differ in other levels (15 conflicts, none of them the guardians'). "31740772ce26" in the lead's word is that second commit.
