# REL-44: the 0.10.14 freeze (4-3 "Not in a Hurry" + 4-4 "Both Hands")

Frozen on the lead's word "FREEZE NOW" (12-17 4:27 PM ET by the lead; committed 4:26 PM ET by this container's `date`).
Both levels FINAL at the heads merged (the lead): 4-3 t-direct-43 290a394680503ef488cdb29fb7b0b3c48c57a3af, 4-4 t-direct-44
96fdb61568a6a3e4cf315eb9551d04a6108ce293.

main 8939dee94 (PR #90, 0.10.13) ->
- M1 66a36e9c3: 4-3 by SQUASH (base ae51d398c), 11 conflicts (the trial's, accepted 1:57 PM; replayed by rerere).
- M2 f10370774: 4-4 by SQUASH (base 2d383f4c4 = merge-base of the two heads), 9 conflicts (stageQuality's flower-row sample by the
  lead's ruling 2:17 PM, written as ENG-44E has it).
- F1 c0887e0dc: fallsToy.test's pouring water opens the leaf with a flick (the lead: yes, 1:57 PM).
- M-44E 8135ef7f6: ENG-44E e3b18d996 by SQUASH (base 5d1bb66b1; realReach rides a rising bud's pad; accepted 2:24 PM).
- M-R5 5a7a7b908: ENG-R5 3ed1927c2 by SQUASH (base 233f706b3; the time model's patience term; accepted 3:45 PM).
- M3 db328e88b: ENG-CARD 2a9832329 by SQUASH (the lead's ruling c).
- F2 087d4bc56: directLevel42.test pins the note's hint in the confirmed words (the lead CONFIRMED 3:52 PM).
- 402084d31: 4-2's chime teach is one card (its gust row names `thing: 'chimes'`; the brief).
- cb888af29: VERSION 0.10.14 and What's New "Slow down, then hold on", APPROVED by the lead as written at 3:58 PM.
- 86ed8c1b6: logs (registrycheck PASS, the lock 99/102: only 4-2's hints, 4-3, 4-4; ACCEPTED by the lead 4:27 PM).

Every report picture of every squash left out (STILLS-OFF-MAIN.md in each folder; the lead's ruling b).
Before this commit, on 86ed8c1b6's tree: coveragecheck.test + ciTests.test "# tests 12 # pass 12 # fail 0".

# FREEZE 2 (the release head): committed 5:41 PM ET by `date`, on the lead's word (5:44 PM: ENG-MISTREST accepted, "freeze ONCE")
Freeze 1 c609c46d2's candidate run 50161519137 found four reds (29/31 jobs green): zones, storyNoTwice, rollGuard 4-3 and mistLook
390x844. Since freeze 1, outside reference:
- M1b 6ce526f55: 4-3's final head 26e76a9aa (two chimed wind lanes; storyNoTwice holds both levels' panels).
- M-R6 995e568a5: ENG-R6 7fd5ea20a (eraRoll's quick model counts the patience wait; rollGuard 4-3).
- M-MISTREST 9abc4f766ec50b7453c43ed3be93cc956b220031: ENG-MISTREST f3205c007 (the mist look leaves no trace once over; main's at-rest look stays).
On the tree before this commit: tsc 0; mistLook.test.ts 9/9; on M-R6 the touched files since c609c46d2 221/220 (the 1 = mistLook).

# FREEZE 3 (the release head): committed 6:41 PM ET by `date`, on the lead's word (6:41 PM: DIRECT-43's chime row accepted, "FREEZE 3 ONCE")
Freeze 2 261a94d68's candidate run 50175520613 found: w4Runtime "Dot explains each World 4 piece..." red on 4-3's chimes (test (2)),
and the gates job cut at its 30-min cap (after timecheck failed on my hand-typed REPORT stamp, gone since). Since freeze 2, outside
reference:
- b14a9ba5f: .github/workflows/gates.yml gates job timeout-minutes 30 -> 45 (the lead's ruling 6:28 PM).
- M1c 38d5265117e4f897a3704a40c06a65812a6f2cad: 4-3's chime teach row (DIRECT-43 787248b5a + d66dd41df).
On the tree before this commit: tsc 0; w4Runtime + directLevel43 + storyNoTwice + chimeOnce (a fresh process) 32/32; timecheck PASS.

# FREEZE 4: the re-run list, written 8:15 PM ET by `date` BEFORE the head lands (the lead 8:13 PM: Matt held 0.10.14 on the test link at 8:10 PM)
Matt's two holds, both 4-3's pieces: the fern bridge's painting vanishes halfway across (he walks on air); the mist never clears once he
is on the ledges. ENG-43FIX fixes them on t-eng-43fix from 579a85d8c. FREEZE 4 = freeze 3 + that head, ONCE; then this list, in order.
Owned first: freeze 2's mist-stand stills (`stills/mist-stands-4-3-*-261a94d68.jpg`, frames m-066/m-067 and m-130) show him on the ledges
under a heavy haze and I wrote "the mist settles"; my plays took a frame every 15 s, so no still ever crossed a fern bridge. Countermeasure
in this list: steps 7 and 8 film every frond and every mist ledge run at 0.3 s and I judge each frame, not the sheet.
0. Before: `git fetch origin t-eng-43fix`; `git merge-base --is-ancestor 579a85d8c FETCH_HEAD`; `git diff --stat 579a85d8c FETCH_HEAD`
   names only 4-3's pieces (else stop, tell the lead); read ENG-43FIX's REPORT for what "the mist clears on the ledges" means and its stills.
1. Merge (squash, as M3): `S=$(git commit-tree FETCH_HEAD^{tree} -p 579a85d8c -m synthetic); git cherry-pick -n $S` on release-0.10.14,
   one commit M-43FIX; `npx tsc --noEmit -p .` 0; `node tools/timecheck.mjs` PASS; `git diff 579a85d8c HEAD --stat -- . ':!reference'` = the fix only.
2. Push FREEZE 4 (FREEZE.md section, NO [skip ci]) only after `gh api "repos/mshaffe1111/sloths-adventure-/actions/runs?branch=release-0.10.14&status=in_progress"`
   shows 0 runs (candidate.yml: concurrency cancel-in-progress true; every later push on this branch is [skip ci] until the run ends).
3. CI candidate run on the freeze 4 head, every job, read by name (`tools/namediff.py`) against freeze 3's 5,904; every new or lost name located.
4. The 4-3 set, a fresh process: the 24 files of freeze 3 (`git grep -lE "'4-3'|\"4-3\"|W4_IDS|for \(const id of \['4-|worldIndex === 4|w4With" -- '*.test.ts'`
   + w4RealReach, petals, zones, levels, storyNoTwice, chimeOnce, w4Stages, stormRow) + mistLook.test.ts + every test that imports a file the
   fix changes (`git grep -l <module basename> -- '*.test.ts'` per changed src file). Freeze 3: 239/239.
5. lock vs main 8939dee94's own record: `npx tsx tools/engine/lockall.ts --layouts 16 --check <scratch>/lock-8939dee94.json --intended 4-2,4-3,4-4
   --out <scratch>/lock-f4.json`: 99/102, EXIT 0; then lock-f4 against lock-f3 for 4-3 by field: only what the fix says it moves.
6. castBots 4-3 s1-40 both settings, every tier, in wt43 at the head (cast44.sh's line: `npx tsx tools/inspect/castBots.ts --stage 4-3 --seeds 1-40
   --setting both --par 4 --rows <scratch>/castBots-4-3-s1-40-<h>-rows.jsonl`, read with `tools/rows44.py`): freeze 3's 360/360 SHRINE, 0 strands, 0 under 2:00, 16 rescues; a change
   in the mist's state moves the bots at the mist stands, so it runs whatever the diff touches. The mist speed against 4-2 (runpin) again
   if the fix touches the mist's drawing (freeze 2: 1.19x upright).
7. 4-3 page plays, adult normal upright and sideways, fresh saves (`SHAPES="adult normal upright 0|adult normal sideways 0" tools/plays44.sh <head> 4-3`)
   with `PB_SHOT_MS=300` and `PB_SHOT_X` from `tools/spots43.ts` on the head (at 579a85d8c: fronds r1, r2, r2b, A, r8f, mists r4, r8m:
   920-1860, 3720-4660, 4640-5580, 8520-10320, 13080-14020, 16520-17720, 17920-18860): SHRINE, 0 lost/hits/rescues/errors, every laid line.
8. Judge every frame of step 7 by eye (Law 2): each frond's painting under his feet from the spot to the far end (no air under him, no
   half-drawn leaf); after each mist stand, the ledges and the way ahead seen as ENG-43FIX's report says, upright and sideways. Stills to
   `stills/` (fronds and mist sheets per shape), the verdict per frond and per mist in REPORT.md.
9. Test page: `python3 tools/testlink/build.py "0.10.14 candidate: 4-3 + 4-4"` on the freeze 4 checkout + its smoke (430 files at freeze 3).
   NOT published (the lead publishes Matt's link).
10. REPORT.md and PR-BODY.md on freeze 4 (CI rows by name), [skip ci]; one message to the lead with the full set.
The list as the lead's 8:16 PM ruling widens it (written 8:17 PM ET by `date`): ENG-43FIX's head also (a) changes the WORDS of hint.4-6.mist,
hint.4-6.mist2 and hint.4-9.mist (dotLinesData.ts) and RETIRES the w4.mist row ("The mist is coming back!...", dotLinesData.ts:367) with
whatever sends it and its tests; (b) the mist stays settled on every mist, so the live old 4-6 and 4-9 change behaviour.
- Step 0 expects dotLinesData.ts, patience.ts, w4Play.ts, lay.ts / level43.ts comments, dotTips.ts if it maps the rows, and tests; any
  other file, or any word beyond those three rows and the retired row, stops me (I tell the lead). `git grep -n "w4.mist\b"` after the merge: 0.
- Step 4 adds every test that imports dotLinesData.ts, patience.ts or w4Play.ts, and every test naming 4-6 or 4-9.
- Step 5: 4-6 and 4-9 may show hint-only moves; named by field, they pass only if the moved hints are exactly those three rows' text.
- Step 6 adds castBots 4-6 and 4-9 s1-12 both settings, every tier, on freeze 4 beside the same on freeze 3 579a85d8c (the "before").
- Step 7 adds one upright page play each of 4-6 (9 mist stands, a climb: PB_SHOT_X from spots43.ts `normal 4-6`, PB_SHOT_MS=1000) and
  4-9 (one mist stand at x24932: span 24872-25402, PB_SHOT_MS=300), if the page bot reaches them; otherwise "not run", said plainly. Step 8
  judges their mist the same way and reads the new words on the card.
- Step 3: freeze 3's candidate run took 71 min; the set is planned around it (about 75 min after the head lands).
Amended 8:34 PM ET by `date` (the lead 8:28 PM; my layout error): spots43.ts builds the page's layout (`?layout=1` = variant 2); step 7's 4-6
spans are `npx tsx tools/spots43.ts normal 4-6` on the head (layout 1). 4-9 is a LOOK, PLACED NOT PLAYED, as on freeze 3:
`SHAPES="adult normal upright 0" PB_PLACE=31803,1791,5,40 PB_SHOT_MS=300 PB_SHOT_X=31400-32700 tools/plays44.sh <head> 4-9` (the stand
x31703-31903 on floor y1791, re-read off the head first). Step 8 reports whether hint.4-6.mist, hint.4-6.mist2 and hint.4-9.mist show,
and if not, what makes a hint row show; the retired w4.mist line must not show at all. The 4-9 knot stall near x7400: CARRIED.

# FREEZE 4 (the release head): committed 9:49 PM ET by `date`, on the lead's word (9:47 PM: ENG-43FIX accepted at e0c617cdc, "GO FREEZE 4")
Matt held freeze 3 579a85d8c on the test link (8:10 PM): 4-3's fern bridge painting vanished halfway across; the mist did not stay
clear once he was on the ledges. Since freeze 3, outside reference:
- M-43FIX e57aeb80d8bf46cda55fccc67b85f9ed34a8ab39: ENG-43FIX e0c617cdc by squash from 579a85d8c (frondSpan; drawW4Bent in 3 px strips on FROND_DECK; a settled mist stays
  settled, a part-settled one stops where it is; the lead's words in hint.4-6.mist, hint.4-6.mist2, hint.4-9.mist; w4.mist retired with
  its tip in w4Play.ts, its dotTips entry and its test). 30 report pictures left out (ENG-43FIX/STILLS-OFF-MAIN.md).
On the tree before this commit: tsc 0; timecheck PASS (78 commits, 83 stamps); `git grep "w4\.mist\b|w4:mist|mist is coming back"` 0 hits;
the diff against e0c617cdc outside reference/ empty; 0 candidate runs in progress or queued on the branch before this push.

# FREEZE 4: the list's verdicts (written 10:47 PM ET by `date`; the run and the set on e6d5e1dad, every log in REPORT.md's table)
0. Step 0: base 579a85d8c an ancestor of e0c617cdc; the files and words as the lead named them (three hint rows, w4.mist retired): PASS.
1. M-43FIX e57aeb80d by squash; tsc 0; timecheck PASS; w4.mist grep 0; the diff to e0c617cdc outside reference/ empty: PASS.
2. FREEZE 4 e6d5e1dad pushed 9:49:28 PM after 0 runs in progress or queued: PASS.
3. CI 50212390097: "completed success", 31 of 31 jobs; 5,909 tests, fail 0; +7 / -2 by name vs freeze 3, every name located: PASS.
4. The 4-3 set, 72 files, a fresh process: 768/768: PASS.
5. Lock vs main --intended 4-2,4-3,4-4,4-6,4-9: 97/102, EXIT 0; 4-6/4-9 proto.hints only, the three new texts only (hintswap 64/64);
   lock-f4 vs lock-f3: only 4-6 and 4-9 moved: PASS.
6. castBots 4-3 s1-40 both: 360/360, 0 under 2:00, 0 hits, 16 rescues as freeze 3: PASS. 4-6/4-9 s1-12 at the mist: unchanged against
   the before (the bots fail there on the hops): as ruled. The mist speed: not re-run (the fix does not touch the mist's drawing).
7. 4-3 page plays both shapes, 0.3 s stills: SHRINE x2, 0 lost/hits/rescues/errors, every laid line on the card: PASS.
8. Every frame looked at: 5 fronds x 2 shapes, the painting under his feet the whole way; 2 mists x 2 shapes, settled and staying
   settled: PASS. 4-6 played: SHRINE; 4-9 PLACED, NOT PLAYED: the mist stays settled (freeze 3: it came back): PASS. The hint lines:
   recorded (mist2 handed and overtaken; mist and 4-9's never handed: the last-due-in-a-frame rule; w4.mist never handed). The deck
   edge at DPR 2: SHOWS (beaded), named, not fixed. The lead's own 4-3 play on freeze 4, both shapes (fern and mist fixed;
   reference/qa-reports/LEAD/freeze4/ on the lead's branch): cited, not redone.
9. Test page 430 files + smoke OK, NOT published: PASS.
10. REPORT.md and PR-BODY.md on freeze 4: done (5ffe8e2b0).
Beyond the list (run 10:29-10:44 PM, before the lead's 10:12 PM "start nothing new" reached me at 10:47 PM): the Play Store scan and
build:store on the change (0 hits; passed), drawcheck 4-3 alone (PASS), and the drawImage counts per frame (freeze 4 sideways 384 of
the 400 limit on the bridges; named in REPORT and PR-BODY for the lead's word).
