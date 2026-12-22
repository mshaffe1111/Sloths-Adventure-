# Release 0.10.19: World 5 begins (5-1 Don't Sit to 5-4 The Leaf Song)

**Candidate:** `release-0.10.19`, frozen at `b28fef7f3253751fa8e0d59a1153ca6cb5ef0da9`. Its full candidate run: 51176614275, **completed success**. Built on 0.10.18 (PR #95).
**Merging:** please use **"Create a merge commit"** (the other two buttons would stop the live site from publishing).

## What a player gets
- **Four new levels open World 5, made by hand.** Bark, wood and stone are safe for ever; anything soft makes Pokey sleepy, and if he stops
  on it he sits until he wiggles.
  - **5-1 Don't Sit**: a stroll over bark and boughs beside soft beds and orchids that shut as he passes, down into the evening.
  - **5-2 Manners**: polite chairs that creep up only while he looks away, and one he must bring along to climb on.
  - **5-3 Not One Crumb**: a tea table as big as a country: jellies, cookies, a cake to climb and an icing slide.
  - **5-4 The Leaf Song**: leaves that open in a tune; he learns it, then rings the Queen's own bell.
- **Mist lies in the deep places**, and the light goes from gold to dusk, with lamps in 5-2.
- **Dot, in every world:** she says "This way, Pokey!" only when he is really lost, and a first lesson about a new thing is never dropped.
- **What's New, 0.10.19, "Do not sit down"** (the lead's words): "World 5! The orchids are lovely. I must not sit down." / "5-1: soft things
  make me very, very sleepy." / "5-2: the chairs only creep up when I look away." / "5-3: I cross a feast the size of a hill. Not one
  crumb." / "5-4: I listen first, then I walk the web's tune." / "There's mist in the deep places and lamps at dusk." / "Dot says less now.
  She says that's not true."

## What else changes
- **Outside World 5 the game plays the same**: the layout lock has every stage outside World 5 identical, 3,264 builds, and
  0.10.18's own bots over all 82 ordinary stages outside World 5, both settings, every tier, ended the same on both versions: **738 of 738
  runs identical, row for row** (read on World 5's line at 328ba11c9; what came after it is World 5's levels and pictures, and Dot's order
  of cards).
- **The old 5-5, 5-7 and 5-9 no longer punish standing still, until their new levels come.** On 0.10.18 the silk wrapped him there and
  cost hearts; the new soft-ground rule replaces it. Their layouts are the same. 5-5's old line about it stays. (The lead's ruling.)
- **World 5's hidden snail moves from the old 5-9 to the new 5-3.** A save that already has it keeps it, and it is not counted twice (played
  on such a save). On some layouts of 5-9 a few petals shift with it. (The lead's ruling.)
- **The Butler is met in 5-M alone now** (the new 5-2 has none), so the journal and its "all creatures" badge ask for him there. A save that
  has met him keeps him. The silk badge reads "Wiggle free of the silk".
- **In every world:** the foot of a step no longer shows the sky behind it: the floor's earth runs on under the bank; a thumb held through a
  scripted moment (Meeca's trunk, 7-4's slide) is still held after it; the menus' big pictures are let go while a stage plays and fade back
  in on the way out, so play holds less memory.

## Known, and left for later
- **The page bots' own faults:** the bots in this release are not yet cured for World 5. One of eight page plays was put past 5-1's first gap
  (x 2,340) and one past 5-4's little pit (x 2,406). With the cured bots nobody is (REPORTED by ENG-WATCH3: 0 of 24 there, 108 of 108 on
  5-4); they come with the next levels.
- **Five test files say nothing about the new 5-1 to 5-4**, and are not counted here: flagSpan, easyMode, realPlay's pit test, sheetWarm and
  dotRooms still look them up in the old builders' table and get an empty stage. ENG-AIRREACH asked their questions of the real four: flags,
  Easy, hearts at the flags and pits are green (REPORTED); sheetWarm was not asked again.
- Frames that paint NEW ground on a run are a new number we keep from now on (World 5 beside 4-3 and 1-6); its cure comes with the next levels.
- Two small spots of dark green left in World 5's near pictures (w5-near, w5twi2-near), named on greencheck's list as owed.
- The test page holds 438 files of the 440 we allow: packing is an engine job before the next levels.

## Merged into this branch
- main `a22f556fa` (0.10.18), 0 conflicts.
- ENG-W5C's line A at `225d1abe9af2fe853b3b8a071c932a50b7f1c8a3`, as ONE commit `f0022f0a2`: patch-id 09e346d89a30 the same on both sides; 789
  report pictures left off and named in 17 folders' STILLS-OFF-MAIN.md.
- `e521807c8`: 180 cured entries off paintcheck's known list, all of the old 5-1 to 5-4 (the first full run asked for it; 0 new breaches).
- `b28fef7f3`: the toy world, the seed tool's own fixture, has its own goal, clock and width (the second full run's one red: it took them from
  the shipped 5-3 and 5-4, which are new levels now). No seed and no expected value touched; the game is as it was.

## The checks
| Check | Counts | Result |
|---|---|---|
| CI candidate 51176614275 on `b28fef7f3` | 31 of 31 jobs (4:39 to 5:31 PM ET): test shards 1123 / 1224 / 1286 / 1394 / 1231 / 1238 = **7,496**, "# fail 0" each, 1 todo (R-165.312, as always). By name against 0.10.18's run 51118811566: **+1,036 / -91**, all 91 of them World 5's old levels, the standing-still rule or renamed (`logs/final/test-names-gone-vs-0.10.18.txt`). Gates: greencheck "1176 pictures ... bad 0", chunkcheck, coveragecheck, clipcheck "PASS (83 known)", kbdcheck, drawcheck, paintcheck 0-2, slotcheck, rolled 1-10 (buildcheck: 1-1 Normal p95 117 ms, Easy 68, budget 150), every seed list | **completed success** |
| lock against 0.10.18, 3264 builds | "lock: 96/102 stages unchanged": 5-1 to 5-4 new, 5-5 (three empty lists), 5-9 (the snail, petals) | as ruled |
| the named tests and World 5's, 114 files each alone | 114 green | EXIT 0 |
| drawcheck 5-1, 5-2, 5-3, 5-4, upright and sideways | PASS each | EXIT 0 |
| page plays, fresh saves, both shapes and both settings | 8 of 8 at the shrine, 0 lives lost, 0 page and 0 console errors; two put past, named above | PASS |
| 5-3's snail on an old save that has it, and on one that has not | kept, not doubled, nothing announced; the other gains it | PASS |
| test page: 5-1 to 5-4 opened, and 5-1 to the Start Screen and to the World Map, both shapes | 0 failed requests, 0 errors; 438 files (not published by this lane) | EXIT 0 |
| store build | "Store build check passed: ... no tracking, ads, collector, service worker or outside addresses." | EXIT 0 |
| tests whose numbers changed | jumpTrails asks 5-6 for 5-4, vineSelfSwing five rolls for three: the new 5-4 has no such vines; no bar lowered. The tests that went are the old 5-1 to 5-4's and the standing-still rule's | read by eye |

## Play Store §6
| # | Item | Proof |
|---|---|---|
| 1 | Nothing tappable or readable under the insets | clipcheck (CI): every menu and pop-up, both shapes; What's New has seven lines |
| 2 | Back does something sensible on a new screen | no new screen: four levels, Dot's cards, one more line on the clear card where golden orchids grow (none in these four) |
| 3, 4 | Nothing sent off the phone, nothing loaded from the web | the store build's check; no new address, fetch or wake line in the diff |
| 5 | Sound stops in the background | the new quiet place plays through the same music bus of the same audio context |
| 6 | Leaving, coming back and rotating keep the place | a flag's save gains one optional field (the orchid posts); older saves read as before |
| 7 | No dead ends | all four levels played to their shrines, both shapes |
| 8 | Saves survive | the snail's old save above; one optional number on a stage's best (orchids), absent in older saves |

The APK's build inputs (`android/`, `capacitor.config.ts`, `public/`, `scripts/`) are untouched; only package.json's version number moves.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01FhBbYP7uJg1vyVtaQQLg1w
