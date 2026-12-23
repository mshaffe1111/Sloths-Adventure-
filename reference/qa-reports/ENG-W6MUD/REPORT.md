# ENG-W6MUD: soft mud, Dot's place, the jackfruit, and what grew out of them (World 6)

**State:** every piece is built, tested and looked at, on `t-eng-w6mud`; ENG-W6A joins it to World 6. One check still runs: the wide test files, second round.
**Next step:** read the wide run (`logs/wide.txt`); ART-W6's pictures go in by name; then the joined tree's look at Dot asleep in 6-4.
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
| Test files that import a file I touched | first round, 549 files on 8f02d868: 10 files red, 9 of them on the brief's list of known reds; the tenth, w5ReachPieces, was red on my first base too and is green on the base now. Second round, 883 files on 5f98d82c7: still running at 12:50 PM: 185 done, none red | - |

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
| mudBank | 80 to 230 wide at the water, 36 over it and 122 under | drawn to the row's width |
| the bodies: mudwall, mudbite1, mudbite2, mudplug, and the mound with two bites | the row's own | baked in `bakeBody`; ART-W6 paints them by these names |

## Owed
- Dot asleep with the tide's real reader (`had`): tested with a stand-in for it only. The joined tree must show it in 6-4.
- `bell.on` needs the same reader.
- The light and the footprints are not in any drawcheck spot: their cost above was measured by hand.
- A plug beside a root marked for the claw is not refused yet: one line in `clawRootFaults`, once a level has both.
- Painted pictures (ART-W6).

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

## Hours
Start 10:04 AM, this page 12:50 PM. Work for this lane alone; no Hugging Face job, no money spent.

## The planted faults that stayed green
- *Prints in the air*: taking out the "is he on the ground" test changes nothing, because in the air he stands on no floor and no floor means no print.
- *It has a lip again*: a shut wall given its lip back is still not climbed, because the rock over it leaves no room to stand there.
