# Release 0.10.21: all the way up to her parlour (5-5 to 5-9 rebuilt)

**Candidate:** `t-eng-w5join`, frozen at `bdaed9ed4564bb327565a753442e2fab9ffb48d4`. Its full candidate run: 51469868033, 31 of 31 jobs green. The branch's tip, `4e3c255cb`, is one commit further: it writes this result into a report and touches no file of the game, so GitHub runs nothing on it. Built on 0.10.20 (PR #97, main `ba83039a1708e9db2fc63feadcbb327c9171e13c`).
**Merging:** please use **"Create a merge commit"** (the other two buttons would stop the live site from publishing).

## What a player gets
Five new hand-made stages. They take the place of the old 5-5 to 5-9, which are on the live game today.
- **5-5, The Golden Dare.** He can pick the golden orchid, but then that resting place is gone. What he took he can plant at a sleeping stump further on, where it is worth more. Teapots lift
  his open leaf, baskets hang over the drops, and near the end come two long leaps with a breaking bough between them.
- **5-6, No Tea, Thank You.** He creeps under long tablecloths while polite butlers pour, always a beat late. Dot pulls the ribbons and does the rude bits. Ten places, no two alike.
- **5-7, Just for a Minute.** One great tree, climbed storey by storey, with a choice of ways up. Everyone in it sat down for just a minute.
- **5-8, Where She Stopped.** Moonflowers breathe, and his steps are there only in their light, or only in their dark. Near the end the light goes over in a wave, and he walks with it.
- **5-9, Table for One.** Fourteen rooms up the parlour stairs, each one screen with one rule. A miss puts him back at that room's door at once and costs nothing. At the end, whoever missed sees his
  lost tries together.
- **A drop in 5-5 to 5-9 goes down into banks of mist**, so only a bough looks like something to stand on.
- **4-9: petals lead out over the two glides that began at a bare wall**, two over each. They are four of the ring's own petals, moved; nothing else on the tower changed.
- **No level opens on an empty sky.** On a slow phone the title card waits up to 4 seconds longer, until the first view's trees are there. If a level never says it is ready, the card now opens after 20
  seconds, not 8.
- **5-4: the evening woods no longer flash up in the afternoon.** The change of light in World 5 no longer holds the picture still for a fifth of a second and more (below).
- **What's New, 0.10.21, "All the way up to her parlour"** (the lead's words): "World 5 goes on: five new stages, all the way up to her parlour." / "5-5: I can pick the golden orchid, but then my
  resting place is gone. Do I dare?" / "5-6: I creep under the tablecloths. Dot does the rude bits." / "5-7: a whole tree of hiding places. Everyone in it sat down for just a minute." / "5-8: the
  moonflowers breathe. I walk when they do, and I don't stop to stare." / "5-9: tiny rooms up the stairs, one rule in each. If I miss, I start that room again." / "On a slow phone, a level now
  waits for its trees. It never opens on an empty sky." / "5-4: the evening woods don't flash up in the afternoon any more."

## What else changes
- **Other levels' layouts.** The layout lock against live 0.10.20 (`ba83039a1`): 3,264 builds each side, 102 stages, 16 layouts, both settings, no errors. 11 stages differ: 5-5 to 5-9 (new); 5-1, 5-3 and 5-4
  only in where Dot's help is offered; 5-2 in that and in its collectibles; 2-8 in its flags and collectibles; 4-9 in its petals. The other 91 are the same in every row. (ENG-W5JOIN, on
  the head that ships.)
- **World 5's medals count what is laid now**: treats left alone, and flowers from the shy orchids on a new counter. Medals already won are kept; a test opens a 0.10.19 save (w5Tempt.test.ts). A treat he
  gave in to can be made good by clearing that stage again without one, and the medal's page says which stages.
- **5-5 to 5-9 have new finds** ("An Orchid, Pressed Flat", "A Tag With His Name", "A Blanket, Folded", "One Grey Thread", "A Place Card") in place of the old stages'.
- World 5's climbs are drawn without the borrowed perch behind them; his paws hold every net (4-5's too); an unlit flag in World 5 has the soft light again, the gold rim stays elsewhere.
- **The ten boss lairs are cheaper to draw**: their soft lights are made once and kept, not made anew each frame, and a new stage gives back the last one's pictures. In the before and after stills, one or two
  moments of each lair, there is no difference a player would notice. (REL-52 looked at 1-10 to 9-10 upright and 10-10 sideways.)
- The old 5-5 to 5-9 and the pieces no level lays are deleted with their tests.

## Known, and left for later
- **5-5 is a little rougher than before.** Held upright, 5-5 draws about a quarter slower than 4-3 for the few seconds in which the gold turns to dusk; the level as a whole is level with 4-3. It is first after
  this release. (REL-51, `d9f4d8650`: that stretch 1.29 / 1.22 of 4-3, middle frame / slowest twentieth; the whole level 1.04 / 1.08, and 1.00 / 1.12 in a second walk; our bar is 1.2)
- **Single stops: a little longer than before on most of the five.** The longest in 5-5 to 5-9 is 133 ms, no longer than 4-3's own (133 upright, 150 sideways). But in seven of the ten walks the new level's
  longest stop is longer than the old level's; in 5-8 upright it is far shorter. Held upright, 5-6 and 5-7 have one a little longer than the levels they replace; 5-7's three are all at one place.
  The longest time between two pictures, and in brackets how many of 80 ms or more; real clock, one walk of each whole level (REL-51, `d9f4d8650` against live 0.10.20):

  | | upright, new | upright, live | sideways, new | sideways, live |
  |---|---|---|---|---|
  | 5-5 | 133 ms (6) | 117 (4) | 117 (10) | 83 (1) |
  | 5-6 | 117 (1) | 100 (2) | 100 (4) | 100 (2) |
  | 5-7 | 100 (3) | 67 (0) | 83 (1) | 83 (2) |
  | 5-8 | 83 (4) | 200 (4) | 117 (6) | 67 (0) |
  | 5-9 | 133 (6) | 100 (5) | 117 (6) | 83 (7) |
  | 4-3, to compare | 133 (10) | | 150 (5) | |

- **5-4's memory**, upright, pictures really unpacked: 334 MB while playing, and 396 for about a second and a half as the dusk comes in. The live game: 350, then 412 to the end. Better than live, still over our
  own rule of 300. (REL-51, `d9f4d8650`)
- **How hard the five are.** In our test plays with a child's thumb, 5-6 cost the most hearts (2 to 4 on Normal), the other four 0 or 1; no lives were lost. (READ-2, the page's own touch input, `852382d71`, three
  plays a level.)
- **5-9, room 6: the pot tips fast for a small child.** Left for after this release. (REPORTED by the lead)
- **5-9's room with the moonflower (room 14, near the end) can take a child a while**, up to about a minute and a half in our worst test play. Nobody is stuck, a miss costs nothing, and its cure comes after
  this release.
- **5-9, helped past once in a while:** 2 of 360 test plays needed a lift (one on Normal in room 4, one on Easy at x 1,629). The other 358 finished alone. (REPORTED, DIRECT-59, `93a2cdec8`)
- **5-5 upright on Normal: two mist banks lie nearly level** at x 6,660 and x 8,582, just at our own check's bar. (REPORTED, ENG-LIGHT)
- **5-9: no test notices a room that makes him stand and wait.** The time test asks only that the model never says longer than a real play. A second row comes after this release. (CHECKED, REL-52)
- **Known and not in this release:** World 7's backdrop has a carved head that looks like a holy figure; it is being painted over for the next release. 5-2's line "You'd be a chair. Forever." comes late; its
  cure (`a5264ce93`) is for the next one too. (REPORTED by the lead)
- **Eight pictures that no level draws are out of World 5's prop sheet** (cakeTier, cocoonHanging, cocoonHangingTorn, cupcake, wrappedArmchair2, wrappedChair, wrappedChair2, wrappedCup), 23 KB less to load.
  They were left from the old stages; a player never saw them. Matt: "Yes" (12-23, 6:53 PM ET, to ENG-W5JOIN). Every other pixel of the sheet is the same (CHECKED, REL-52).

**Speed.** 5-6 and 5-7 draw faster than the levels they replace; 5-5 upright is heavier than the old one, about the same as 4-3.
(The lead's line.) REL-51 walked each level whole on `d9f4d8650`, in turns with 4-3 and with the old level. The machine has no graphics chip, so only the ratios count. Middle frame / slowest twentieth; our
bar is 1.2 of 4-3, and all five levels are inside it both ways up.

| | upright, of 4-3 | upright, of the old level | sideways, of 4-3 | sideways, of the old level |
|---|---|---|---|---|
| 5-5 | 1.04 / 1.08 | 1.17 / 1.53 | 1.00 / 1.02 | 1.05 / 1.18 |
| 5-6 | 0.91 / 0.90 | 0.81 / 0.92 | 1.03 / 0.99 | 0.90 / 0.95 |
| 5-7 | 0.70 / 0.83 | 0.73 / 0.96 | 0.59 / 0.61 | 0.58 / 0.65 |
| 5-8 | 1.10 / 1.01 | not read | 1.19 / 1.09 | not read |
| 5-9 | 1.06 / 1.06 | not read | 1.02 / 1.09 | not read |

5-4, read before on `f4dd3a127`: upright 1.05 / 1.01 of 4-3 (it was 1.36 / 1.24), sideways 0.99 / 0.98.

**The change of light**, longest time between two pictures, real clock, one page (REL-51, `c3918fa2f`): 5-1 upright 200 to 300 ms, now 100 to 117; 5-1 sideways 267, now 100 (one run); 5-2 upright
200 to 267, now 100 to 117.

## Merged into this branch
The last hash of each lane, from ENG-W5JOIN:
- 5-5 `b6da92d047f61b5117d856ead8bac82b72ebd252`, 5-6 `8191fab4f8c743aabd36db88079da65c8d0d0c8c`, 5-7 `de8d3d15dcad33f24ccd14d75473ffc749d85484`, 5-8 `75b5c4ec7f776019842975060a47e5de828ae64f`, 5-9
  `e6cc731069e06736c75c3342dcc08ab132d6a496` (its door's test
  `6744ad4aef5132ef32a2d29a086948a2c816e558`, picked as `20dcdb4fe3c752e16004dbe5e51f35ab6e90a814`);
- ENG-LIGHT `eafc49b6a559af479f72bc2b28a8b9b3f1c7e542`, ENG-W5T `7f9b497266403b27997020f4523e87c6c02c0895` (its test `42ee15427db402668c6e48de9d65765cf2d5ad6e`), ENG-W5D `67bbc3753489907653f79740e324241f15573916`, REL-51
  `9f86d4d5d599c0e2d044917be98cbfb2e19a0c34`; ENG-BOTS2 and ENG-STEPFOOT as ENG-W5JOIN's report names them.

## The checks
The readings on `852382d71` count for the head that ships: over it `d9f4d8650` changes no game file, only two of the checks' lists of known debt, both shorter (paintcheck's by 173 cured entries, the
difficulty meter's by ten beats whose pieces are gone), and a report. Over that, the head that ships, `bdaed9ed4`,
changes no game code: the eight pictures are out of the prop sheet, with their rows in its list and in three picture lists, and the art tools no longer name them. The layout lock moved nothing (REPORTED,
ENG-W5JOIN). So the readings on `d9f4d8650` count for it too.

| Check | On | By | Result |
|---|---|---|---|
| the whole test suite and every gate, CI 51469868033 | `bdaed9ed4` | CI, 7:07 to 8:11 PM ET, 12-23 | 31 of 31 jobs green. Tests, shards 1 to 6: 1223 / 1281 / 1301 / 1385 / 1307 / 1311 = **7,808**, 7,807 pass, 1 todo (R-165.312, as always) (CHECKED, REL-52, in the log) |
| the same before it, CI 51411429661 | `d9f4d8650` | CI, 1:50 to 2:54 PM ET | 30 of 31 jobs green. Tests, shards 1 to 6: 1223 / 1281 / 1301 / 1385 / 1307 / 1311 = **7,808**, 7,806 pass, 1 todo (R-165.312, as always), **1 fail: artUse case 1** (shard 4), the eight pictures. By name against 0.10.20's run 51244576384: **+385 / -126**; the 126 are the old 5-5 to 5-9's and their pieces', and a few rewritten under a new name (CHECKED, REL-52, in both logs) |
| the five new levels, played on the test link | | Matt, 12-23, 6:12 PM ET | "they're good to go" (REPORTED by the lead) |
| the dry run, 1,108 test files in four shares | `b3ffceed2` | REL-52, ENG-W5JOIN, ENG-W5T, REL-51 | four red files: artUse 1 (the eight pictures), w5ReachPieces 5, labelSafe 3, roomLines 3 and 3b (three tests that stood at an older place of the levels, each put right by its lane) |
| the full run by hand, 1,108 test files in five shares | `852382d71` | REL-52, ENG-W5JOIN, ENG-W5T, REL-51, DIRECT-56 | 1,107 green, the same one red; 7,807 cases (added up by ENG-W5JOIN) |
| the 200 calibration runs of the test players | `d9f4d8650` | ENG-W5JOIN | 9 of 9, every run as committed (REPORTED) |
| 5-1 to 5-4 and 4-9 beside the live game, both settings, both shapes | | DIRECT-58 | nothing worse (REPORTED) |
| the layout lock against live 0.10.20, 3,264 builds each side | `852382d71` | ENG-W5JOIN | no errors; 91 of 102 stages the same, the other 11 named above |
| test players, 40 seeds, both settings: 5-6 | `c3bd6846c` | DIRECT-56 | 360 of 360 alone (REPORTED) |
| the same: 5-7 | `6c4083996` | DIRECT-57 | all home, nobody put past; tries lost on average, Normal: kid 0.1, child 0.2, adult 0 (REPORTED). Two of its bars are red: a stand of over 15 s at a trolley the test players wait for on purpose, and one run of 6.4 s with nothing to do on Easy |
| the same: 5-8 | `8b650b26` | DIRECT-58 | 360 of 360 alone (REPORTED) |
| the same: 5-9 | `93a2cdec8` | DIRECT-59 | 358 of 360 alone, none under two minutes (REPORTED) |
| test players, 12 seeds: 5-5 | its last | DIRECT-55 | 108 of 108, two lives lost, quickest 2:11 (REPORTED) |
| start to door on the page, upright and sideways, a child's thumb on Normal, every sheet of pictures opened | `d9f4d8650` | the lead | ten plays, ten doors, no lives lost, no drift: 5-5 190.6 s, 0 hearts; 5-6 195.7 s, 3 hearts; 5-7 180.2 s, 0; 5-8 247.3 s, 0; 5-9 196.8 s, 0 |
| the time model on 5-9's rooms | `93a2cdec8` | REL-52 | 1.6 s a room; twelve plays, quickest 140.9 s, the model 139.6 (CHECKED) |
| the test page | `852382d71` | ENG-W5JOIN | 417 files of 480, the largest 9.0 MB of 13; opened in a browser on 5-9, no errors |
| drawcheck, clipcheck, kbdcheck | `852382d71` | DIRECT-58 | 58 of 58; PASS (83 known); PASS (REPORTED) |
| paintcheck, 6,514 builds | `852382d71` | ENG-W5JOIN | 0 breaches; it failed only on 173 known entries that are cured, taken off the list in `d9f4d8650` (REPORTED) |
| what looks like a floor and is none (floorsee, by hand) | `d9f4d8650` | ENG-W5D, 3:34 PM ET | 5-6 and 5-7 read again after a hole in the tool was closed: 0 red. 5-5, 5-8 and 5-9 were searched only for far painting that reads as a floor, not read again in full (REPORTED) |
| test players, 12 seeds, both settings, all five | `852382d71` | ENG-W5JOIN | 5-5, 5-7, 5-8 108 of 108; 5-6 107 (a child on Normal, x 1,672; by touch nobody needs a lift there); 5-9 107 (room 14, x 9,883: the test player misses a way that is on the screen, ruled by the lead) (REPORTED) |
| the light of all nine levels, drawn against asked for | `750a77914` | ENG-W5JOIN | the same, all nine upright, 5-5, 5-6, 5-7 and 5-9 sideways (REPORTED) |
| the store build | `bdaed9ed4` | REL-52 | "Store build check passed: dist has no tracking, ads, collector, service worker or outside addresses." (CHECKED) |

## Play Store §6
| # | Item | Proof |
|---|---|---|
| 1 | Nothing tappable or readable under the insets | clipcheck PASS (83 known), every menu and pop-up, both shapes. Six files of `src/components` changed (Dot's cards, the story player, the satchel and its medals, the veil, the stage's clue) |
| 2 | Back does something sensible on a new screen | no new screen: the six files change what stands on screens that were there |
| 3, 4 | Nothing sent off the phone, nothing loaded from the web | the store build's check, above. In the diff to live: no new address and no wake line; one new fetch, `stripAside.ts`, of the game's own backdrop strips |
| 5 | Sound stops in the background | `src/audio` untouched |
| 6 | Leaving, coming back and rotating keep the place | on the page, `d9f4d8650`, 5-5 to 5-9, each at a flag with three petals taken: turned sideways, turned back, sent to the background, brought back. Same place, flag, lives, score and petals each time; it pauses when it is left; no page error (CHECKED, REL-52) |
| 7 | No dead ends | the lead's ten plays on the head that ships, above: every door reached |
| 8 | Saves survive | a finished save with every find, medal and memory of live 0.10.20, opened on the store build of `d9f4d8650`: nothing gone, nothing changed; World 5 reads 10 of 11 cleared with its 30 stars; every medal shown is still won (CHECKED, REL-52). The one new count, flowers from the shy orchids, starts at nothing beside the old one. A run cut off at a flag of an old 5-5 to 5-9 starts the new stage at its beginning (read in the code, `startAtFlag`) |

The APK's build inputs (`android/`, `capacitor.config.ts`, `public/`, `scripts/`) are untouched; only package.json's version number moves.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01FhBbYNkzDVWVCfHCwa76yD
