# World 6 leaves the rolled lists: asked before, and who asks it now (ENG-W6MUD, 12-23)

A level laid by hand (`src/game/direct/registry.ts`) now leaves the rolled lists **by itself**: `GEN2_STAGES` holds no stage that is in `DIRECT_LEVELS`. Nobody edits a list for each level any more. The rolled tests ask only the stages still rolled.
Where a test only needed *an example* of a rolled stage, `rolledSample.ts` gives the first one still rolled, and fails in words when there is none left. **No test was loosened to get green.**

## Every line the rolled tests asked of a World 6 roll
| Asked before | In | Asks it now, of a hand-made level |
|---|---|---|
| The level check finds nothing wrong | w6, w6Game, game | `levels.test.ts`, every level the game plays. With a tide it is walked with the sea out **and** in (`tideCheck.ts`) |
| Easy never needs a full hold of the button | game | `easyMode.test.ts` |
| Never more than 2300 px without a flag; a flag clear of the animals | w6Game, game | `levels.test.ts`, `flagSpan.test.ts` |
| Easy: a heart by each flag, never more animals | w6, game | `easyMode.test.ts` |
| Easy is not made easy twice | game | **new** `handMade.test.ts` |
| A fight's goal is at most four fifths of its animals | game | **new** `handMade.test.ts` |
| Nothing hurts in the first five seconds | w6, w6Game | **new** `handMade.test.ts` (both ways from the start, a level may begin leftward) |
| Its pictures are asked for before it starts | game | **new** `handMade.test.ts` |
| A climbing vine is clear of the bough it goes up to | game | **new** `handMade.test.ts`, World 6 on |
| Falls end: a life in deep water, soft everywhere else | w6 | `fallEnds.test.ts`; the water's own rows, `waterFaults` and `tideFaults`, are refused as the level is laid |
| Long enough: 2:00 for the quick player | w6, w6Game | `stageQuality.test.ts`: 125 s for the typical player and **95 s for the quick one. That is a lower floor for the quick player than the rolls had.** The level's own bot runs carry the 2:00 (6-4: 2:15 and up) |
| No quiet stretch over 4 s, under a fifth quiet | w6 | `stageQuality.test.ts` asks only for no empty 2400 px. **Weaker.** The 4 s is the brief's, and each level's report answers it (6-4: 5.2 s at the longest, on the way home) |
| Each new animal and hazard is taught first | w6, w6Game | **No shared test.** Those lines were the rolls' own words (W6_TIPS). A hand-made level's words are the lead's, held word for word by its own test (6-4: "the words, verbatim, each held in one place") |
| Nothing crumbles | w6Game | Nobody, on purpose: Matt allowed it on 11-02, once taught, and whole again when he comes back |
| The petals the main site lays (6-2 73) | walkedPath | The same number for a rolled stage: 6-4 65 and 8-6 149 stand beside 6-2 73, read on the live main and here alike |
| Which rolls ship, 16 to a stage, each once; the rolls differ; the layout number; a retry keeps its roll | w6, w6Game, game | Still asked of what is rolled. A hand-made level has one layout, so there is nothing to ask |
| Its puzzle room once; every liana on the quick road swung | w6Game | Still asked of what is rolled. By hand they are the level's own rows and its own test |

**Two lines are weaker than before, and one has no shared test.** They are the lead's to rule: I can put the 2:00 and the 4 s into `handMade.test.ts`, asked of World 6 on, once two or three of its levels are in to try them on.

| Its shipped seeds still build and pass; no soft floor under a bank's foot | seeds, gen2Pits | Still asked of what is rolled. A hand-made level plays none of its old seeds, whatever row the table still has; its floors are the level check's |

## What a level's builder still adds by hand
One row, as every hand-made level before it: `'6-4': 0` in `src/game/levelSeeds.ts` (levels.test: "missing seed for 6-4"). Its rows in `gen2/seeds.ts` may be deleted any time.

## The tide, walked twice (`src/game/tideCheck.ts`)
The level check walks a level with a tide from its start with the plug that brings the sea still whole; then again from where he stands as it opens, and from the flag he goes back to, with the sea in; and so on through every order he can do things in (three wheels: every order of the three). **After anything he can do he must still come to the door.** A flag or a petal is right when one of the walks comes to it; anything else wrong in any walk is wrong. It takes the place of ENG-W6TIDE's first cure in World 6's base, which called a level good when any one state reached the door.
Planted, all red: a sea that comes in gray, so the road he came by is gone; a wall between his flag and the sea; a plug he can never get to; a petal nothing reaches; a petal in the earth; a petal on a petal, deep in the water; the mill with a raft that stops short, and with a wheel out of reach.
**What it found in 6-4 as it stands (a7d54b647), told to DIRECT-64:** a petal inside the keel's wood (2960, 1276); on Easy the first heart in the earth (1680, 1174); two petals on one spot, twice (1510 and 8195); on Easy a petal and a heart touching (5460); a walk-under slot at 2920 he can never walk into, since the keel stands there. And the flags' own rule: 2380 px between the first two, 3670 from the last to the door (the rule is under 2300 and under 2000).
**A mistake of the old check it cures:** a level that goes up has no wall at its door in the game, but the check said that whatever lay past the door was lost.

## Tried
All nine levels of World 6 made hand-made at once (copies of 6-4, in a throwaway tree). Which files were run so, and what they said: `logs/nine.txt`.

## Found on the way, not World 6
Climbing vines that top out inside wood, by the rule the rolls were held to: 5-4 (x 13026; Easy also 13094 and 15885), 5-7 Easy (x 2940), 5-9 (x 1270, 2164, 6110). Sent to ENG-W5JOIN. Nobody has looked whether it shows.
