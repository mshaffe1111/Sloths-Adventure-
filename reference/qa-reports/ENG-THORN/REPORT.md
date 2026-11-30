# ENG-THORN (R-165.604 (b)): box 9 (ENG-THORN-i), at the line 11:30 AM Mon 11/30 by `date`; t-eng-thorn-read (step 2) and candidate 0acfb2df5 (step 1)
**EXACT NEXT STEP:** (1) STEP 1, candidate 0acfb2df5: RUNNING past this line on a clean 0acfb2df5 tree: suite shards
1-3/3, the CI tool line (+ tipwalk, registrycheck), drawcheck; 0 'not ok' at the line; counts to t-eng-thorn-read-late and '@parent'.
paintcheck 0-2: READ from t-eng-thorn-read-late 3600a4971 (h's, PASS x3 on 8c191a071, src = 0acfb2df5), per the lead; not re-run.
**clipcheck is OWED, run ALONE on 0acfb2df5 once the running gates end (the lead's word): this box's run beside 8 others is NOT A RESULT.**
Then FREEZE 0acfb2df5 with every totals line -> '@parent'; land only on 'your turn' (MOON first). (2) STEP 2 PASSED (the lead, on shots/box9-danger-read-lit-sheet.jpg, THORN_TIP v3 cbf5bc4e7: 'the spines now read red-brown with pale
points, spiky, it hurts, the painted art still showing'; Easy passed in box 8). (3) STEP 3 goes to a FRESH TAIL on a67836c4e (src = cbf5bc4e7)
after the mechanics land (the lead's word): the read's gates (the D168 set: hurtBedsRead, w3Thorns, w3HurtShelf, the importers of
hurtBeds.ts/protoArt.ts, hurtFloor + the readFileSync set of gates.md; h's run on 6b7d6254b: 90/1, the 1 inherited stumps.test.ts:40),
drawcheck, paintcheck x3, the CI tool line, the lock pair (`lockall --layouts 16 --out` on the landed mechanics, `--check` on the read),
a 1-5 pit still pixel-diffed base vs head, PLUS the owed DARK still (Pokey on the storey above) and a WALLED World 3 hollow still ->
FREEZE -> land. Any red that might be a Chrome OOM kill is re-run ALONE before it is called a defect (the lead).
(box 8's report, ENG-THORN-h: 6b7d6254b:reference/qa-reports/ENG-THORN/REPORT.md; box 7's, ENG-THORN-g: 8c191a071:reference/qa-reports/ENG-THORN/REPORT.md)
## Step 1: the shelf's mechanics, candidate 0acfb2df5 (all run on 0acfb2df5 itself, a clean full tree, `npm ci --legacy-peer-deps`)
No t-eng-thorn-shelf-late and no t-eng-thorn-read-late existed at this box's start (`git ls-remote` 11:10 AM), so every owed gate was run here.
- RUNNING at the line, all started 11:11-11:19 AM on 0acfb2df5 (counts at 11:31 AM): suite `--test-shard=1/3` 425 ok, 0 not ok; `2/3` 380
  ok, 0 not ok; `3/3` 270 ok, 0 not ok. CI tool line (gates.yml:157, then tipwalk --layouts 4, then registrycheck): 94 ok, 0 not ok so far.
  drawcheck: 24 of 40 scenario runs played (11:33 AM), no verdict yet; one page 'Target crashed' (OOM, 1-2 upright) and retried by drawcheck.
  Note: box 7 printed the same 0-'not ok' tallies (425/380/270, 94) at its line: the long files are still running; no verdict until EXIT.
- One kernel OOM kill at about 11:24 AM: a chrome-headless of this box's BEFORE stills (`Killed process 7969 (chrome-headless)`, dmesg), not
  a gate (every gate process still alive at 11:31 AM, `ps`). Named so a gate red can be checked against it.
- buildcheck: per the lead's ruling (a), the known flake R-165.106, not re-run. tierBots 9/9 and the lock pair: box 7's (unchanged src).
- paintcheck: the lead's word (at 11:32 AM by its message): h's late counts on t-eng-thorn-read-late 3600a4971 are the result: 0/3 `1882
  builds of 34 stages ... PASS`, 1/3 `2028 ... PASS`, 2/3 `1928 ... PASS`, all EXIT 0, on 8c191a071 (src = 0acfb2df5). Mine (part 0/3, 5
  stages in) was stopped by PID as a duplicate.
- **clipcheck: NOT A RESULT.** Run beside 8 others (the lead: it must run ALONE), stopped by PID with the duplicate paintcheck and the
  orphan shooter vites: its 6 walks died ('Target page, context or browser has been closed'), so its 'FAIL: 44 stale known entries (1108 s)'
  is screens never visited. OWED alone (EXACT NEXT STEP 1).
- No verdict is claimed for any gate still running (CI #93).
## Step 2: the stronger danger read (t-eng-thorn-read, on 6b7d6254b)
- The lead's ruling (b) on box 8's lit sheet: Normal's brambles still read as brown twigs upright at phone size. src/game/hurtBeds.ts only, all
  in the BAKE (never per frame): (1) NEW THORN_TIP, a warm red-brown accent (v3: rgb 214,70,38 at alpha .9, the painted art shows through)
  on the brambles' top-facing ends, 14 px deep and fading .9 down the bed, laid UNDER the rim; (2) THORN_RIM thicker (dy 3 -> 4 px), still on
  top. Each spine now reads pale point, red-brown thorn, brown cane. Both World 3 beds take it (the shelf's bakeLone and the walled hollow's
  own bakeThorns canvas, ruling (c)); World 1's w1Pits.ts untouched (its pits name no floorArt, so this painter never draws one: the guard
  test). Easy's moss unchanged (ruling (b): it passed). The dark stays dark: the accent is part of the bed's picture, which the world's dark
  covers like anything else (no glow, no additive light).
- **Planted** src/game/hurtBedsRead.test.ts (the recording canvas): THORN_TIP laid source-atop in the bake, BEFORE the rim (under it), deeper
  than the rim; the moss never carries it. RED with the constant and no draw: `# tests 3 # pass 2 # fail 1` ('THORN_TIP: a warm red-brown
  accent laid on the spines (source-atop) in the bake'); GREEN `# tests 3 # pass 3 # fail 0`. tsc EXIT 0; generalitycheck PASS.
- tools/engine/hurtshoot.mjs: the main.tsx route fetch waits up to 300 s (it timed out at Playwright's 30 s default under the gates' load).
- Tuned by eye on the lit still at dsf 2 in three steps (all pushed): v1 b47ea0bcd (alpha .6, rgb 178,54,30, 10 px, fall .7): a shade
  redder, still brown twigs; v2 f1a1b47a5 (alpha .85, rgb 204,66,36, fall .6): mean shift about 5 levels on the bed crop, still close to box 8;
  **v3 cbf5bc4e7 (alpha .9, rgb 214,70,38, 14 px deep, fading .9 down the bed): the spines read red-brown with pale points** (the sheet).
- NOT RUN for the read (step 3, on a pass): the D168 set, drawcheck both ways, paintcheck, the CI tool line, the lock pair, the 1-5 diff.
## Polish check (hurtshoot.mjs HURTSHOOT_PIN=lip, dsf 2, cropped to the bed; scratch trees = 6b7d6254b (BEFORE) and 6b7d6254b + this
box's hurtBeds.ts (AFTER), each + the toy shelf on w3-drops' c as w3HurtShelf.test.ts lays it (never committed); sheet:
shots/box9-danger-read-lit-sheet.jpg)
1. Normal sideways, lit (sheet row 1): BEFORE brown canes with pale tips; AFTER the canes' upper parts warm red-brown and every spine a pale
   point on red. Reads 'thorny, it hurts' at a glance; the painted art (the canes' shading, the spines' shapes) shows through.
2. Normal upright, lit (row 2), the phone-size case the lead failed: AFTER the bed reads as red thorns, not twigs. Its far half sits outside
   Pokey's 125 px glow and stays dark in both (the light's reach, box 8's Polish 4): named, not this painter's.
3. Easy: unchanged since box 8 (the moss path is not touched; the lead passed it). Its BEFORE shoot was killed by the OOM above; AFTER Easy
   stills were still shooting at the line: not on the sheet, named.
4. Dark (Pokey on the storey above): not re-shot this box; the accent is part of the bed's picture under the world's dark, so unlit it stays
   dark. Owed: one dark still with step 3.
5. The walled World 3 hollow takes the same bake (one code path, the test's recorder proves the draw); no still of it (the toy lays the shelf
   only): named, as box 8.
## Lessons applied: D15 (planted test first), D59 (every gate started before the line, named RUNNING), D92, D151 (no roll re-pinned, no list
rebuilt), D168 (step 3's set named below, owed), D170 (World 1 untouched, guard test kept green), CI #93 (each claim with its counts line).
## Learned: a colour accent under a dark overlay loses most of itself: v1 at alpha .6 moved the lit bed's crop by only a few levels; judge
the accent on the lit phone-size still and measure the crop's mean shift before calling it. Under 8 parallel gates on 4 cores and 15 GB, a
Playwright route fetch needs more than 30 s and a third Chromium can be OOM-killed: shoot one tree at a time while gates run.
## Turnover note (handoffs/engine-core.md): NOT rewritten this box (owed since box 8).
