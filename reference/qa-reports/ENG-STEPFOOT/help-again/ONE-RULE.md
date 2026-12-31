# One rule: who stands at a place and gets nowhere hears Dot's help again (ENG-STEPFOOT, Thu 12-31; for the release after tonight's)

The lead's yes of 12-31: one rule in the engine instead of seven cures. `src/game/saidAgain.ts`; every line of HELP goes through it (PieceHost.help, a kit's stuck help), new pieces' too.

- He has not moved from the spot: the same words again every 20 s; a way shown to who has lost his (8-4, 3-7) every 40 s.
- It ends when he goes (120 px from the spot for over a second, once a thumb has been on the glass; a hop on the spot is not going), when it is done (passTip, helped, a cleared line) or when newer help comes. Knocked back or shaken off with no thumb on the glass he has not gone on (9-3 and 8-1, Easy).
- Never over a card, a talk, a look round or an entrance: it waits, and 3 s more. Paused, or with a story panel up, the whole step stands still. In a guardian's fight it never speaks.
- A piece that says it again by itself goes first, at its own pace, and the rule takes over after its last word: 8-3 at 10, 30 and 50 s; 9-9's gates every 25 s. (My first version spoke in between there, twice in five seconds: ownWords.test.ts was red, and the pace is handed over now, LostLine.pace.)
- A repeat stays up for its reading time only. The first film had it up 16 s of every 20 (an untapped card stays three times its reading time); now it is 5 s up and 15 s clear. The first showing keeps its three times. This goes for 9-7's and 9-5's repeats too.
- Three pieces never said that their help was done: the coal (a hit), the lamp road (a lamp lit), the stick insect (a row let by). They do now.

## Seen, four minutes standing, Normal (seconds)

| level | before | now |
|---|---|---|
| 8-2 | 12, then nothing | every 20 |
| 8-3 | 10, 30, 50, then nothing | every 20 to 21 |
| 8-4 | 20, 40, then nothing | 20, 40, 72, then every 40 |
| 9-3 | 6, then nothing | every 20 |
| 9-4 | 23, then nothing | every 20 |
| 9-9 | 12, 34, 66, then nothing | 12, 34, 66, then every 20 |
| 3-7 | 20, 40, then nothing | 20, 40, 72, then every 40 |

On Easy, all of Worlds 8 and 9 and 3-7: the same, and it found two more that were silent for good, both cured: 9-3 (11, then nothing: the embers push him 130 px back) and 8-1 "Stay on the leaf. When it shakes, jump!" (6, then nothing: the leaf shakes him off).

Who plays on: every level with a played hand, both settings, 62 runs, 143 minutes: the rule said nothing, not once.

`saidAgain.test.ts`: 13 tests. Red on today's engine for 8-2, 9-3, 9-4 (as asked). The guardian's test is red when the rule is let into the fight.

Films on the running game: 8-2 upright and 9-4 sideways, 100 s each, looked at: her card stays off him and off the ember that copies him, and is gone between two repeats.

Not covered: help that is not sent as help (a plain tip or a lesson is said as before), and the general struggle help of the page (it answers misses, and who misses is moving).

One test asks for something else now, by the ruling: directLevel84 wanted who stands still on the way home to be told "once, and once more" in 80 s; now her two, and then the rule's.

CHECKED: 740 neighbour files, 7443 tests: 737 green at once; the three red ones were 9-9's gates and 8-4's (both above) and one that reads a story file my slim worktree had not got. All three green on the final code, and with them the 52 files the last edits touch (688 tests). tsc, build, chunkcheck, artcheck, knowncheck, generality.
NOT RUN: thirteen long files among the neighbours (behindHimPlay, easyMode, fallEnds, dark, darkBots, darkBotsLip, w3Noise, handMadePace, heldBots, levels, w1Overhang, w5RealReachEasy, zones), the ten waitedForW files, the full list, a phone. The films are from before the last edits (the pace, the thumb): nothing on the screen changed after them.

## The second commit (the lead, 12-31, 4:37 PM)

- A repeat is up as long as its words need, 2.5 s at the least and 6 at the most, and goes by itself; then she is away till the 20 s are round.
- 9-5 says it in two ways by turns: "Flick up and across. He hops up!" / "One flick, one step. Up and across!"
- 9-7: from its second time on the card goes by itself, for who throws and misses too.
- Seen on the first film: 9-7's second card still said "Tap here when you've read it. I'll wait!" and left four seconds later. A card that goes by itself does not say so any more; the hint comes on the next card that does wait.

Filmed on the running game, first visit: 9-5 upright (up at 21, 41, 61, 81 s, each for 4 to 5 s, the two ways by turns) and 9-7 sideways (21, 41, 61 s, 3.5 to 4.5 s each), looked at.
CHECKED: clipcheck PASS (30 known) on the FIRST commit's build; for the second: the 65 files that read Dot's lines (845 tests), the 68 that use her queue, the walls or the trees (782), tsc, build. NOT RUN on the second: clipcheck, the other neighbours.
