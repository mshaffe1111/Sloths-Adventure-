# ENG-W6MUD: soft mud, Dot's place, the jackfruit, and what grew out of them (World 6)

**State (5:09 PM):** the first half (mud, Dot, jackfruit, light) is in World 6's base; so is the second half up to 3a457d389 (ENG-W6A: f674a7d5d). 57e97c2b3 (6-7 in fallEnds and flowerReach) is with ENG-W6A for the join of all nine.
**Next step:** nothing in work. ART-W6's pictures go in by name; Matt's ear on World 7's breath.
**The second half, newest first:** how waiting counts in the pace test · the bubbles over a floor that is none (`gray-shallows-6-1.jpg`) · the V's mud bank (`mud-bank-6-2.jpg`) · one gray clay for all of World 6's mud (`mud-one-look.jpg`) · World 7's breath (`src/audio/stoneBreath.ts`, in the face-stone toy; nobody has heard it yet) · the court's wall for 7-3 (`COURT-WALL.md`; its last rule went into ENG-W6LIGHTS's chairs as a patch, `handover/`) · the pace test: a hand-made level asks no less than a rolled one (`handMadePace.test.ts`, `tools/inspect/wayPace.ts`) · the tide walked twice (`src/game/tideCheck.ts`) and the rolled lists (`ROLLED-TO-HAND.md`).
**The branch:** t-eng-w6mud holds World 7 from dc8f7f8af on. World 6 takes single commits from it, never a merge.
**For a level builder:** `LEVEL-BUILDER.md`, beside this file. Toys: 6-90 (`#fixture=softmud`), 6-91 (`#fixture=dotplace`).

## What is built, and where
| Piece | Rules | Runs and draws |
|---|---|---|
| Soft mud: wall, mound, plug; what it holds; the light in a dug hole; the spoon to its table; digging under water | `src/game/softMud.ts` | `pieces/mudPiece.ts`, `mudArt.ts` |
| Dot's place: near, first, gone, her seat (asleep, awake), over the water | `src/game/dotPlace.ts` | `pieces/dotPlacePiece.ts` |
| His footprints | `src/game/footprints.ts` | `pieces/footprintsPiece.ts` |
| The jackfruit, up and down | `src/game/jackfruit.ts` | `pieces/jackfruitPiece.ts` |
| The lunch bell and the quiet birds | `src/game/lunchBell.ts` | `pieces/bellPiece.ts`, `src/audio/farBell.ts` |
| Teaching lines that go when he has done it (`deeds: true`) | `src/game/teachLines.ts` | `direct/lay.ts` |
| The picture in deep water | `src/game/deepDive.ts` | `engine.ts` updateCamera |
| The V's mud bank (ENG-W6A's file, that drawing only) | - | `theVArt.ts` drawMudBank |

Hook lines in shared files are marked ENG-W6MUD (`grep -rn ENG-W6MUD src tools`).

## The bar
Head for each run is named; the drawing of the light was cut to half its area after 5f98d82c7 (ace0e9d5e, its tests re-run). Logs in `logs/`.

| Check | Result | On |
|---|---|---|
| Bots, seeds 1-12, every bot, both settings, touch | 6-90: 108 of 108. 6-91: 108 of 108 | 5f98d82c7 |
| The skill for mud off | no bot reaches the door (softMud.test) | ace0e9d5e |
| The hand: wall, and plugs 76, 100, 120 px; three hands, both settings, 300 tries each | 0 misses in 7,200 | ace0e9d5e |
| Jumping, gliding, being carried, swimming at shut mud | 0 through: 1,152 jumps on each setting; DIRECT-64's own test on 6-4, 0 of 80 at each of seven walls | a2305fb08, 54ed603f7 |
| Lock, 204 builds of 102 stages | 204 unchanged against World 6's base 0269276190 | 5f98d82c7 |
| drawcheck, upright and sideways | 6-90, 6-91, 6-70: 6 of 6 pass; the worst 5.03 screens (limit 7.5), 98 draws (limit 400) | 5f98d82c7 |
| Cost at its worst, 6-4 with the sea in, this machine's software renderer | the light: 2 draws, about 5 ms on 40 sideways, nothing measurable upright. A screen full of footprints: 52 draws sideways, 16 upright, under 1 ms | ace0e9d5e |
| Camera in deep water | four phone sizes: never out of the picture, 40 px a frame at the most; six dives in 6-4, both shapes: 23 px. Camera and swim test files: 59 of 63 green, the other 4 with the same reds as on my first base | 7f14b73d8 |
| Bots on ENG-W6TIDE's 6-72 and 6-73, seeds 1-3 | 54 of 54, joined locally | 70cd74ae4 |
| tsc; generalitycheck | clean; 24 literals, 24 known | ace0e9d5e |
| My own tests | softMud 14, dotPlace 9, footprints 4, deepDive 3, lunchBell 4: 34 of 34 | ace0e9d5e |
| Planted faults | 45 of 47 turn a test red; 2 did not, because a second guard already stops the same fault (see below) | - |
| Test files that import a file I touched | first round, 549 files on 8f02d868: 10 files red, 9 of them on the brief's list of known reds; the tenth, w5ReachPieces, was red on my first base too and is green on the base now. Second round, 883 files on 5f98d82c7: still running at 12:49 PM: 185 done, none red | - |

Stills, both shapes, all looked at: `wall-and-mound`, `plug-and-what-it-held`, `dot`, `dot-over-water-and-seat`, `jackfruit`, `light-in-a-dug-hole`, `footprints`, `digging-under-water`, `spoon-to-the-table`, `deep-dive-in-6-4`, `the-V-mud-bank`.

## Stand-ins for ART-W6 (size in game px, Pokey stands 89)
All in one lookup, `mudPic` in `mudArt.ts` (MUD_FRAMES), but the jackfruit (JACK_FRAMES in `pieces/jackfruitPiece.ts`) and the bank (`mudBank`, V_FRAMES in `theVArt.ts`).
| Frame | Size | States |
|---|---|---|
| lump | 72 x 72 | 5, no two alike |
| puddle | 240 x 72 | 1 (Matt's own mud) |
| bubble | 26 x 26 | 1 |
| crab | 88 x 75 | 11: 7 walking, 4 snapping (Matt's own) |
| spoon / lunch | 22 x 64 / 52 x 46 | 1 each |
| cloud (mud under water) | 96 x 80 | 1 |
| print (his footprint) | 27 x 13 | 1, walking right |
| mudBank | 80 to 230 wide at the water and 72 more to each side under it, 36 over the water and 214 under; its foot fades out | drawn to the row's width, before the roots' legs |
| the bodies: mudwall, mudbite1, mudbite2, mudplug, and the mound with two bites | the row's own | baked in `bakeBody`; ART-W6 paints them by these names |

## Owed
- Dot asleep with the tide's real reader (`had`): tested with a stand-in for it only. The joined tree must show it in 6-4.
- `bell.on` needs the same reader.
- The light and the footprints are not in any drawcheck spot: their cost above was measured by hand.
- A plug beside a root marked for the claw is not refused yet: one line in `clawRootFaults`, once a level has both.
- Painted pictures (ART-W6).

## The second half, counted
| Check | Result | On |
|---|---|---|
| The tide walked twice: 6-4, the low water toy, the mill (three wheels in any order) | whole; nine planted faults red | 641ef47da |
| What it found in 6-4 | a petal in the keel, a heart in the earth, two pairs on one spot, a petal touching a heart, a slot nobody can walk into: all cured by DIRECT-64 | 2b50ee3d2 |
| Lock, 102 stages | unchanged against World 6's base bae887914 | 641ef47da |
| levels, easyMode, stageQuality, fallEnds, flowerReach, openWater, walkUnderSlot | green | f07b9eb03 |
| All nine of World 6 faked as hand-made: 68 files | 8 red. Six cured (e47c1d06f); w6Stages is the old 6-8's and goes with it; zones was my trial's own fault. gen2/dark runs over 15 minutes and was cut off both ways: its one changed test is green alone | e47c1d06f |
| The pace test on the hand-made levels, seed 1 | 6-2 whole; 6-1, 6-3, 6-4, 6-5, 6-8 each missed something and each builder was told where. Cured by their own runs so far: 6-1, 6-4 (REPORTED) | 2:16 to 3:05 PM |
| The court's wall | all 120 orders; 3,240 climbs by three hands, every one up | a0cb357cd |
| The next but one, in ENG-W6LIGHTS's chairs | their tests 11 of 11; 24 rows of 120 climbs, no fall; the last climb without looking 12.2 s, 8.7 before | on 8a22561d9 |
| World 7's breath in the game's own mix | the bed -28 to -37 dB, footsteps -17 to -25, the breath in -40 to -21, out from -22 | e2a757786 |
| Gray with a floor close under it (6-1's turning pool): slow bubbles in every gap over it, before he steps in (picture: gray-shallows-6-1.jpg) | 4 tests; seen on the page in both shapes. Of the hand-made 6-1 to 6-5 and 6-8, only that pool has them. His ankles are ENG-W6A's (3e7f62785) | af6a181c9 |
| The V's mud bank (picture: mud-bank-6-2.jpg) | one solid gray heap before the roots' legs; its test is red on the old paint; seen upright at all four places in 6-2, sideways at two | 7c91b5370 |
| The pace tool's waiting, as the lead ruled (3:57 PM): he stands still while something on the clock shows itself in his picture, 4 s at the most between two deeds. Asked of every piece by what it tells Dot (guideDangers). It cannot see a piece that tells Dot nothing: a back about to sink, a tide or a wheel on its way, creaking boards, a light about to go | Six levels read both ways on the same runs (logs/pace-six-levels.txt): only 6-1 Normal changed colour, 25% idle to 17%. 6-5 is red before and after: its bot is lifted out once | 533797803 |
| fallEnds on a level whose gray follows him (6-8), whose gray a tide owns from the start (6-7), and past a root he catches | whole on 6-1 to 6-5, 6-7, 6-8, 6-9, both settings, each planted fault caught; six older levels green | 57e97c2b3 |
| flowerReach where no earth is thick enough, over the animals' backs, and with no petal at all | every level with mud or a tide goes red with a petal in a rock; all levels green but two petals of 6-3 on each setting, too close under a bough: Matt's rule of 10-23, DIRECT-63's to move | 57e97c2b3 |
| stageQuality on a level that comes home (6-4) | played by the bots, 160 and 151 s, not read by the model as 7 s; 25 of 25 | 3a457d389 |
| The wide run, 883 test files (logs/wide.txt) | 878 green. w5Tempt was red and is cured; validate and world1 have the same nine reds on main, known by name in the workflows; libstage and registrycheck were cut off at 25 minutes, no result | three trees, named there |
| "Nothing past the shrine", for a level that comes home (6-4, DIRECT-64's find) | asked against the engine's own walls; green with 6-4 laid by hand | c14df0c22 |

## Found, not mine
- Water's tint stops at the top of a hanging rock: a straight-edged strip under it. ENG-W6TIDE has it.
- The route tool planned the way home through mud he had left shut. DIRECT-64's patch is with ENG-W6TIDE.
- 6-4's nest to its door ledge, 200 across and 100 up, is more than the bots' way-finder allows (150 at that height). DIRECT-64 knows.
- The herd's teaching cards stood about 4 s too long; so did the claw's, which is cured (86f9e3bbf). Both lanes know.

## Learned, for the next builder
- **Jump at everything that is meant to stop him.** My walls passed 216 bot runs and thousands of tries of the hand, and a double jump went through them: no test of mine had ever jumped at one. DIRECT-64 found it.
  A thin rock lets him up through its underside, so what hangs from a rock must be shut all the way up through it.
- A wall in the water, a wall under a roof and a wall on land are three tests, not one.
- A commit that does not wait for its tests will one day go out red. Mine did twice today, both times on a new test that was itself wrong. Now one script checks, then commits.
- A wide search-and-replace changed four files that were not mine. I saw it before any commit and put them back. Replace by file, never by folder.
- Look at a piece in the level it is for. The deep-water camera, the strip under the rock and the missed spoon showed only there.

- **A test that only a rolled level is asked is a test that will vanish.** When a level is laid by hand, ask first who asks it now what the rolls were asked. Two answers were weaker; the played test that put them back found something in five levels of six the same hour.
- **Fake the future once.** Making all nine levels hand-made in a throwaway tree showed eight more tests that would have gone red one by one over two days.
- **Two lanes built 7-3's wall in the same hour.** Neither of us knew. Ask the lead who else holds the piece before the first line.
- **Never shoot stills from the tree you are typing in:** every save reloads the page. A copy of `src` and `tools` beside it costs a second.
- **e969c814e did not do what it says.** It was to turn the V's mud bank gray and changed one word in another file; the bank stayed brown, and I had handed it out as done. After a commit, read what it changed (`git show --stat`), and look at the thing itself, not at its neighbour. The bank has a test for its colours now.
- 7c91b5370 was pushed before its tests had run: I gave my own script a pattern that matched no test. They ran after it, 185 green, before anybody had the hash.
- **Look in World 6's base before a wish that came from a level.** ENG-W6A had built half of the bubbles for DIRECT-61 while I built the same half.
- A long run in the background has a time limit. Mine was cut off at two hours and I had said it was running. Look at the run before you say so.
- A test that imports the bots brings a page with it, and with a page the level list builds other stages: stageQuality went 8 red. Play the level in a process of its own.
- **The cure for a crash on one level must itself be run on every level.** My new plant in flowerReach crashed on 6-7, which has no petals, just as the old one had on 6-8, which has no earth.

## Hours
Start 10:04 AM, this page 12:49 PM. Work for this lane alone; no Hugging Face job, no money spent.

## The planted faults that stayed green
- *Prints in the air*: taking out the "is he on the ground" test changes nothing, because in the air he stands on no floor and no floor means no print.
- *It has a lip again*: a shut wall given its lip back is still not climbed, because the rock over it leaves no room to stand there.
