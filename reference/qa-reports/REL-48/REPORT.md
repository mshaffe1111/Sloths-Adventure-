# REL-48: the 0.10.16 candidate (4-8 "Her Cliff, Floor by Floor" + ENG-DOTQ, Dot's queue)

**DRAFT, this line 5:43 PM ET 12-19 (from `date`; its first stamp, "5:19 PM", was typed by hand, owned).** Phase 1 done, phase 2 done; the lead's rulings applied (commits K, N, E, VERSION, W1); the freeze waits on his word.

Brief: `reference/handoffs/briefs-1219/rel-48.txt` (ccr-30301e37-pzupmq). Start 4:15 PM ET (date). Base: release-0.10.15 `15964ab45`
(0.10.15 freeze 2 `fdf87b203` + report-only commits). Matt had not merged 0.10.15 when this started (main `a2f042a6d`).

## The union (each line ONE commit whose only parent is the head before it; no line history, no report picture)
`15964ab45` -> M1 `8bf7f7b4a` -> M2 `f58aa94ad` (pushed [skip ci] 4:29 PM; ls-remote equal; the runs API lists 0 runs for it).
- **M1** ENG-DOTQ: t-eng-dotq report tip `7148a2036` (code `ec1c74a37`), base `60e9d8e5a` (REL-45's M3), 0 conflicts. The change
  outside reference/ has the same patch-id as the lane's own `60e9d8e5a..ec1c74a37`. tsc 0; registrycheck PASS (14 sheets, 187 s).
- **M2** 4-8: t-direct-48 code `76da216d5` + its report tip `389ce333e` (reference/ only), base **`da6d54f1d`**, 21 files in conflict.
  Why that base: da6d54f1d is ENG-48A's "base B" = 5008aae64 + ENG-44A 3d07379e7 (its two parents). 5008aae64 reached the release in
  4-3's squash (REL-44 M1, from ae51d398c; 4-3's line 290a39468 holds it) and 3d07379e7 in 4-4's (REL-44 M2, from 2d383f4c4; 4-4's
  line 96fdb6156 holds it). So da6d54f1d..76da216d5 is 4-8's own work (ENG-48A..H, DIRECT-48). From the plain merge base e0b7ba89a the
  same merge had 49 files in conflict; from 5008aae64, 32. tsc 0; registrycheck PASS (15 sheets, 4-8 among them, 199 s).
  506 report pictures and 3 files over 1 MiB left off (STILLS-OFF-MAIN.md in DIRECT-48, ENG-48A, ENG-48C, ENG-48F).

M2's 21, both sides kept unless said:
1. CATALOG-MASTER.csv: both sides' rows (4-5/4-6's + 4-8's nine w4-48 rows). 2. inventory re-emitted (`catalog_master.py --emit`, EXIT 0).
3. direct/lookoutHarness.ts, ADDED by both for two different toys: 4-8's collared lookout (4-60) keeps it; the release's veiled lookout
   (4-56) moved to direct/veiledLookoutHarness.ts (VEILED_LOOKOUT_*), its importers moved (threadFixtureStage, w4Runtime.test, lay.ts comment).
4. threadFixtureStage.ts: both import sets; TOYS keeps `veiledLookout` (4-56) and `lookout` (4-60).
5. direct/lay.ts: the stage line keeps sprays/updrafts/dives AND notches/views/winchGates. 6. registry.ts: LEVEL_41..46 and LEVEL_48.
7. dotLinesData.ts: 4-2/4-5/4-6's rows and 4-8's rocks/collar/spire.
8. engine.ts camera: ENG-MISTREST's `over` rule with 4-8's `look(p.x, p.y, vw)`.
9. engine.ts + w4Play.ts W4Host.tip: one options bag `TipOpts` (thing/at/who/teach/story) gains 4-8's `must` (GuideOpts.warn); 4-8's five
   `tip(..., true)` calls are `{ must: true }` (keeper x2, hornlook, hornHit, guard).
10. w4Play.ts: imports (eaglet retired; collar/keep/capuchin/sound); dotOut/drawOverNets + `look(px, feetY, vw): MistLook`.
11. finds.ts: w4_note/w4_keepsake (the release's) + w4_book (4-8's).
12. gorgeArt.ts / pieces/gorgePiece.ts: PROVISIONAL, the release's ENG-CAM39 job 13b soft ends kept; ENG-48G's open-air fade and its two
    tests in gorgeArt.test.ts left out (they cannot both stay: each side's tests fail under the other's draws). The lead's ruling pending.
13. pieces/index.ts: DIVE/NOOK + NOTCH/VIEW/GATE. 14. realReach.ts: both import sets.
15. stageTime.ts: playedDiveSeconds AND hornSeconds. 16. eraRoll.ts: patience (less the beats' fills) AND diveFloor AND horn (less its beats).
17. storyStage.ts: BLOOM/HANDS/TOGETHER/MIDDIVE + CLIFF. 18. storyNoTwice.test: the panel list ends 'dive.rest', 'cliff.rest'.
19. w4Runtime.test.ts: neither retired module imported (eaglet's NEST, w4Nests' NEST_WIND); rideToKnot + W4_STAGES/MEET_FOR/kitSays; 'Dot
    explains' = the release's route/rider/Tips body over 4-8's every-World-4-stage loop, 4-8's kitSays added as an OR; duplicate imports out.
20. w4Stage48.test.ts (modify/delete): deleted as 4-8's line retired it (the old 4-8's pins). 21. firsttimer.test.ts: 4-8's one added
    test is word for word the release's: kept once.

## Phase 2 so far (each log in logs/, its head on its first line)
| Check | Counts line | Result |
|---|---|---|
| lock: union vs 0.10.15's OWN record (built at fdf87b203 first, 3264 builds of 102 stages, 16 layouts x both), --intended 4-8 | "lock: 101/102 stages unchanged"; only 4-8 moved | EXIT 0 |
| castBots 4-8 s1-40 both, every tier | 360/360 shrine, 357 PASS, 0 strands, none under 2:00 (quickest 131.9 s), 1 life (child N s25); 3 bot rescues on floor V's veils: kid E s39 x17153, child N s7 x16316, child N s22 x15131 | the lead's word pending |
| why 4-8's medians are ~28 s quicker than DIRECT-48's | kid/adult N s1-3: union 139.0 s; 76da216d5 153-202 s; the union's game with 4-8's own firsttimer.ts 153-167 s; not the queue (dotGuide.ts change out: 139.0), not the taught-before moves (knows []: 139.0) | the bot tool |
| live 4-1..4-6 s1-12 both, every tier, beside 0.10.15's own rows (REL-45 fdf87b203) | 648 of 648 runs identical; every line PASS 12/12 | EXIT 0 x6 |
| 4-8 page traces, ENG-DOTQ's queue spy, fresh, lessons on | adult N upright and kid E sideways: shrine, 0 rescues, 0 errors, LAID PASS; collar on the card before the lookout (x3033 / x3106), cut by the keeper's must (0.5 s / 0.23 s, kid: 1 flicker), back after it read in full; the spire line NOT on the card before the end (its spot 85 px short of the door, under Dot's 0.6 s flight) | to the lead |
| 4-8 door plays both shapes (taps), a still every 0.3 s from x17400 | shrine 139.3 / 138.9 s, 0 rescues, 0 errors; "Touch the door!" whole, Dot's card never over it (stills/) | to the lead |
| registrycheck (union) | PASS, 15 sheets | EXIT 0 |
| paintcheck --part 2/3 (union) | "FIXED, still listed: 4-8\|moss_stone\|h87\|ground", FAIL | red c), the lead's word pending |
| timecheck | squash artifact (four 12-17 times) fixed by `8f1557d5c`; PASS (32 commits, 99 stamps) | PASS |
| generality, knowncheck, artcheck, roadmapcheck | PASS each | PASS |
| Play Store §6 scan 15964ab45..f58aa94ad -- src | 1 hit, in a test (w4Runtime.test kitSays restores its own storage); game code 0 | 0 in game |
| 200 test files (4-8, World 4, the toys, ENG-DOTQ's queue set incl. darkBots, every changed test, tools tests) | running; reds so far: artUse (eagletFly, nestEaglet never drawn: each side retired one drawer), dotOutKnot (pinned to the old 4-8's vine knot) | pending |

## Pending with the lead
Gorge A/B; a) artUse eaglet frames; b) dotOutKnot by property (ready, green alone); c) paintcheck's stale id; the 3 bot rescues on 4-8;
What's New (draft sent 4:37 PM); 4-8's clue ('Eaglets', the old 4-8's) and journalMet eaglet ['4-8'].
