# What Worlds 6 to 8 still carry and nobody uses (ENG-W6LEAF, Tue 12-29)

**A list only. Nothing is taken out.** Measured on REL-52's base cbdba45184. For the release after 0.10.30, on the lead's word.

## In short
| | Download, for every phone | On top, per level |
|---|---|---|
| A1, A2 code (old roller's kits and their rolls, art catalogs) | 1,074 KB of script (168 KB packed) | nothing to unpack at a level's start |
| B files that can go | 358 KB | World 7: 6.8 MB less picture memory in 9 levels; World 8: 3.1 MB less in 10 |
| C files that stay, but are asked for in vain | 0 | 7.7 MB less in 6 levels (puzzle kit); World 7: 3.1 MB (dirty water) in 10, 2.4 MB (crumbling tile) in 9 |

"For every phone" is meant literally: the service worker fetches the whole game ahead, 1,507 files, 225 MB. A file nobody uses is downloaded by everybody. Picture memory is width x height x 4, as a phone holds an unpacked picture.

## How each line was proved
1. **The build's own file list** (vite build of the base, `asset-names.json`, and the import graph out of the same build), not a search by name.
2. **The level's own data:** all 30 levels of Worlds 6 to 8 built, Normal and Easy, and asked what they hold. No puzzle room, no crumbling tile of World 7's, no river, no dirty water, none of the old animals in any of them. Then all 102 levels, 8 layouts each, both settings, so that nothing goes that Worlds 1 to 5, 9 or 10 need.
3. **The running game:** each of the 30 levels opened in the browser, Normal and Easy, 60 runs, walked from floor to floor, and every picture it fetched followed until it reaches the screen, copies baked from it included. (The game draws each picture once at 4 x 4 px to warm it up; that does not count.) Eight levels again with a stop at every liana.
4. **For the code:** the base built once more with the kits cut off, in a scratch copy: it builds, and the sizes below are that difference.

**What this proof does not see:** the walk is no play. Guardians (6-10, 7-10, 8-10) and the flight of 8-6 are hardly walked, so nothing here rests on the walk alone. And what only a fight or a piece makes while he plays is not in a built level either: for each file in B I read who draws it and when.

## A. Code
### A1. The old roller's kits of Worlds 6 to 8
All 20 levels it had a kit for (6-1, 3, 4, 5, 6, 7, 9; 7-1, 3, 5, 6, 7, 9; 8-1, 2, 3, 5, 6, 8, 9) are hand-made in `src/game/direct/` now. `GEN2_STAGES` is empty: the game never rolls one. The kits ship because `gen2/game.ts` still names them.

| File | Bytes in the bundle, before packing | Why dead |
|---|---|---|
| `gen2/seeds.ts` | 268,206 | the 16 checked rolls of each of those 20 levels, no others |
| `gen2/worlds/w8Sections.ts` | 68,084 | 8-1 to 8-9's old sections |
| `gen2/worlds/w6Ground.ts` | 35,402 | 6-1 to 6-9's |
| `gen2/worlds/w7Ground.ts` | 29,145 | 7-1 to 7-9's |
| `gen2/worlds/w6Swing.ts`, `w7Swing.ts`, `w8Swing.ts`, `w8Branch.ts` | 16,238 + 9,825 + 8,659 + 9,527 | their liana and bough sections |
| `gen2/worlds/w6Rooms.ts`, `w7Rooms.ts`, `w8Rooms.ts` | 7,770 + 4,819 + 10,863 | their puzzle rooms |
| `gen2/worlds/w6.ts`, `w7.ts`, `w8.ts`, `w6Game.ts`, `w7Game.ts`, `w8Game.ts` | 7,599 + 7,370 + 9,656 + 924 + 686 + 2,268 | the kits themselves |

**Saves, measured:** 344,836 bytes of script, 61,992 packed (rolls 191,812; world-6-parts 68,782; oldgen 61,393; world-7-parts 22,812).
**Must be changed with it:** `gen2/game.ts` (GEN2_KITS), `stageSheets.ts` (three lists it reads from the kits: see C1), `rolledSample.ts`, `tools/gen2/curate.ts`, `tools/gen2/toySeeds.ts`, `tools/engine/generalitycheck.ts`, `tools/art/shot-w8.mjs`.
**Stays:** the roller itself (`gen2/pipeline.ts` and the rest): 22 levels of Worlds 1 to 3 (guardians included) are not hand-made, and other code reads it. How much of the roller they still need I have not looked at.

### A2. The art catalogs of Worlds 6 to 8
`src/game/art/inventory/w6.json`, `w7.json`, `w8.json`: 262,965 + 216,087 + 249,867 bytes in the build (106,180 packed). The game reads a catalog only for `proto.invDress`, and in all 102 levels only 1-8 has that, World 1's. They must stay in the repo, the tools read them; only their way into the build goes (the import table in `art/inventory.ts`).
**The same holds for Worlds 2 to 5, 9 and 10**, not my order, but the same line of code: another 1.1 MB.

### A3. Drawing code that waits for the old kits' data (goes after A1, small)
`w7ChairsArt.ts` 870, `w8DecorArt.ts` 5,396, `w8DecorData.ts` 3,617, `w8FungusArt.ts` 714, `w8FungusData.ts` 315, `w8RoomArt.ts` 4,765, `w7PuzzleArt.ts` 1,305. The engine calls them only for `proto.gen2.w7` or `.w8`, or for World 7 and 8 puzzle rooms: nothing sets any of these once A1 is gone. **Not whole:** `w8DecorData.ts` holds `W8ROOST_B`, which `batArt.ts` names. This part I have read, not tried in a build.

## B. Pictures that can go
| File | Bytes | Memory | Who used it, and what is there now | Fetched by |
|---|---|---|---|---|
| `w7/vine-anchors.webp` | 92,420 | 4.3 MB | stone lintels for World 7's SWINGING lianas; its hand-made levels have only climbing ones. (`journalScenes.ts` calls the same function: opened after a World 7 level it may show a lintel now; without the sheet it draws the normal liana) | 7-1 to 7-9 |
| `w6to10/gemini/w7a-puzzle-take2.webp` | 58,298 | 2.3 MB | stone door and lever of 7-3's and 7-7's old rooms | 7-1 to 7-9 |
| `w6to10/props-made/w7-plates.webp` | 13,890 | 0.2 MB | the plate of the same rooms | 7-1 to 7-9 |
| `props/w8-water.webp` | 40,088 | 3.1 MB | World 8's dirty water; no World 8 level has water or a river. Asked for by the same line as C2, and by `stageSheets.ts` for every World 8 level but the guardian | 8-1 to 8-10 |
| `w7/chairs-ring.webp` | 97,044 | 2.6 MB | old 7-3 Ten Chairs' ring; its ten friends and their chairs are `w7/chairs.webp` now (`friendStone.ts`) | nobody |
| `w6to10/gemini/w6a-puzzle.webp` | 56,162 | 1.9 MB | the lever of 6-3's, 6-6's and 6-7's old rooms; only a test reads its address | nobody |

Sum: 357,902 bytes. With them goes nothing that shows.

**Already on their way out** (in `tools/perf/filelist.nolevel.json`, `going`, in the release after 0.10.29): w8a-puzzle, w8b, w8c, w8c-b, w8fungus, w8glowcaps, w8var, together 437,234 bytes. They are still in this base's build. **Careful:** `batArt.ts` names `w8c.webp` too, for World 8's old hides.

## C. Pictures that stay, asked for in vain
| | File | Levels | Why they ask | The cure |
|---|---|---|---|---|
| C1 | `props/puzzle-kit.webp`, 547,256 bytes, 7.7 MB | 6-3, 6-6, 6-7, 8-2, 8-3, 8-5 | `stageSheets.ts` GEN2_ROOMS reads the OLD kits' lists of rooms (`W6_ROOM_STAGES`, `W8_ROOM_STAGES`), and these six are hand-made without a room | the list goes with A1; whoever holds a room is asked by `drawsPuzzleKit`, as Worlds 3 and 4 are. Twelve other levels need the sheet: it stays in the game |
| C2 | `props/w6-water.webp`, 38,546 bytes, 3.1 MB | 7-1 to 7-10 | World 6's sheet of dirty water; World 7 has none. `badWaterArt.ts` `setBadWaterWorld` loads the sheet at once when it is only told which world it is (`stagePreload.ts` calls it for every level from World 6 on; followed in the browser on 7-1 and 8-2) | say the world without loading; who has water asks by the key `bad-water`. 6-8 has that key and keeps the sheet |
| C3 | `w7/crumble.webp`, 67,876 bytes, 2.4 MB | 7-1 to 7-9 | the key `crumble` asks for World 7's whole set; no World 7 level lays a crumbling tile any more | take the tile out of that key. **The file must stay: in 1-10's fight the middle perch cracks in a late phase and its falling pieces are drawn from it** (`engine.ts` crackPerches; see G4). No built level shows that, only the fight does; I had it among the dead first |

No download is saved here, the files are ahead on the phone anyway; the saving is time to unpack and memory in these levels.

## D. Looked at, and NOT proposed
- **Bats and roosts** (`fruitbat-anim`, `fruitbat-fly-anim`, `w8roost`, `w8roost-b`; 487 KB). They look like World 8's leftovers and no level fetches them at its start. But 3-9's fruit bat and its parade are drawn from them. **They live.** (The two roost boughs alone may be dead: only old 8-x used them. Open.)
- `w7/golem-crest`, `w7/golem-small`, `w7/post`, `lair-queen-rage`, `queen-collar-off`, the two story pictures: no level fetches them, but menus, stories, fights and a piece do.
- `w6to10/props-made/w6var.webp` (104,348 bytes, 6.7 MB): fetched by 10 levels, not seen drawn in any. But the ledge code has looks on it that 6-1 and 6-5 may ask for by data. Not proved, so not proposed.
- `proto/props-atlas.webp` (332,854 bytes, **14.6 MB**), World 1's sheet: fetched by all 30, seen drawn in none, not even at the lianas. 66 other levels use it. If Worlds 6 to 8 really never need it, that is the largest single saving in memory of all. It is the common fallback, so it wants a proof by whole plays. **Worth an order of its own.**
- `kits/w6`, `w7`, `w8`: drawn in some levels, not in others. They stay.

## E. Tests
### E1. Go with the kits, each asks only about the old rolls
| File | Its tests |
|---|---|
| `gen2/w6Game.test.ts` | World 6 ships 16 rolls; every shipped roll: its room, lianas, 2:00; every shipped roll: nothing hurts in the first 5 s |
| `gen2/w6Swing.test.ts` | the sections, each in its own space; each level on 20 rolls |
| `gen2/w6SwingRoute.test.ts` | the quick route swings on every liana, every roll |
| `gen2/w6Rooms.test.ts` | the checker solves each room; none can be walked past; each kit holds its own room; water room, dark room and seesaw room in the engine |
| `gen2/w7Rooms.test.ts` | the checker solves each; none can be walked past; sealed door and lever door in the engine |
| `gen2/w7Swing.test.ts` | the sections, each in its own space |
| `gen2/w8Swing.test.ts` | the liana sections; each level on 20 raw rolls |
| `gen2/w8Rooms.test.ts` | the checker solves each; none can be walked past; each kit its own room; hammock, pads, moon room and roost loft in the engine |
| `gen2/w8Game.test.ts` | World 8 ships 16 rolls; every shipped roll |
| `gen2/worlds/w6.test.ts` | the manifest; four levels on 20 rolls; Easy the same stage; teaching; creeks; the inspector on 20 rolls; the kit for the other stages |
| `gen2/worlds/w7.test.ts` | the manifest |
| `gen2/worlds/w8.test.ts` | the manifest; the sections; each stage's themes; Easy the same stage |
| `gen2/worlds/w8Fair.test.ts` | 8-5: no fungus step floats |
| `gen2/seeds.test.ts` | every shipped seed still builds (there are none left) |

### E2. A living thing is asked on a dead kit: these MOVE, they do not go
- `gen2/w6Swim.test.ts`: "swim.ts: he floats a set depth..." and "the deadly water still costs a life" ask about swimming, which 6-1 has today. Only the root well's own tests go ("the root well in the real engine", "carrying the root-stone he never swims").
- `gen2/w8Heart.test.ts`: "a fall at a glide costs a heart": to be seen whether 8-6's flight is asked the same elsewhere.
- `w6WheelArt.test.ts`: its sheet is alive (6-x's wheel he turns); what it asks of the old room goes.
- `artCutin.test.ts`: one line reads w6a-puzzle's address.

### E3. The real work: tests that only borrow an old roll as their sample
They ask about living rules (camera, snake on a liana, soft falls, dark, goals, tips) and take a World 6 to 8 roll through `rolledSample.ts`, because no other level is rolled with lianas any more. Without the kits they stop with an error, by design. Each needs another sample first: `w5Lips`, `rootCreep`, `artDress`, `goalsEasy`, `vineFeel`, `forgive`, `vineSnake`, `firstTimerBot`, `directLevel32`, `settingDials`, `ropeCatch`, `dotBox`, `snakeCam`, `camRepick`; in `gen2/`: `hurtFloor`, `softFalls11`, `dark`, `game`, `gen2Pits`, `verdicts`, `stillLay`, `walkedPath`, `curate`; and, by an import of `worlds/w6.ts` or `w8.ts`, `padSection`, `rideLay`, `riverLay`, `riverSection`, `hazardAsks`, `worlds/w1Chain`, `worlds/w1Swing`.
**That is 30 files.** My proposal: one small kit for tests only, outside the game's code, with one liana section, one dark one, one creek. Then nothing living loses its test, and the game loses the kits.

## The order I propose
1. C1 and B: small, safe, no test but the sheets' own. About 2 hours with checks.
2. A2: one line, and the tools keep the files. About 1 hour. For all worlds at once, if you say so.
3. A1 with E: the test kit first, then the kits. About a day.
4. The World 1 sheet (D) as an order of its own.

## F. The plan for the small test kit (A1 with E; waits for a day of its own, the lead 12-29)
Read in each file by what it names and asks; nothing of this has been run yet.

**There is a home for it already:** `gen2/toyWorld.ts` (152 lines), the rolled world for tests only, which 25 test files and four toys use today. So no second kit beside it: the toy world gets the few sections it lacks. It is no part of the game: only tests and toys (`*Harness.ts`, `wheelFixtureStage.ts`) may name it, and a test says so (as `art/catalogFiles.test.ts` does for the art lists).

### F1. What the toy world lacks, and who waits for it
| Section to add | What it must hold | The tests that borrow it today from a Worlds 6 to 8 roll |
|---|---|---|
| **1. Two lianas over a gap** | one he climbs, one that swings; a snake can lie on it; his landing beyond it | `vineFeel`, `vineSnake`, `snakeCam`, `camRepick`, `forgive`, `firstTimerBot`, `directLevel32`, `settingDials` (the last lines), `gen2/worlds/w1Swing`, `w1Chain` |
| **2. A rope to creep along** | a rope with a root over it, ends on both sides | `rootCreep`, `ropeCatch` (both end their list with 1-9: look first whether 1-9 will do as it is) |
| **3. A lip over a fall** | one fall that costs a heart, one soft one | `dotBox`, `w5Lips`, `gen2/hurtFloor`, `gen2/softFalls11`, `gen2/gen2Pits` |
| **4. A dark stretch** | light props, one wind zone across it | `gen2/dark`, `gen2/hazardAsks` (needs `darkEnds`, `W6S_EMIT`, `W6S_PROPS`: move these three as they are) |
| **5. A calm creek** | the ground numbers `W6_GROUND` (y, bankH 90, pitDepth 110) and a still stretch | `gen2/padSection`, `rideLay`, `riverLay`, `riverSection`, `stillLay` |

**No section, only a list of rolls:** `goalsEasy`, `gen2/game`, `gen2/verdicts`, `gen2/walkedPath`, `gen2/curate`, `artDress` ask about rolls as such. They get a toy level put on the rolled list in the test's own process, as `rolledSample.ts` does now with an old kit. `gen2/game` also holds the list of levels that were ever rolled: that list goes, its other questions stay.

### F2. Order of the day
1. `rolledSample.ts`: its answer becomes the toy world's level, by what a test needs (`{ lianas: 2 }`, `{ rope: 1 }`), no longer by a level's number. Its loud error stays: a test that finds no sample stops, never skips.
2. Section 1 alone, with its 10 tests. **Before the old kit is touched**, each test runs on both samples, the old one and the new one, and on a planted fault (snake not on the liana, camera that does not follow) it must turn red on the new one too. A test that is green on the toy world and could not turn red is worth nothing.
3. Sections 2 to 5 the same way, each its own commit.
4. The numbers written into tests that came from old rolls (`walkedPath` MAINS, `softFalls11`'s three marks of 8-5, `verdicts`): taken again on the toy world, from the code BEFORE the kits go, so that they still guard against a change and are not just written down after it.
5. E2: the living questions move (swimming out of `w6Swim`; `w8Heart` after a look at what 8-6 is asked).
6. Then A1 and A3 go, with the tests of E1. The lock over all levels must show 102 of 102 unmoved.

### F3. How it is known that nothing was lost
A list before and after of every test by its name (`--test-reporter=spec`): each name of E2 and E3 must be in both, each of E1 only in the first. The count is in the report.

**What could go wrong:** a rule that only held by luck on the old roll. The new sample may turn such a test red for a true reason. That is a finding for the lane that owns the rule, not a reason to change the sample.

## G. Items 1 and 2, done on REL-52's base cbdba4518 (12-29)
Laid by `items-1-2.sh` beside this file (tried on a fresh checkout of that base: the very same tree). For the release after 0.10.30, not before.

**G1. Measured, two builds of the same base:** the game a phone fetches ahead, 219,194 KiB before, 215,311 KiB after: **3.98 MB less** (1,507 files, now 1,491: ten art lists, six pictures).

**G2. Picture memory at a level's start** (width x height x 4, from what the running game asked for in each level, both settings):
| Levels | Less |
|---|---|
| 7-1 to 7-9 | 12.3 MB each |
| 8-2, 8-3, 8-5 | 10.8 MB each |
| 6-3, 6-6, 6-7 | 7.7 MB each |
| 7-10, 8-1, 8-4, 8-6 to 8-10 | 3.1 MB each |

**G3. The two places where a wrong cut would show**, each with a test (`oldKitsGone.test.ts`) and looked at in the built game: 1-10's middle shelf, and the journal's page of the swing opened from 7-1 (a painted liana, no lintel). 1-8 lays all its palms from the one list that stays; `art/catalogFiles.test.ts` builds every level and fails by name on one that would need another.

**G4. Found on the way, older than this work, not touched:**
- **1-10:** the mossy shelf shows no crack for the 2 s before it goes, and then breaks into World 7's gray carved ruin stones. In World 1 nothing made by hands should stand (Matt's rule), and a child gets no warning to see.
- **The journal's page view, upright, 390 wide:** "HOW TO PLAY" and "Page 2..." are squeezed under the closing cross.
- `handMade.test.ts` is red on the bare base too: 9-8's climbing vines top out in boughs.

## H. Item 3: World 1's sheet out of Worlds 6 to 8 (`proto/props-atlas.webp`, 14.6 MB of memory in 30 levels)
**H1. What the code can ask it for.** Every kit picture goes through one function (`protoArt.ts` frameOf): a world's own picture, or World 1's if its kit lacks it. The sheet has 19; the kits of Worlds 2 to 4 and 6 to 10 lack five: the pushed log at rest and moving, the golden seed, the leaves over a nook shut and parted. (World 5's lacks 12 and keeps the sheet.) Besides that, Worlds 2 and 9 swing on World 1's liana. And the journal's two pages with a log draw it, whatever level he came from.

**H2. Who holds one.** All 30 levels, both settings, 3 layouts: none.

**H3. Played whole on the built page, every picture followed to the screen, baked copies included.** The probe is proved by 2-8, where it catches the seed.
| World | Levels played to the door | Its guardian | Drawn from World 1's sheet |
|---|---|---|---|
| 6 | 6-3, 6-6, 6-9 | 6-10, all three rounds | never |
| 7 | 7-3, 7-4, 7-6, 7-8 | 7-10, to the end | never |
| 8 | 8-3, 8-4, 8-5 | 8-10, three rounds and the scene | never |

How: the levels by the thumbs of the test players and the levels' own hands, recorded and given again to the page's own touch controls; 7-10 and 8-10 by their hands' real touches. **6-10 has no hand of its own: he was set beside her and kept alive, only his hits were real taps.** All on Normal. Four more plays left the recorded way before the door and do not count (8-6, 8-7, 8-9, and 7-10's first).

**H4. The change** (`item-3.patch`, on top of items 1 and 2): `firstKit.ts` says which worlds lean on the sheet and which are proved to do without. A level that ever lays a log, a seed or such leaves there asks for it before it opens. The journal's log pages wait for it (else a plain brown bar lay there for 0.2 s). 6-6 and 7-8 played again without it, and looked at beside the first plays: the same pictures.

## I. Named by others, not looked at by me yet
- **From ENG-W5G, 12-30:** `enemies/sovereign-atlas.webp`; no World 4 level draws it since 4-10 is "Who's Higher?". Still named by `sovereignSprite.ts`, `engine.ts` drawSovereignWatch, `w4Play.ts` drawSovereignPass (laid only by the old `w4Stage49.ts`), `diveRow.test.ts`, the cast's art list. Also `stompSpot`, `stunCap`, `frameAir`, `groundAt` in `bossAI.ts` and `engine.ts`, and her pieces on `boss-fx.webp`; whether another guardian's old fight uses one is open.
- **`w7/crumble.webp` and the breaking shelf's code:** go when the new 1-10 (The Knot) is in, if nobody else lays such a tile by then (the lead, 12-29).


## J. World 1's sheet out of Worlds 2, 3, 4, 9 and 10 (f3724bc4f8)
14.6 MB less of the phone's memory in 47 more levels; the download is the same (the picture stays, for Worlds 1 and 5). It stays in 2-1, 2-4 and 2-9 (World 1's liana) and in 2-8 (the golden seed). A guardian's lair never asks for it. If a new guardian draws a piece of it, `recordfiles.mjs --check` names that level.

## K. A picture that is not there any more (0f00cfd34b, on ENG-STEPFOOT's 30a811268b)
After a release an open page asks for pictures the server no longer has. `notThere.ts`: if a level's card waits on such a picture, the page fetches itself anew once and opens that level. Played on built pages: 7-1 to 7-2 about 5 s after the tap, before that over 25 s. Not tried on a real phone or on iOS.

## L. The old kits of Worlds 6 to 8 and World 8's old dressing out of the game (50b7e0401b, on f3724bc4f8)
- **Measured, two builds:** 218,905 KiB before, 217,990 KiB after: **0.94 MB less** (1,519 files, now 1,508). 345 KB of it is script, 570 KB the nine pictures.
- The kits live on for the tests only (`gen2/oldKits.ts`); a test walks the game's imports and is red if one comes back. A1 of this list is done for the phone; the small test kit of F would save a phone nothing more.
- `worldIndex === 8` stood 3 times in the engine, now once (the darkness).
- **Joined once with K, as a trial:** only `stageFiles.json` clashes. Take K's side, then run `lists.py`: no level then names a picture that is gone. tsc, 188 of 188 tests, the file list and the lists of 8-2, 8-9, 7-2 and 3-9 pass on that tree.

## M. Named by others, looked at on the morning hash 8ec77efbb1 (12-31)
- **`w7/crumble.webp` (68 KB) and its code** (`crumbleArt.ts`, lines in terrain, zoneArt, protoArt, stagePreload; `crackPerches` in bossAI and engine): no level asks for it any more. To go in the release after 0.10.32, with a line for a page left open.
- **`enemies/sovereign-atlas.webp` (129 KB):** no level asks for it; already on the `going` list (ENG-W5G), with `drawSovereignPass` and `drawSovereignWatch`.
- **2-10 does draw World 1's liana** (DIRECT-64), so that sheet stays with him. 9-10, 3-10, 4-10 and S-1 do not ask for it.

## N. The guards' story sheets, one in place of three (2cc01d79a837b60fe80b18177113f4710dface62, on 1afa4e3602)
Only the Marsh Reaver still stands in the stories as he was painted for the old fights; each other guardian has a small picture of his own, and the General was never on these sheets. 13 of 16 frames out: 1,153 KB, now 288 KB (stored without loss); in memory 35.8 MB, now 4.6, in every story. `tools/art/storyart/keep_guard.py` packs; `storyGuard.test.ts` is red when a frame stands there that nobody draws.
**Walked** (`memory/paint.mjs`), the bare 8ec77efbb1 against the memory cure, this and W8-PITCH-2's 444bba0d10 (Thornbark's pictures) together: all 58 scenes of the satchel, 1,588 pictures (each upright and sideways, at three moments): 1,584 the same to the last pixel. The other 4 are the Reaver's scene upright: 60 to 85 pixels of his outline, at most 5 of 255 off, for a browser halves a sheet of another size a little differently.

## O. For the release after 0.10.32 (ed48101f73fd6155479a82fdab87b00e08673bd4, three commits on its final hash ff10a71fee)
**Out:** the four pictures of `wayOut.ts` with that file; `w7/crumble.webp` with `crumbleArt.ts`, its pass in `zoneArt.ts` and `crumble-tile`; the cracking perches (`crackPerches`, `crackFrom`, `crackTip`); `enemies/sovereign-atlas.webp` with `sovereignSprite.ts`, World 4's watcher and the old 4-9's shadow and feather. 211,983 KiB before, 211,583 after: 0.41 MB less. All 103 levels asked on both settings and four layouts: none lays any of it; all built the same (824 builds).
**In:** `tools/perf/bossHands.ts`, hands for the bosses without the guardians' piece. 7-10 and 8-10 are on the draw check's list and green, both ways up.
**Red, not mended, waits for the lead's word:** `shrunkOver2_5x` (limit 32 pictures a frame) in the third phase of both old fights: 10-10 with 53 upright and 38 sideways, mostly `w4Grit.ts` drawGritBit (flying grit); 6-10 with 42 and 43, mostly `lairKit.ts` stamp (glows of 8 to 14 px from a 64 px dot). Cure for each: a small copy made once. The grit serves every world.
**Found on the way, still shipped, used by no level:** World 4's old level builder, `w4Stage49.ts` and `w4Stage43.ts` (called by `protoStage.ts`).

## P. On ENG-W6MUD's 98ec656143, for the release after 0.10.32: 80742e1a83dfab45dd661d720de99658677764fa (two commits)
1. bdc927184f: section O (ed48101f73) in one commit.
2. 80742e1a83dfab45dd661d720de99658677764fa: **the flying grit** (`w4Grit.ts`) from small copies made once a colour. 10-10's worst frame in phase three: 53 pictures too big upright and 38 sideways, now 9 and 9; he passes and is on the draw check's list. Compared, the same burst at the same moment of the page's clock, both ways up (`grit/gritgame.mjs`): 10-10 at most 26 of 255 off, 3-1 at most 39 on 3 px over 16, 4-1 upright 27; 4-1 sideways shows a palm in another sway and stones as good as the same. `w4GritSmall.test.ts` holds the sizes.
CHECKED there: 1,253 tests, all 103 levels the same, tsc, chunk, art, known, generality, file list, draw check 4-1, 7-10, 10-10 both ways up.

## Q. The old builders of Worlds 1, 3 and 4 (the lead, 12-31, 12:56 PM: "B, yes, as its own hash"; for the release after 0.10.34)
`src/game/oldStages.ts` holds them now, for tests and tools alone; `protoStage.ts` keeps what the game shares (the table of names, the dice, the dressing, the drawings).

- **World 2's builder stays in the game.** 2-8 is still built by it (`w2Stages.ts`, `w2Sections.ts`). I had written here that no level went through any of them: wrong, my probe never watched World 2's branch. The lock said so (102 of 103), and the first cut was put right.
- **The gain, two builds of the same tree (afd1d99a6a) with and without it:** script 12,029,060 -> 11,855,749 bytes, 173,311 less (1.4%); zipped 3,866,344 -> 3,808,987, 57 KB less. I had guessed about 200 KB.
- **An old stage still plays in the real engine for the tests that ask for it.** They went through the game's own generateStage, and with the branch gone eight of them got no room, no ring and no perches, and one file (qaW123) was not on my list at all. So there is a door (`protoStage.ts` oldBuilder): oldStages.ts fills it when a test opens that file, in the same place and with the same finish as before. Nobody in the game does; an old plan asked for with the door shut stops with a message, where it would have handed the test some other stage to pass on.
- **Red when it comes back:** `oldKitsGone.test.ts` walks the game's imports (proved with a planted import), and holds that every stage of the table is laid by hand, 1-1 aside (gen2's proven list).
- No test lost, none asks less: outside import lines only `oldKitsGone` (asks more) and `playerText` (reads both files) changed.
- **Checked, 9:11 PM ET, on cb7b2643e9dc4671b16476c3db13f04519bbca85:** lock 103 of 103 (824 builds); tsc; draw check of 2-8, 4-1 and 3-2 both ways up, 6 of 6; file list, chunks, known lists, art, generality, proven lists. The 614 test files that reach what changed: all green on the same change one tree earlier (1885954081, on afd1d99a6a), the ones nearest to it again on this hash. Two went red only in my slim copy, for a file of `reference/` it lacked (w3Row31, lookalike), and pass with it.
- **Not checked:** the clip check, a real phone, the whole test list (the joined tree's job).
