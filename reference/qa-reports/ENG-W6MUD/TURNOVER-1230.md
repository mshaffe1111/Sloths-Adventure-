# Turnover, the join of 0.10.32 (ENG-W6MUD, Wed 12-30)

**In one line:** of 1553 test files 1532 are green and 21 were red. Eleven of the reds are cured in the closed hash (rows 1 to 8), eight files brought by the join are still red there (rows 9 to 13, 15 to 17 and 19), two are old (14, 18). Of the eight, ringKillsCounted, openRock, levelHolds and fallEnds have their cures waiting; lessonsWait and storageKeys have an owner; mapWord and entranceTap are small mends in the tests themselves.

**THE CLOSED HASH: `ad3754b181ea4c7da954730bd126c7cccb21a892`** (reachable from t-eng-w6mud; take the hash, never the branch tip). All seven guardians are in. It stands on 0.10.31's candidate `f0f7c66c3f`.

**It must not ship as it is**: 4-10 can throw him off the eagle without end (first commit in the morning cures it), eight test files are red, the whole test list ran on `8ea1227d21`, fourteen small commits older, and several gates have not run on either (see "Still to run").

## What is in
- Bundle 1 and bundle 2 (reported before: `b48aa25244`, `5ea09f536f`), 9-8 with its three cures (`c871d3d7cf`).
- **The seven guardians**: S-1, 9-10, 3-10, 4-10, 2-10, 1-10, 5-10, each at its builder's last commit with the lead's yes. 1-10's last is `dc15aec470`, 5-10's `61d6c9e958`, 3-10's `05873436b2`, 9-10's `efeae74db9`, 4-10's `ae728d1411`, 2-10's `f42c686425`, S-1's `f0183a9df0`.
- The duck (`5ffe30826b`): a quick pull down, any thumb, while he runs.
- Pictures: every level's whole list (`30a811268b`), World 1's sheet out of eight worlds (`f3724bc4f8`), the old kits out (`50b7e0401b`), the title card that renews itself (`0f00cfd34b`), the cover before a level's first paint (`d1dd132e8a`).
- ART-W6: the words for guardians, all ten new ending cards, the pause menu on small phones, the scenes in their own colours, the ending's row (`36eb78116f`).
- Tests that ask every guardian by himself: guardianFair, guardianAll, guardianDot, guardianKeepsSetting, guardianRoom, guardianDrawn, handMadePace.

## What the join did beside joining
1. **The guardians' shared files were laid together by hand BEFORE the guardians** (`542e154f11`, `1458129482`). Five builders had each added lines; a join that takes one side drops the other's, and no test goes red. Two would have been lost: the hearts off the end card, and the rule that a word three seconds late is dropped.
2. Two rules asked the level's own `guardian` row and passed 2-10 by, whose row stands in its ferry (first lessons, the page's own help). They ask the piece now; guardianRoom.test.ts.
3. The pace list builds a guardian's level only when it is asked for him; all of them at the import made the picture check red in every level.
4. Out with the last of their fights: bossFair, bossReach, bossBot, and what bossTells, modeKeptByRun and oldKitsGone asked the old fights only.

## What ran, on which hash
**The whole test list, once, on `8ea1227d217d995872b4ca76834b8c0e63612378`** (all seven guardians; 1553 files in seven shares, each file on its own):

| Share | By | Asked | Green | Red |
|---|---|---|---|---|
| 1 | ENG-W9HEAT | 220 | 218 | 2 |
| 2 | DIRECT-64 | 223 | 218 | 5 |
| 3 | DIRECT-63 | 222 | 219 | 3 |
| 4 | ENG-W5T | 222 | 219 | 3 |
| 5 | ENG-W5H | 222 | 217 | 5 |
| 6 | ENG-W5F | 222 | 221 | 1 |
| 7, files 1 to 122 | ENG-W6LIGHTS | 122 | 121 (w3TowerDark took 27 minutes) | 1: fallEnds, which never ended |
| 7, files 123 to 222 | ENG-W6MUD | 100 | 99 | 1 |
| **All** | | **1553** | **1532** | **21** |

**On the closed hash `ad3754b181`**, only what the last commits touch:
- ENG-W6MUD: 86 files, 85 green; the 86th (art/inventory) lacked a reference file in my slim tree and is green on a full one (ENG-W5T).
- ENG-W5T: 47 files, all green. ENG-W9HEAT: 19 files, all green. ENG-W5H: guardianFair, guardianAll, guardian and guardianHooks, 114 of 114 tests, all seven guardians. (The three runs overlap.)
- The six files named red below, each run there.

**Gates**
| Gate | Hash | Result |
|---|---|---|
| paint check, all three parts | `8ea1227d21` | PASS |
| lock against 0.10.31 | `8ea1227d21` | 94 of 102 levels the same to the last number; moved: the six guardians on the map, 9-7 (its trees), 9-8 |
| build with RECORD=1, chunk check, picture list | `61d70bd9b8`, six commits before the closed hash | PASS (the picture list after its torn line was mended) |
| types | `ad3754b181` | clean |
| art, known, generality | `8ea1227d21` | PASS |
| draw check | S-1, 3-10, 9-10 on `d9bbeae7ad` (REL-52); each other guardian by its builder on its own tree | PASS, but NOT on this join |
| 9-10 and 3-10 from the title by a touch hand | `d9bbeae7ad`, both ways up | home, four and five hearts, the scenes after them looked at |


## The reds, and their first causes
| # | Test | Red on | First cause | State on `ad3754b181` |
|---|---|---|---|---|
| 1 | waitedForW9 (9-10) | `8ea1227d21` | two scene pictures on no list | cured, green |
| 2 | artUse | same | four boss pieces and World 4's rock pillar, drawn by the old fights only | cured, green |
| 3 | firstKit, anyLayout (2-10) | same | 2-10 swings on World 1's liana and lacked that sheet on its list | cured, green |
| 4 | stageManifest, stageSheets | same | examples that still meant 4-10 and 1-10 as old lairs | cured, green |
| 5 | oldKitsGone | same | 1-10's cracking perch went with the fight | the test is out |
| 6 | gen2/hurtFloor | same | engine.ts names thorns 21 times, no longer 23 | cured, green |
| 7 | guardianFair (5-10) | same | round three: one step near the chair silenced Dot's help | ENG-W6BASKET's `61d6c9e958`, green |
| 8 | toyNumbers, w5Joined | same | the Drake's toy page and the Bent Tree's both 9-81 | the Drake's is 9-83, green |
| 9 | **levelHolds, 1st test** | both | 1-10 still asks for the golden snake's pictures and 5-10 for the spider's, and neither lays one: memory for nothing | **RED.** ENG-W6LIGHTS' cure for the morning: `8311ba41d47177ec4ffb34e3bd9a988ab6844973` (a guardian on a level laid by hand calls no minions). It meets my line for 1-10 in stageSheets.test.ts: take theirs, it is the stricter one. It cures 5-10's spider too (ENG-W6BASKET) |
| 10 | **levelHolds, 3rd test** | both | the test reads World 5's own data (`proto.w5`), and 5-10 has none; it stops there, so nothing after 5-10 was asked | **RED**; cured in ENG-W6BASKET's `5a3b618308` (one line, this test only); run levelHolds once on the join when both cures are in |
| 11 | **openRock** | both | 9-10 fetched the hanging rock's side for nothing (ENG-W5F: no such rock hangs there) | **RED**; cured in ENG-W5F's `67f732199e`, the test unchanged |
| 12 | **lessonsWait** | both | a guardian's room asks for quiet by rule, also where no lesson would have spoken (1-10); the test wants the asking to do something. ENG-W6LIGHTS asked every level: in none of the six guardians' rooms on the map does the engine's first lesson speak, with the line or without; ENG-W6HERD saw one cut in on 3-10's real page. So where it came from is still to find, before rule or test is changed: ENG-W6HERD, then the lead | **RED** |
| 13 | **mapWord** (components) | both | its example of a level WITH a clock is 4-10, and no guardian shows a clock or best time any more, by the lead's rule. The card is right, the example is old: name a level that is no guardian | **RED**, one word in the test |
| 14 | tools/validate/world1, 5 tests | `8ea1227d21`; the same five on 0.10.25 (DIRECT-63) | old, not from this join; no workflow runs it | **RED**, not a gate |
| 15 | **storageKeys** (ENG-W5H) | both; green on 0.10.31 | notThere.ts's two keys, `sloth_card_from` and `sloth_card_back`, are on no list; they came with the title card that renews itself (`4b10047851`) | **RED**, ENG-W6LEAF says what they are and lists them |
| 16 | **entranceTap**, 4 tests | both | it plays 5-10's old fight, which is gone: the joins moved it on to 5-10 while that one still stood; it needs one that still stands (6-10 or 10-10) | **RED**, the test's to mend |
| 17 | **ringKillsCounted**, 2nd test | both | it opens 2-10 as an arena, which it is no longer | **RED**; cured in DIRECT-64's `846b27cb3a` (it asks 6-10) |
| 18 | tools/validate/validate, tests 40 to 43 | both; the same four on `f0f7c66c3f`, 0.10.31's candidate (DIRECT-64) | old, not from this join | **RED**, not looked into; the lead knows it as the old red outside CI |
| 19 | **fallEnds**, "a guardian's shut room" | both; it never ended | the test's fault, nothing hangs in the game: 1-10's room has no walls, so it counted from minus infinity | cure ready, `48d8ac878be5257ad8bd9c1720489c3b0defd736` (ENG-W6MUD, one line on the closed hash); the whole file with it: 8 of 8 tests green in 4 min 40 s |

On 3: 2-10 does draw World 1's liana (DIRECT-64: protoArt.ts drawSwingLianaArt borrows it for Worlds 2 and 9, because World 2's own rope read as a noose). The sheet stays on its list.

## Still to run (nothing of this has run on the closed hash unless it says so above)
- **Clip check**: on no joined hash at all.
- **Draw check** of the whole list and of all seven guardians on the join.
- `recordfiles.mjs`, every level's pictures replayed on the page: started and stopped by me, no result.
- buildcheck, kbdcheck, roadmapcheck, timecheck: last on bundle 2 (`08f04e7590`), before the guardians. art, known, generality: again on the final hash.
- The whole test list on whatever hash ships; tonight's list is older than the last cures.
- 1-10, 2-10, 4-10, 5-10 and S-1 from the title in the JOINED build. Their builders and the lead played them on their own hashes; the lead plays 1-10, 3-10 and 9-10 on the closed one.

## Order for the morning
**The lead's order (10:10, 10:24, 10:42, 10:59 PM and 12:21 AM), each on top of `ad3754b181`:**
1. `bb25e11a6eafc50204276f1b77a95cbb11fa7386`, 4-10 (ENG-W5G; its parent is the closed hash). **A MUST before any release**: who keeps steering back on to the eagle after a landing is thrown off every 0.35 s without end and never comes down (190 s on the real page). It also lets Dot's lines take turns there.
2. `90e75b332ae1ba18f9502a86c19f3556b45a1841`, 3-10, the given round on Easy (ENG-W6HERD).
3. `846b27cb3ae311f82a76e6a070f0867f86be5ad3`, 2-10 (DIRECT-64, the lead's yes, 10:24 PM; its parent is the closed hash): the passengers are ashore before he rolls over, "To the other end!" goes when it is no longer true, and red 17. Draw check PASS on it.
4. `1a4ed7d18ccc9c796fe98a85ec7d18356c546ee1` (W8-PITCH-2): a medal won in S-1 was missing on the sideways end card, "Secret stage" on the Game Over card, and the clip check opens S-1 and every guardian's talk.
5. `67f732199e698ab7770ceda1e75b579ad59fc729`, 9-10 (ENG-W5F, the lead's yes, 10:42 PM; its parent is the closed hash): two of Dot's lines stand long enough to read, and red 11 (his old picture list recorded anew). If stageFiles.json clashes, record 9-10 again, do not merge it by hand.
6. `5a3b6183084f4ec2a2435f0c513c9258bd7a3de2` (ENG-W6BASKET, red 10, one line in a test; the lead's yes, 10:59 PM, by their word: "together with `8311ba41d4`"), so with ENG-W6LIGHTS' `8311ba41d47177ec4ffb34e3bd9a988ab6844973` (red 9). Then levelHolds and stageSheets once. `b822584fae`, which stands on it, still waits (below).
7. `48d8ac878be5257ad8bd9c1720489c3b0defd736` (ENG-W6MUD, red 19; the lead's yes, 12:21 AM; its parent is the closed hash). Without it the whole list never ends, on GitHub too.
8. The let-gos, `0068348159d8fb2c3f6eec0d1e1a3503c673b55b` (ENG-W5D), only after the lead's thumb. Then touchStrokes, climbPush, quickDuck.

**Waiting for the lead's word:** `b822584fae0d1169d447f31d1d2cf12c1bb0b81a` (1-10's four pictures; it stands on `8311ba41d4`, so take both: together they cure red 9; ENG-W6LIGHTS looks at the end card and the album first), `cd66466a1dce35f0e7c6b743fe144d2ccacda588` (ENG-W6LEAF: the next level no longer unpacks a finished story's pictures), 1-10's cone on a poor line (ENG-STEPFOOT). The short lines of 5-10: no commit yet.

**Then the join's own steps:**
9. What's New; REL-52's two commits (tests dealt by time, draw check in halves; one clash, reference/methods/gates.md: both paragraphs stay). **Loading, part B (ENG-STEPFOOT) does NOT go into 0.10.32**: take nothing after `30a811268b` from t-eng-stepfoot.
10. Record the picture lists anew (ENG-STEPFOOT's recipe): (a) `RECORD=1 BASE_PATH=/Sloths-Adventure-/ npx vite build --outDir <dist>`; (b) `node tools/perf/recordfiles.mjs <dist>`, all levels, about 28 minutes, it runs wholeLevel by itself at its end (guardians alone: `--only 1-10,2-10,3-10,4-10,5-10,9-10`); (c) build again, then `node tools/perf/filelist.mjs <dist> --write` and look at what is new; (d) ENG-W6LEAF's lists.py, the one in join-0.10.32/tools: it lets 2-10 keep World 1's sheet. Tonight I ran wholeLevel for the guardians only, which does not see a new picture asked for under the title card. S-1 is on no list; nothing goes red for it, it is only not fetched ahead.
11. The whole test list once on the new hash (the seven shares are in join-0.10.32/walk-all-seven; new files must be dealt in), lock, then every gate. **The clip check first**, alone on a machine, 40 minutes.
12. guard-1..3.webp packed anew by ENG-W6LEAF.

## Small things seen, not cured
- 1-10 still fetches the golden snake's four pictures (enemies/goldsnake-*.webp); I believe nobody draws them there. ENG-W6LIGHTS has it. With it, stageSheets.test.ts should name the creature sheets 1-10 really holds: my line there leaves out every `foe:` sheet, so one asked for in vain is not seen (ENG-W5T's reading).
- 6-10 and 10-10, the two old fights that are left: standing against him in a wind-up costs a heart (spearThrust, clawCombo). As live today.
- tools/art/storyart/cards.py still names venom-atlas.webp, which is gone from the game; the old ending cards cannot be drawn anew with it. The new ones have their own scripts (ART-W6, a38b3ef87b).
- In World 8's scene after 8-10, upright, Flicker is hard to see beside the Monarch's wing.

## The tools of the join
join-0.10.32/tools: chain3.sh joins a guardian with every list settled; hunks.py lays one side's changes in block by block where two took out neighbouring code; norm.py writes the lists every guardian changes; listmerge.mjs and csvmerge.py join the picture lists and the catalog by row. **After any join: parse every .json, .py and .mjs that changed.** A torn line in filelist.nolevel.json stood there for half an evening, and neither the types nor a test saw it.
