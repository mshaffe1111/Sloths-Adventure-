# World 8's real tree: where it stands (ENG-W6MUD, Fri 12-25, 5:40 PM ET)
**The tree: 4eae0f6527821e53774807b8489b35dcf5dc5017**, on main f4ea3b3b5 (0.10.25). On GitHub through t-eng-w6mud: take that hash, never the branch's own tip. Its twin is /root/w87, branch `w8real`. **0.10.26 is not in it yet; main stands at b1670be5fa1bc4610ffd698127ad79426233b890 now.**

## What is in it, and what each still owes
| | In the tree | Owes |
|---|---|---|
| 8-1 | ENG-W5T 9f693773bee09138e011c1c4267af12c073e464c | ENG-W5T on 9f693773b: draw check, clipcheck, build, chunkcheck pass; the whole list has run, 16 of 1,330 files red, all named below or cured; its rule "a fall must end" (levels.test.ts, by directLevel81.test.ts) waits for the lead's yes; not played by me yet |
| 8-6 | ENG-SWIM ede38f0639c3f603c3b6b64caaa5b75aa7f88090 | their next hash (READ-1's finds, the Monarch's one outline in five places); a hand of its own for the two minutes; **red:** "last flag too far from goal" |
| 8-7 | ENG-W6HERD 52ad021b09abda648a44cd16cd73347e59081f98 | one vine (`handMade.test.ts`, below). Their e0232933834fb0377d5a6198421d92ee9c00f904 changes only `weatherDrift.test.ts`, which is cured in the tree already: at the join take theirs. Their whole suite on 52ad021b0: 9,817 of 9,819, that one red and a known to-do. Played by touch to its card both ways up, three stars; 126 s Normal, 134 s Easy; draw check passed one hash earlier (40e696362) |
| 8-8 | ENG-W6LIGHTS 2a8314d9fd5df668da8bca677306b2c3d8d9ddcf | 554c8307c (its petals in the general rule), then nothing. 137 s Normal, 130 s Easy; draw check PASS |
| 8-2, 8-3, 8-4, 8-5, 8-9 | the old ones | see the order below |

Also in it: `direct/world8.ts`, the map's own words and pictures, no best time on a level without a clock, the Monarch's one outline (`herShade.ts`), the map without its ten hidden pictures (495 KB less for everybody who opens it).

## Known red, and why
1. `wayside.test.ts`, "plants and payoffs": the bow on the net goes from 8-8 to 8-5. Red on purpose until 8-5 is laid; the lead: cure it no other way.
2. `levels.test.ts`, "every level has a flag": 8-6, "last flag too far from goal". ENG-SWIM knows.
3. `climbTime.test.ts`: "old climbs: 6", it asks for 7. Proven: the seven were 8-7, 9-2, 9-7, 10-2, 10-4, 10-5, 10-8, and 8-7 is laid by hand now. The number wants the lead's word (it went down the same way with World 7).
4. `dotLines.test.ts`: 8-1's aside had no approved line. **Cured by ENG-W5T in 2619cac49918a71791a267a2e42e0fdca59b5576, NOT yet in the tree: join it first thing** (two files since 9f693773b: one row in `dotLinesData.ts`, their note).
5. `wayside.test.ts`, "every world has lines, in the right places": it allows a line on stages 2 to 9 only, and 8-1's stands on a first stage. ENG-W5T asks the lead.

### The whole list, by ENG-W6LIGHTS (7:24 PM; parts of it on older hashes, the reds run again on 4eae0f652; not run by me)
| Red | Whose |
|---|---|
| `handMadePace`, 8-1 and 8-6, both settings: the quick bot is lifted on 9 to 15 times, nothing can be read. A hand of its own in `WAY_HANDS` cures it | ENG-W5T, ENG-SWIM |
| `stageQuality`, two tests: 8-1 and 8-6 "played: NaN s"; probably the same cause | the same |
| `heldUp`: 8-1 on Normal, a climb hangs on air at 2495,5020, 8320,4282 and 10070,4282 | ENG-W5T |
| `petals` "spread out": 8-1 16,582 px from 300, 8-6 20,353 px from 2100 without a petal. If a piece holds or hides them, `met()` in 554c8307c is the place to say so | ENG-W5T, ENG-SWIM |
| `settingDials.test.ts`, the whole file: "none of 8-1, 8-6 is rolled any more: name a stage that is" | **mine** |
| `platformPlan` "only 19 stages were large enough", asks 20; `stageQuality` "147 neighbouring flowers in rows", asks more than 150; `climbTime` 6 of 7. Three floors on how much is sampled: they sink with every level laid by hand | the lead's word, one for all three |
| `safeStart.test.ts` (ENG-W5T, 9:06 PM): the first 1,300 px of a stage of Worlds 8 to 10 must be plain ground. 8-1's ends at 495, 8-7's at 1080, 8-6's at 3020 | the lead's word, one for all hand-made levels of World 8; ENG-W5T asks |
| `handMade.test.ts`, 8-7's vine at 1060: it was seen, and is **cured: cherry-pick 6f151c86bbeebecd6d497e321ff54ab06609a04d alone** (ENG-W6HERD; applies clean on 4eae0f652, 151 tests, 125 s, played both ways up by them). `lay.ts` gets a field `Climb.wide` | join it |

**To join:** ENG-W6LIGHTS 554c8307c7e56997f2bd800935abaa04d2f9aa6d for 8-8 (one commit on 2a8314d9f; no clash with 4eae0f652). It changes a general test: `petals.test.ts` counts the petals each tree is sure to give, at the worst case, with a planted red. No play changes. Look at that rule at the join, and tell the lead.

## CHECKED and NOT
- CHECKED on the tree before 8-1 (cccee92f4): the lock, all 100 stages, only 8-6, 8-7 and 8-8 moved; the draw check on those three, both ways up; build, chunkcheck.
- CHECKED on this hash: types, the build, chunkcheck; 98 tests on and round 8-1 (levels, zones, helpVoice, climbTime among them): 96 pass, the 2 reds above. 8-1's pictures both ways up are ENG-W5T's.
- NOT run on this hash: the lock, the draw check, the full test list (the first full run found a red nobody had seen, `weatherDrift`, cured), clipcheck, paintcheck, a phone.

## Tomorrow, in this order
1. **Merge 0.10.26** once it is on main. Clashes to expect: `bossFx.ts`, `stageFiles.json` (theirs, then World 8's levels recorded again), `WorldMap.tsx`. Then take the exception for 1-1 (`MAPS_OWN`) out of `recordfiles.mjs`, and let `filelist.mjs --walk` see that the map asks for no boss sheet.
2. **The full test list, once, on that tree,** before the next level goes in.
3. **8-6**, ENG-SWIM's new hash, only when they send it. NOT fb78d547b: one flight by a real finger on Normal lost 13 tries, cause unknown. Its hand is in their work already (about 124 s by their own runs), the petal rule comes tomorrow, the last flag waits for the lead. **8-1**: play it by touch to its card, both ways up.
4. **8-4**, DIRECT-68's next hash (one flag at the turning point, a last flower in the dark). Not 41e7d46ba.
5. **8-2**, only on DIRECT-65's or the lead's word: eb7574aaa85f1b3aad8a50e4bee90b0c0da747ac, not yet (w8Fair.test.ts is red, the lead rules on it in the morning; the full list is not through). It changes gen2/w8Game.test and worlds/w8.test to leave out whatever is laid by hand: take theirs over mine there. More: reference/qa-reports/DIRECT-82/TURNOVER.md. Look at its `helped` switch with my own eyes; 8-9's older woodVoice files stay out.
6. **8-3**, ENG-W5E df9a50efebe4337d87a1681b306b3995acd3fcd4, laid on 4eae0f652. **Only after the lead's word:** four tests are red till they rule: 3,480 px between two flags over the moon, a vine-swing stage without a vine (both levels.test), no petals (petals.test), the same sky as 8-2 (stageBackdrops.test); and its new hint. At the join:
   - look at: `noThumb.test.ts` (lets by one line of 8-7's, `ghost`), `softFalls11.test.ts` (its pins went from 8-3 to 8-5), `walkedPath.test.ts` (asks 8-9 now: it moves again when 8-9 is laid);
   - clashes: the list of levels in `zones.test.ts`, the row in `levelSeeds.ts`; record 8-3's files again.
   - Theirs: the full list on a99c626f4, 23 red of 10,080 tests; played by touch to its card both ways up. Not run: clipcheck, paintcheck and drawcheck on all stages, a phone.
7. **8-9**, only when ENG-W89 gives the real level (the painted page is c32e8a31ee0b34bebae9ebb1875ba31f40bb5c39). **8-5** (ENG-W5F), which also ends red 1. **8-10** (DIRECT-62 and DIRECT-65); with it her old picture goes from the map, the boss card and beside her words.
8. The recorder (`recordfiles.mjs`) names only what the ONE layout it saw asks for: 10-9 and 10-7 can have a mushroom and do not name its sheet (found by the check of all 102 lists on 0.10.26: 101 hold, 10-9 does not; harmless, the level asks for it itself). Make it the sum over the layouts.
9. After the last one: the test that no card of World 8 names a thing its level does not have; one row for the haze and glow switches; the old generated World 8 out (mind: `sideWall.test.ts` still builds an old 8-1 with it); all lists recorded; lock; draw check of all nine.

What every level needs before it is laid: `PATTERN.md`, 21 points. Who shows the Monarch: `HER-SHADOW.md`. Which tests count hearts: `HEARTS.md`. The shrine's gold line in Worlds 1 to 7: `last-words-worlds-1-to-7.jpg`.
