# World 5's old pieces, and the tests that judge old levels (for the lead; NOTHING IS DELETED YET)

Made 12-22 on J7. CHECKED = asked of the code on e186bb7f5; my VIEW = what I would do, yours to decide.

## 0. CURED SINCE (section 4). A FAULT FOR THE PLAYER IN RELEASE B (CHECKED in the code; badges.ts:372 to 386, w5Play.ts:926)
- **Cake Dodger (bronze, silver, gold) and Orchid Catcher (bronze, silver, gold) can no longer be won.** They count old cakes left uneaten or trays punched away, and petals caught in closing
  orchids. No stage lays any. Counts players already have are kept, but never grow. Live 0.10.20 still has the old 5-5 to 5-9, so it is release B that breaks them.
- **The medal for beating the Queen without eating a cake (badges.ts:425) is given to everybody** who has not eaten one on an old build: nothing can be eaten now.
- Silk Shaker is sound: wiggling free of 5-1's rug and beds counts.
YOUR CALL, before B ships: count the new things instead (5-3's treats walked past, a butler refused on 5-6 and 5-9, petals from the shy orchids and 5-5's posts), or take the medals out and say so. A
medal somebody has won stays theirs either way.
Not looked at: Dot's, the journal's and the lessons' words about spiders, cakes and trays (w5Lines.ts, lessons.ts, journal.ts, roster.ts), which nothing may ever show now.

## 1. What no stage lays (CHECKED: 5-1 to 5-10 and 5-M, Normal and Easy, layouts 1 to 3, every list of `proto.w5` and every enemy)
World 5's nine levels lay no enemy at all. These fourteen lists of `W5Extras` (w5Kit.ts) are empty everywhere:

| piece (`proto.w5.`) | its rules and drawing | still used elsewhere? | view |
|---|---|---|---|
| soft chairs `chairs` | w5Kit.ts, w5Play.ts, w5Look.ts | no: the polite chairs are `followers` (w5Chairs.ts) | delete |
| cakes `cakes`, the cake record | w5Kit.ts, w5Play.ts, w5Look.ts | the save keeps "any cake eaten" and the Queen's line reads it (w5Kit.test 3): ask the story before the record goes | delete the piece; the record is your call |
| tray butlers `butlers` | w5Kit.ts, w5Play.ts | no: 5-6's and 5-9's are `rude.pourers` and `cuppers`. The butler's PICTURES are shared | delete the piece, keep the pictures |
| teapots that puff `pots` | w5Kit.ts, w5Play.ts | no: 5-5's steam is w5Dare.ts, tag pots are `rude.tagPots` | delete |
| low threads `threads`, `sheets`, the silk line | w5Kit.ts, w5Play.ts | no: 5-4's web is `web`. Silk DRAWING is shared (hungSilk.ts) | delete the piece, keep the drawing |
| closing orchids `orchids` | w5Kit.ts, w5Play.ts, realReach.ts | no: `shy` orchids and 5-5's posts are others | delete |
| sway blooms `sways`, `decor`, `petals`, `mood` | w5Play.ts, w5Look.ts | `mood` is still read as a fallback for a level with no light row: none is left in World 5 but 5-M and 5-10, look there first | delete the first three |
| cocoons `cocoons` | w5Play.ts, levelCheck.ts, realReach.ts | no | delete |
| jumping spiders `spiders` | w5Kit.ts, w5Play.ts | **THE QUEEN CALLS SPIDERS on 5-10** (bossDefs.ts:1271, 1313; engine.ts spawnMinion). They are the engine's spider, not this list's | keep the sheet and the engine's spider; delete the list's crouch-and-rush only if 5-10 does not use it (NOT CHECKED) |
| the Seamstress who throws `seamstresses` | w5Kit.ts, w5Play.ts, w5Creatures.ts | 5-4's Seamstress sits and knits: a picture, `figures` (figures.ts, w5Creatures.ts) | delete the throwing, keep the figure |

And the generator that laid them: gen2/worlds/w5.ts, w5Sections.ts, w5Arena.ts (2,077 lines). The game builds no stage from them; only tests and the garden toy (tools/inspect/gardenToy.ts) do, and
stageSheets.ts reads one list, W5_ROOM_STAGES. VIEW: delete, after the tests of the generator's OWN rules below have moved.

## 2. The tests of those pieces
| test file | cases on an old piece | view |
|---|---|---|
| w5Play | all 6: soft chair, cake, thread and sleeping spiders, tray (2), closing orchid | delete with the pieces |
| w5Kit | 1, 2, 4 to 8, 10 to 12 (chair, cake, Butler, pot, thread, spiders, orchids, cocoons, silk lines and Meeca's letters) | delete with the pieces; KEEP 9 (onScreen), 13 (the lines' words), 3 (the cake record) as you rule above |
| w5SpiderView | all 5 | delete with the crouch-and-rush, or ask it of 5-10 if the Queen's spiders have it |
| w5QA5 | 1, 2 (spiders); 4 (the silk line) | 1 and 2 as w5SpiderView; 4: rewrite onto 5-4's lianas (the let-go after the grab is the vine system's). KEEP 3, 5 |
| w5QA6 | 3, 4, 5 (closing orchid); 11 (the throwing Seamstress) | delete 3 to 5; 11: rewrite onto 5-4's knitting figure. KEEP the other 8, they are thumb, camera and bubble rules |
| w5Fair | 6, 7 (soft chair's seat); 8, 9 (spider) | 6, 7: rewrite onto 5-1's rug and bed; 8, 9 as w5SpiderView. KEEP 1 to 5 |
| w5Lips | 2, 3, 4 (the garden toy's soft pits) | rewrite onto 5-4's soft pits. KEEP 1 |
| w5Order | 4 (cake), 6 (closing orchid) | delete; KEEP the other 5 |
| w5Teach | 1 (the seat's "Wiggle!") | rewrite onto 5-1's bed |
| medalStats | 1 (tray and cakes), 2 (soft chair) | 1: goes with your call on Cake Dodger (section 0). 2: rewrite onto 5-1's rug |
| w5Anims | 2 (the spider's sheet) | KEEP: sheets still in the game |
| gen2/w5Arena (7), gen2/worlds/w5 (6), gen2/gameReal (2) | World 5's generated garden and its cake and tea rooms | delete with the generator's World 5 files; the general rules in them (a roll passes the check, no quiet stretch, rolls differ) are asked of Worlds 6 to 8 by w6, w7 and w8's own tests (NOT CHECKED case by case) |
| gen2/hurtFloor (16) | the hurt floor's rule, which every generated world uses | KEEP all: move it from the garden toy onto a generated stage that is played, World 6 to 8 |
| w5FindHarness.ts, tools/inspect/gardenToy.ts | the toy they stand on | go last, when nothing above needs them; stepToy and dipToy stay |

Red now for want of such a move: w5Play 2, w5Order 4, w5QA5 1 and 4, w5QA6 11, w5Fair 9, w5Lips 4, w5SpiderView 1 to 5.

## 3. The 33 test files that never open a page (CHECKED: each run on e186bb7f5 WITH the page helper `headlessDom.ts`; logs/paged-*.txt)
Without a page the game's list still hands them the old 2-8, 6-8, 7-4 and 8-4 and leaves out 4-D and 5-M: they judge levels nobody plays. World 5 is the same either way.

**25 are green with a page. DONE (c92a086a3): each has the import line, and each was asked which stages it is handed (before: 2-8 at 19,232 px and no 4-D; now 19,659, the played one):** bossAI, budArt, ctestSurvey, dipWayOut, finds, findsPlaced, flowerReach, giantBoss, glideStages, goalsEasy, harpy,
jumpTrails, keepArt, layoutMemory, liftRide, petals, pickups, platformPlan, quotaReach, reachMemo, river, sheetWarm, sovereign, stageManifest, stagePlanGoals.

**8 are red with a page. None is a file to delete:**

| file | red with a page | what it says | view |
|---|---|---|---|
| climbTime | 1, 2, 4 | the file tests the page switch itself, so it must start without one | KEEP as it is, no page |
| easyMode | 4 | Easy flags with no heart on 5-5 and 5-9; red without a page too | KEEP; DIRECT-55 and 59 are curing the levels |
| levels | 1, 2, 12 | 4-D (Dot's flight) and 5-M have no floor at the start or the exit, and no row in the seed table | rewrite: those two are asked by their own tests |
| levels | 4 | "no stage wider than 30,000 px". 30 stages are wider now (4-7 is 49,950) | rewrite: the cap is older than the hand-laid levels, and it is seconds that matter |
| levels | 7 | **2-8 as played: flags up to 3,438 px apart; the rule is 2,300** | a real fault. CURED in the level (d12060a0a, w2Flags.test.ts): all 16 layouts broke it, up to 3,630 px |
| skills | 5 | 4-D: no floor at the start | rewrite as levels 1 |
| zones | 7, 8 | 4-D has no zones and no floor at the start | rewrite as levels 1 |
| recipes | 1, 2 | 2-8 has no recipe: it is laid by hand | rewrite: ask only the stages the generator builds |
| recipes | 4 | 4-D: two flags 271 px apart | rewrite as levels 1 |
| ascentFair | 3 | old seeds of 7-4 and 8-4: the laid 7-4's floor runs past the level's edge, as laid levels do | rewrite: keep the seeds of the climbs still generated |
| safeStart | 1 | 8-4 as played is dark from its first step | THE LEAD: a true finding, for World 8's rebuild. The test keeps judging as it does |

## 4. Since this list was made
Section 0 is cured (e3ecf5f2e, 1d1b60fc8): the medals count what is laid. The `cakes` record stays, Not One Crumb reads it. medalStats 1 and 2 stay as they are until the pieces go.

**Ruled by the lead, 12-22 11:33 PM:** the 25: done. The seven with cases to rewrite: 12-23. The code no stage lays, with its tests: 12-23, after J7.1, one commit.

## 5. More for the seven (found after the list)
- **realPlay 8** (it reads the old builders' table, which gave it an EMPTY 4-8 until J6.2): now it sees the played 4-8 and names "a 300 px pit at x 10,765 (floor 1440, 200 deep)". CHECKED in the
  real engine: he gets out of it to the left and to the right. The test's number for a jump out is too strict there; no fault of 4-8.
- **stageQuality "a row or an arc of flowers is one species"**: its sample leaves out levels laid by hand, World 5 has no other: 125 neighbours, it wants more than 150. Six stages a world instead of
  four give 163, 0 mixed: DONE, the lead's yes. STILL TO DO with the seven (the lead): a sample that skips the hand-laid levels judges less each week, so it must judge the laid ones too.
- **stageQuality's time test, 5-9 at 68 s** (played: 147 s adult, 189 s child, the lead's numbers): teach the model rooms, the way through each in turn, or judge a roomed level by a recorded play. No
  exception for 5-9 by name. Red and named until then.

## 6. What went (12-23, one commit by itself; the lead's word: "delete the piece's code and its tests together, only where nothing lays it")
**Asked first, CHECKED:** all 102 stages on both settings and 3 layouts; the hidden Hollow, 4-D, 5-M and the boss scenes; every recipe (no listed roll, kit or tool builds from World 5's old kit); the
type check, with every import of what went. The Queen's own spiders and chairs (5-10) are the engine's and the boss sheet's: untouched.

| went | its code | its tests |
|---|---|---|
| World 5's roll-a-level kit | gen2/worlds/w5.ts, w5Sections.ts, w5Arena.ts; tools/inspect/gardenToy.ts (the toy that rolled it) | w5.test, w5Arena.test, gameReal.test |
| the tugging chairs, wrapped or not | w5Kit CHAIR, chairPull, seatedIn; w5Play, w5Look | w5Kit 1; w5Teach 1, w5Fair 6 and 7, medalStats 2 now sit him on 5-1's soft bed |
| cakes on the ground, the tray Butler | CAKE, stepButler, trayAt (BUTLER's size and face stay: 5-6's use them) | w5Kit 2, 4; w5Order 4; medalStats 1 |
| teapots, low threads, silk sheets | TEAPOT, threadTouched, humReaches and their painters (the tea table's pot stays) | w5Kit 5, 6; clockMove 4 (its half); w5Danger 5; drawCounts59 6 keeps the cake |
| the old jumping spiders | SPIDER5, stepGate, drawW5Spider, the "!" | w5Kit 7, 8; w5SpiderView; w5Fair 8, 9; w5QA5 1 (its played half), 2 |
| closing and swaying orchids, their cups | ORCHID, SWAY, orchidAt; petals.ts KEEP | w5Kit 10; clockMove 4; w5Order 6; w5QA6 3, 4, 5 |
| cocoons, the thrower of rings, old silk lines | COCOON, silkLine, the Seamstress's row (she knits on in 5-4: figures.ts) | w5Kit 11, 12 (half); w5Play.test; w5QA5 4 and w5QA6 11 now ask 5-4 |

**Tests kept by moving them** onto what is alive: hurtFloor's 17 cases (7-9's kit), doubleTaught (World 6's kits), w5Lips (5-2's lips and 7-1's soft pits).
**Kept:** every picture. Eleven are marked "not used" in the art catalog: armchairLilac2, cakeTier, cocoonHanging, cocoonHangingTorn, orchidHalf, orchidHalf2, orchidSprout, wrappedArmchair2, wrappedChair,
wrappedChair2 and the w5-sway sheet. The cake record in the save, the badge ids and the counts behind them.
**Words nothing says any more** (W5_TEACH and their lines): chair, cake, ate, butler, pot, steam, thread, hummed, orchid, sway, cocoon, silk, spider. The lead: out, in a commit of its own, DONE 12-23. Asked first: no level, card or listed line says one, on any of the 102 stages. (My first list said fourteen; `silkline` was wrong on it: 5-4 says it, "Shiny ones let go!".)
**Found on the way, no fault of the cut:** 5-2, the settee at x 8,650: sat against its far arm (x 8,808), one straight flick up, right against the arm, carries him over it into the gap: a heart on Normal, none on Easy (20 px off the arm he lands back on the seat).

**Do the moved tests still bite?** (the lead asked; planted in the engine, 12-23, then taken out)
- w5Lips, a flick's lean wins over the step he faces (the fault it was made for): 3 red, `seed 1: the 55 px lip at 240 (moss_stone), lean -1, 0 px off: landed at 1200`, and on 7-1 `the 38 px lip at 33608 (moss_stone), lean -1, 8 px off: landed at 490`.
- w5Lips, "past the top" counts only for a top under 60 px wide. Planted, a flick that throws him 260 px on: 408 lines red with that limit, none without it.
- hurtFloor on 7-9, the floor's fall never priced: 6 red, first `hurt, Normal, the real engine with the real heartFall and loseLife: 3 falls are 3 hearts`.

## 7. Five of the seven, rewritten (12-23): levels, skills, zones, recipes, ascentFair
Each now runs with a page, so it asks the stages that are PLAYED. No number moved. 4-D and 5-M are asked in their own tests (dotFlightStage, meecaStage).
**8-4 stays IN (the lead, 12-23):** live main's check never asked the 8-4 that is played, only an old one nobody plays (green). The check now knows a carried light: light is where he is. What is left is one
named find with its number (knownFindsHarness.ts), red if it grows or goes: its flags are listed out of order, and up to 3,295 px apart (rule 2,300). For World 8's rebuild list. recipes asks only the stages the generator builds. ascentFair: 7-4 is laid by hand, no climb, so it is asked for its way through and not for a climb's strip.
stageQuality's one-species sample, which must learn to judge laid levels, is still to do. **safeStart is left as it was**, without a page: 8-4 dark from the first step is for World 8's rebuild (the lead).
