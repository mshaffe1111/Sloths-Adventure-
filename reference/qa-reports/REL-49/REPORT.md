# REL-49: the 0.10.17 candidate (4-7 "Off the Edge" + ENG-47FIX + World 4's wait help)

**STATE (2:52 PM ET 12-21, from `date`): phase 1 done, one RED found and sent to the lead (zones.test, 4-7 lays no zone; the line's
own red, also on edbc43824); phase 2 mostly done; NOT frozen.** The exact next step: the lead's ruling on zones.test (my 2:48 PM
message), then the 4-7 page traces' result, the whole unit suite, then the freeze on the lead's go.

Brief: `reference/handoffs/briefs-1221/rel-49.txt` at `1d182c593` (origin/claude/practical-hopper-ddpvwh). Start 2:16 PM ET (`date`).
Base: main `c5c433d56` (0.10.16, PR #93, live). The lead: session_01FhBbYN8wYBCXvN3ZxMVwY8 (new since 2:02 PM).

## The union (each line ONE commit whose only parent is the head before it; no line history, no report picture)
`c5c433d56` -> M1 `0df436bba` -> M2 `532d984ab` -> M3 `f45382167` (pushed [skip ci] 2:25 PM; ls-remote equal; the runs API lists 0
runs for it). tsc EXIT 0 after each; registrycheck PASS after each (16 hand-made levels' sheets, 4-7 among them).
- **M1** the 4-7 line: t-eng-soilseam tip `ef891f607` (code `7bc5507ad`), squashed from the plain merge base `f0aef5788`. Holds
  DIRECT-47B's 4-7 `edbc43824`, ENG-FALLFRAME `903a777ac`, ENG-PERF47 `b9b8e3103`, ENG-SOILSEAM `7bc5507ad`. DIRECT-47B's final
  report folder from its tip `dffe280bb` (reference only). 9 conflicts, each read from both sides:
  1. botsLikePerson.test.ts, 2. firsttimer.ts: main's copy is ENG-BOTS1's (REL-48 B), which the line passed through: the line's side
     (+ ENG-BOTS1 jobs 6-7, the moss ride and fork skills, 4-7's bot skills).
  3. dotOutKnot.test.ts: main's copy is the knot toy's `9dc6eafdf` (REL-48 D4), in the line's history: the line's side.
  4-7. tools/perf covered.mjs, run.mjs, spireprof.mjs, uncut.js: main's copies are ENG-47DRAW job 1's lifts (REL-48 D1), in the
     line's history: the line's side (adds the PERF_COST timing `567bffc3f`/`a8b776310` that D1 left out, spireprof's JS callers,
     uncut's put-back gone with FALLFRAME).
  8. ENG-47DRAW/REPORT.md, 9. ENG-CARDLIFE/REPORT.md: main's copies are the later ones (the lift lists; the "(to 7:48 PM)" fix).
  Auto-merged, then fixed: w4Runtime.test.ts and threadFixtureStage.ts each got the knot toy's import twice (tsc TS2300): each file is
  the line's own copy. engine.ts, w4Play.ts, dotLinesData.ts = the line's copy plus exactly REL-48 S (4-5's tear). Every other file
  both sides changed (497) = the line's copy. The line deletes w4LongDrop.ts (the old 4-7): nothing calls it. CATALOG-MASTER.csv: the
  line's 8 rows; the inventory re-emitted (`catalog_master.py --emit`), equal to the merge. 489 pictures / files over 1 MiB left off.
- **M2** ENG-47FIX: t-eng-47fix tip `7d0956ff0` (code `4dc420844`), merged from its true base `edbc43824` (already in M1): 0 conflicts.
  Code patch-id = the line's own `edbc43824..4dc420844` (f76b381f8a2b). 65 pictures off.
- **M3** World 4's wait help: t-eng-draw59 tip `78013142f` (code `f984986d1`: ENG-WAITHELP `ef5b7fc68`, ENG-W4MID `2ea813937`,
  ENG-DRAW59 `f984986d1`), base `3a6b44868` (REL-48 S's six files equal it exactly): 0 code conflicts. Code patch-id = the line's own
  `3a6b44868..f984986d1` (6232151d216c), file by file. 102 pictures off (ENG-SLITCUE's 12 stills were already named there).
- After the union, each its own commit: `76e0c1c38` 4-7's clue (the lead's words, 2:33 PM ruling); `f7452080c` VERSION 0.10.17 and
  What's New (accepted 2:33 PM); `675b3a3ca` the stamp fix (below, "timecheck"); report-only log commits.

## Phase 1 (logs/phase1/)
| Check | Counts line | Result |
|---|---|---|
| tsc after M1, M2, M3 | EXIT 0 each | PASS |
| registrycheck M1 `0df436bba` / M2 `532d984ab` / M3 `f45382167` | "registrycheck: PASS (18 stages ...; 16 hand-made levels' sheets: 3-2 ... 4-7, 4-8 ...)" | EXIT 0 x3 |
| the 97 test files naming 4-7 or a World 4 stage, + wait-help, slit, goal-lesson, W4MID toys, each its own process, on `f45382167` | 97 files, 758 tests, 757 pass, **1 fail**: zones.test.ts test 7 "'4-7: its layout declares no zone'" | **RED, to the lead 2:48 PM** |
| zones.test.ts on DIRECT-47B's level head `edbc43824` | the same 20/21, the same message | the line's own red |

## Phase 2 (logs/phase2/)
| Check | Counts line | Result |
|---|---|---|
| lock vs 0.10.16's OWN record (built at `c5c433d56`: "lock: wrote 3264 builds of 102 stages"), on `f7452080c`, --intended 4-7 | "lock: 101/102 stages unchanged"; only 4-7 | EXIT 0 |
| castBots 4-7 s1-40 both, every tier, fake and touch (`f45382167`) | every tier PASS 40/40 each input; 360/360 shrine, 0 rescues, 0 strands, 0 lives, none under 2:00 (quickest 144.4 / 144.6 s); tier lines IDENTICAL to DIRECT-47B's `b8789c685` logs and 360/360 runs identical, both inputs | PASS |
| live 4-1..4-6 + 4-8 s1-12 both, every tier, beside 0.10.16's own rows (REL-48 FREEZE 2 `311950c38` = main's tree outside reference/) | every line PASS 12/12; 4-1, 4-4 108/108 identical; 4-2 101, 4-3 70, 4-5 1, 4-6 4, 4-8 13 differ (time; 4-8 4 runs +1 hit) | PASS, causes below |
| the swap: the union's game with 0.10.16's firsttimer.ts | 4-2, 4-5, 4-6, 4-8 108/108 identical to 0.10.16 (the moves are the bot's: ENG-BOTS1 jobs 6-7, the moss skills); 4-3: 3 runs still differ (child Easy s2/s9/s10, +4.5/+7.2/+7.8 s, time only) | bisected |
| 4-3 bisect: M2 `532d984ab` (M1+M2) with the old bot, child Easy s1-12 | 12/12 identical to 0.10.16: the 3 are M3's (the wait help on 4-3's five fronds) | named |
| quick gates on `f7452080c` (then the stamp fix) | knowncheck PASS (artUse.allow 1 fewer), generality 26/26 PASS, roadmapcheck PASS, artcheck PASS, coveragecheck PASS; timecheck FAIL 16 (squash stamps) then PASS (6 commits, 99 stamps) | PASS |
| words (whatsNew.test, playerText.test, the ten stageClue readers, directLevel47) | 4/4, 82/82, every file fail 0 | PASS |
| soilseam.cjs | run by no workflow, package script, test or tool (two comments in groundPaint.ts name it); its line not moved | not in the set |

## The words (the lead's ruling 2:33 PM)
- 4-7's Stage Cleared clue (stageClue.ts:58), replaced with the lead's: 'A Green Belly' / "Moss stains all down your front. The
  mountain came with you to the very edge." (the old 'Soft Landing' named the old level's long drop).
- Stand as they are: the panel 'slide.rest' (storyStage.ts:71-73), the journal line (pokeyJournal.ts:90), the name and blurb
  (stagePlan.ts:124), Dot's four lines (dotLinesData.ts:284-287), way.4-7 (:465).
- "long drop" in src: 0 hits a player can see (two generator section names, w3Sig31Curtain.ts:23, w3Sig31PuffLit.ts:28).
- What's New 0.10.17 "Down the wet moss": "New stage: Off the Edge. I slide down the mountain on wet moss and jump the rocks." /
  "A glowing spot shows me where to hang or stand still, and Dot flies there if I miss it." / "Dot's tip to reach the shrine now
  comes early enough for me to read it."

## What a player now sees at each wait place (the union, layout 1, counted with the game's own builder)
- 4-3 (5 fronds, 5 buds, 2 mists): each frond's spot has the glowing mark (new), its ring filling as he waits, fading once it
  unrolls; kept still near it but off the spot for 2 s, Dot flies to the spot and waits, the view eases over, and she says "Stand still
  right here, by the frond." (once a stage). Buds unchanged; the mist's glow gains a rim at its spot's ends (draw only).
- 4-5 (6 net knots, the tangle, the far knot = the tear): off a net knot's spot 2 s: Dot to the spot, "Not there! Hang still on the
  glowing spot."; the tangle: a mark at his place beside her (new), "Over here! Hang still right beside me."; the tear as in 0.10.16
  ("Not there! Hang still here, by the tear."). On a knot's spot Dot stays beside him at his shoulders, not over him.
- 4-9 (5 ground knots, 1 mist): off the spot 2 s: "Not there! Stand still on the glowing spot."
- Each card comes down the moment that piece is done. Every mark's rim ends at the place's own ends (the tangle's as before).

## timecheck (the squash artifact, as REL-48's 8f1557d5c)
The squashes carry report lines written 12-19/12-20 with undated times, read as 12-21 after the squash (16 stamps). Each line's
day from its own commit on the line (git blame): DIRECT-47:28,:111, ENG-47B:3, ENG-MOSSEND:6,:62,:90,:166 = 12-19; ENG-47FIX:7,:119,
ENG-PERF47:71 = 12-20. Only the day was added.

## Owned slips
- npm's install touched package-lock.json in the main checkout's working tree; restored before any commit, never committed.
- My first rows comparer counted runs found on one side only as "differ" (the 4-3 bisect read "identical 0"); fixed, re-run.
