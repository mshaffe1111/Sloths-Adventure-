# KIT-W3b: World 3's LEVEL bricks (R-165.505; content/kit, Opus 5.5 high). Branch t-kit-w3b, cut from t-eng-w3 13135bf6b

## EXACT NEXT STEP (box 9 KIT-W3b-i hand-over, 12:21 PM ET Mon 11-30 by `date`)
Base 4be3af20b; head = this commit (pushed, ls-remote equal). tsc 0; generalitycheck PASS (68 files, 26 literals, 26 known) (box9/).
1. **Step 4 (merge t-eng-w3 by the LANDED hash, ENG-PLACE-a / the shared bricks): NOT STARTED, no hash came from the lead this box.**
   When it comes: merge by hash (the line's copies of the shared pieces replace ours), tsc, generalitycheck, R1 (16 rolls, full counts),
   w3Teach32, w3Fern32, w3Level (:266 inherited: 3-3's purge 'laid 14 of 18', base 2e3b9d4e5 alone gives the same, box8/w3Level-base.txt).
2. **The story rows are IN (step 2), each word for word from lines-3-2.md (origin/t-story ee6e08ee):**
   mission stagePlan.ts:92 'Prowlers never look up. Hang high, and stay out of the light.'; page pokeyJournal.ts:72; clue stageClue.ts:39
   ('Never Looked Up'); way wayside.ts World 3 stage 2 + its new-look row dotLinesData.ts way.3-2 (old and new text both the keeper's
   line: dotLines.ts swaps by the old words); note w3.ts W3_TIPS '3-2.dot.note'; ocelot tip journal.ts:31 (the shared journal card: the
   keeper's row REPLACES it for every stage, as written); find hint finds.ts:418 = the keeper's FALLBACK ('Glowworm Path. She left it
   right on your way.': the real row lays no fixed flag count, so the landmark line is not true on every roll).
   **No test held the old words** (grep of src and tools: the old strings only in the 7 source rows), so a new test holds the new ones:
   src/game/story32.test.ts 2/0 (box9/story32.txt); PLANT: the old mission back -> 1/1 red on '3-2.mission' (box9/plant-oldmission.txt),
   reverted, 2/0. **No other stage's text moved:** the 60 test files that import those modules (box9/story-test-files.txt), base
   4be3af20b (a clean worktree) vs head: `573 tests, 571 pass, 1 fail, 1 todo` on BOTH, and the 573 top-level results are the SAME list
   (diff empty). The 1 fail is **w3Teach32.test.ts:38 (test 2), the glow 5/16, INHERITED = box 8's engine red (topUpFoes,
   ENG-PLACE-a's box)**; the todo is w1Arc19.test.ts:191 (R-165.312). box9/rows-diff.txt: every changed line is a 3-2 row or the
   ocelot card. clipcheck on the head: `PASS (83 known) (463 s)`, EXIT 0, no new breach (box9/clipcheck.txt; it walks every Journal page, the Satchel's find reader, menus and Pause).
3. **Open, for the lead to number (not mine to build):** (a) the note line is in the kit's tips table but NO find says a line: 2-2's
   LINES_22.note (w2Arc22.ts:60) is the same, unsaid since BUILD-22. An engine piece (say a kit tip when a find is picked up).
   (b) lines-3-2.md 'Retired with 3-2': eng.glow.woke (dotTips.ts:40, dotLinesData.ts:190) and hint.3-2.dark (dotLinesData.ts:191) are
   still in the tables; not on my step list, untouched.
4. **W (beat 7) ruling written into READY-32.md** with its counts (V11 'r' cap 5 of 9 on 24 lines of box8/r1n-fern-root.txt, 0/16 asked
   beats; the fern climb 16/16).
5. Note for the next box: node_modules was missing in this container; `npm ci` fails on a peer-dep conflict (ERESOLVE); `npm ci
   --legacy-peer-deps` installs (459 packages).

## Polish check (box 9)
Words only, no stills: the lines are the keeper's verbatim (story32.test). Their fit on the screens: clipcheck (above). Word counts:
way 8, note 9, find hint 9 (story32 test 2: under 10), ocelot tip 12 (journal.test: 12 or fewer), mission 12, clue 11, page 16. NOT
judged on a phone by eye: the 3-2 stage card and clue screen are not in clipcheck's walks (it walks menus); first still on the green head.

## Learned (box 9)
- Check node_modules by its exit, not by a missing echo: tsc's 'cannot find vite/client' was the first sign; a run without it is void.
- Never edit while a baseline that loads those files is running: tsx loads each test file when it starts, so the 'base' read my edits.
  The baseline goes on its own worktree of the base hash (git worktree add --detach), then base and head run side by side.
- A brief's 'their tests hold the old words' is a claim; grep the strings first. Here none did, so the words needed a NEW test, planted.

## EXACT NEXT STEP (box 8 KIT-W3b-h hand-over, 11:38 AM ET Mon 11-30 by `date`)
Base 2e3b9d4e5; head = this commit (pushed, ls-remote equal). tsc 0; generalitycheck PASS (68 files, 26/26 known). Files in box8/.
1. **The glow red: ENGINE-WORTHY, sent to '@parent' (rule 22; no 3-2 data patched).** In the final try of seed 2 Normal, topUpFoes
   (pipeline.ts:4162-4165) takes every MAIN piece of the asked sections. :1739 makes a piece main by default (`pc.main ?? pl.kind !== 'over'`),
   so rootBrick's in/out banks (w3.ts:312/:316) are main. Every t=0.5 is tried before any 0.25/0.75 (:4181-4192), and the first spaced
   one wins (:4197). C's in@0.5 (16789) beat floor@0.125 and @0.875 (both ok); floor@0.5 was refused before the list. The function never
   sees the hints, so no guard keeps rule 6. Proposed fix: never stand a top-up between a TEACH hint and its reach, nor on a section's
   entry/exit piece when the section has another main piece. Same shape as 3-3's purge top-ups (w3Level :266 below). Now 5/16
   (box8/w3Teach32.txt; base 8/16, w3Teach32-base.txt: W's brick changed which rolls hit it).
2. **n8 'no hide laid' 16/16 -> 0/16: the fern hide.** W3_STILL32 'w3-hide-fern' is bush 'grotto' (drawW3Fern, w3-props#fern), 170 px
   wide (BUSH_W.grotto), 105 px tall vs Pokey 89.1. W is climbFern32: 3-2's own copies of the four climbs with hideSocket('fern',
   'foot', 0.2), the pool's ONLY twists (noTwist strips 'twist' from every other brick's copy in kitLib32 only). It is in 3-2's pool
   only (no other stage's manifest moves). **A root W was rolled first and refused V11 16/16** (nodeCode.ts:336: ARC_32 already holds
   4 of 9 content 'r', cap 40%; W sits between 'f' and 'g', so only 'c' fits; box8/r1n-fern-root.txt). So W drops off the entry bank
   into the fern and leaves up the vine, not off a root. **FOR THE LEAD/DESIGNER:** 3-2.md :37 says 'the root ends over the stretch'; the
   string's mix can't hold a 5th root. w3Fern32 2/0 on 16 rolls: one fern, whole on W's foot, before the vine. At t 0.15 it hung 3 px
   over the step; the test caught it and the socket moved to 0.2. PLANT: no hide socket -> 16 'no hide laid' + 16 '0 ferns', red
   (box8/plant-nofern.txt).
3. **R1** (box8/r1n-fern-final.txt): `R1n COUNTS: 16 rolls on the real row: 0 clean, 0 refused on FLAGS ONLY, 16 refused on something
   else, 0 threw; 16/16 lay every asked beat`; the one family left is the quiet line 16/16, THE ENGINE'S (R-165.616). The probe now
   reads a FILL letter (m, l) as judged by the pipeline's own ask (nodeAsks.ts:176-178), not by the realised type letter (before: 14/15).
4. Counts, each file alone on the head: w3Fern32 2/0, w3Row32 4/0, w3Noise 12/0, w3Shelves 2/0, w3Lure 7/0, lureRow 2/0, w3Teach32 1/1
   (glow 5/16, item 1), **w3Level 6/1: :266 3-3's purge 'laid 14 of 18' (seed 1 Normal), INHERITED: the base 2e3b9d4e5 alone gives the same 6/1, the same 'laid 14 of 18' and 'laid 15 of 18' (box8/w3Level-base.txt)**; w3HazardAsks 7/0, w3Thorns 7/0, w3 10/0, w3Root 3/0 (all eleven importers of w3.ts plus w3Fern32: 0 reds of ours).
5. NOT DONE: step 4, the story rows (mission stagePlan.ts, page pokeyJournal.ts:72, clue stageClue.ts:39, way wayside.ts, note,
   journal ocelot tip, find hint finds.ts:418 fallback). They are shared files whose tests hold the old words (playerText, dotTips):
   one box with their tests. Step 5 (merge t-eng-w3 by KIT-W3-SHARED-a's hash) waits on the lead's hash.

## Polish check (box 8)
No stills: R1 is red on the engine's quiet line and w3Teach32 on the engine's top-up (rule 29). The fern's fit is checked by numbers
only: 170 px wide, 105 px tall (1.18 Pokey), whole on the floor (w3Fern32). Its look on a phone is NOT judged yet; first still on the
GREEN head.

## Learned (box 8)
- Roll a new brick's CONTENT TYPE against the string's mix (V11: no type over 40%, no two neighbours the same) before laying it. The
  design's picture ('a root') can't always be the brick's type; a fill letter (m) leaves the type to the mix.
- A probe that matches beats by letter must know FILL letters: 'm' is judged by the ask, never by the laid type.

## EXACT NEXT STEP (box 7 KIT-W3b-g hand-over, 11:17 AM ET Mon 11-30 by `date`)
Head: t-kit-w3b **2baea3ed2** (pushed, ls-remote equal) = baf8b8c8a + 3-2's real row (cd6a2d563 + a4d9a27f9, picked by hash from
602179ef7 + 1021417f8) + ce9d8204d (step 1 counts) + 2baea3ed2 (step 2). tsc 0; generalitycheck PASS (68 files, 26/26 known).
1. **OPEN RED, OURS: w3Teach32.test.ts (test 2) 8/16, glow only** (box7/w3Teach32.txt): on normal 2, easy 2, easy 3, normal 4, easy 4,
   easy 5, easy 6 and easy 8, an ocelot with socket **'topup'** stands on C's (w3-root-lit) ENTRY bank, 116 px after the glow line
   (seed 2 Normal: line x 16673, topup x 16789 y 587, the entry bank; box7/between32 probe). TRACED (a TRACE32 log in pipeline.ts,
   reverted, never committed): C's **ocelot2** IS laid by the socket fill (seed 2 Normal: at 18626, patch [18329,18675]; no skip at :3835
   opening, :3838 patchFor or :3842 foeInZone), is NOT spaced out by poissonPlace (:3920) on Normal 2 and 4, and at :3943 is kept=true,
   inZone=false on EVERY try of seed 2 Normal (x 18171-18705); yet the final stage's fills hold ocelot1 at 17879 and no ocelot2. So the
   drop (or a re-lay) is AFTER :3943, in a step not traced yet (the final ocelot1 x 17879 is none of the traced tries' xs: a later
   repair/re-lay moves them). On Easy (6 of the 8) the 60% cut :3933-3941 also applies (C's watchers are `easy: 'soften'`). Either way
   the ask's count ends short and the ask's top-up (:3969-3970 -> topUpFoes :4136-4201) stands it on C's ENTRY bank. Next: log the
   final build's foes after the search picks it (gen2.repairs, the last try), find the step that removes ocelot2, then fix where the
   cause is: C's watcher spots, on Easy 'stay' for
   an ASKED watcher (the ask fixes the count) or the top-up never on an entry bank (ENGINE-WORTHY, rule 22: the same top-up as box 6's
   open red w3Level.test.ts:261). Never by loosening the test.
2. **The quiet line, traced as the lead asked (no data changed)**: the search's length repair (pipeline.ts:5202-5209, repairs kind
   'length' on every roll, box7/grow32.txt) calls growPlan (:5334); its works list (:5341, nodes reversed) gives the new slot to the
   last working node, S (n14): w3-root-den laid twice; ocelot*3 fills only the first; the second (4,380 px) is empty on Normal. RULED
   (the lead, 11-30): the ENGINE's, R-165.616, an engine box fixes it for every level; NO 3-2 data change; named in READY-32.md R1.
   Glow's thing RULED (the lead, 11-30): the first lit patch OR its socketed watcher, whichever is first (w3Teach32 holds it; a 'topup' is
   never the watcher). With it the 8/16 glow red stands: the hurt between is the top-up ocelot, not the watcher (box7/w3Teach32.txt).
3. n8 'no hide laid' 16/16 (the fern hide, its test + plant): not started.
4. Step 4 (merge t-eng-w3 with KIT-W3-SHARED-a's hash) waits on the lead's hash. READY-32.md not updated this box.

## Box 7 (KIT-W3b-g): what landed (counts, each ALONE, files in box7/)
- **Step 1**: the real row onto t-kit-w3b by hash, no conflicts. lureBots 6/0, w3Lure 7/0, lureRow 2/0, w3Row32 4/0; w3Noise 11/1 on the
  row (w3Noise.test.ts:364 pinned draftRow('3-2').kit === 'w3'), base baf8b8c8a 12/0, fixed 12/0 (the pin now 'w3-32': the toy plays on
  its own frozen kit, toyBase, so the row cannot move what it checks). R1 real row (r1n-row-landed.txt, after step 2 r1n-row-step2.txt):
  16 rolls, 0 clean, 16 other, 0 threw, 14/15 beats on 16/16 (n7 Pf now laid by the shelves); left 16/16 n8 hide + 16/16 the quiet line.
- **Step 2 (R-165.632)**: the keeper's three TEACH lines verbatim in W3_TIPS; W3_TEACH32 = kitLib32's teachTips; 3-2's OWN copies in
  kitLib32's pool only: w3Arrive32 (start-only ledge, hang at 0.1), w3Ledge32 (rests/goal), the four climbs + still on the foot at 0.7
  (n5, the beat before X), rootLit32 + glow on C's entry at 0.1. Lead's ruling (11-30): still before X (X's ocelot walks his floor), glow
  before C (the first lit patch). w3Teach32: 48/48 socketed, said as TEACH, in order; gaps hang 926-1,030, still 965-1,255, glow
  1,186-1,247 px; 8/16 glow 'hurt between' (item 1). PLANT (box7/plant-hang09-noclimb.txt): hang at 0.9 + no climb copies -> 40 misses
  (16 hang under 800, 16 still on no socket, 8 glow) -> red; reverted, re-run on the final source: 8 misses (glow only).
- Not done: the story rows (mission, page, clue, wayside, note, journal tip, find hint) where their rows live; n8 hide; the quiet line's fix.

## Polish check (box 7)
No stills: the bots and the row are red (rule 29). The lines are the keeper's verbatim (test 1 holds them).

## Learned (box 7)
- A teach line's "nothing that hurts between" must count EVERY laid animal, top-ups included: the top-up put an unasked prowler on C's
  entry bank 116 px after the glow line; a check on the brick's own sockets alone would have passed it.
- A test pin on a draft row's kit (w3Noise:364) goes red when the ruled row lands; the toy's own frozen kit kept the meaning.

## EXACT NEXT STEP, SHARED LANE FIRST (the lead's ruling, received after box 6's hand-over; 10:58 AM ET Mon 11-30 by `date`)
The shelves (R-165.629), the toys' frozen row and the harness pick fix (R-165.628) go on their OWN branch **t-kit-w3-shared from t-eng-w3
0060fbd269270debbc506a39c517336cdb40d538 by hash**, with tests + plants and w3Level.test.ts:87 extended for floating, gated (suite shards
touching w3/lure/noise, the CI tool line, lock vs 0060fbd26, the 16 ciTests.known files on both trees) -> FREEZE -> '@parent' -> land on
'your turn'; then merge it by hash into t-kit-w3b and go on with 3-2's own items (box 6's steps 1-4 below). Box 6's dry run (each pick
alone on 0060fbd26, nothing pushed): 08101f1de conflicts only in REPORT.md (take the code, leave the report); a284082a1 conflicts in w3.ts
and w3Level.test.ts (0060fbd26's W3_LEVEL has no `...W3_ROOTS`: write `[prowl x4, ...W3_CLIMBS, ...W3_FLOATS]`); dde94fd05 conflicts in
lureHarness.ts and w3Lure.test.ts. **0060fbd26 has NO W3_ROOTS** (box 3's roots live only on t-kit-w3b), so two plants need a source
of their own there: (1) R-165.628's plant (w3Lure.test, 'the old any-floor pick takes a root brick's ocelot'): hand the toy kit a brick
on 0060fbd26 that lays an ocelot on a long floor BEFORE the toy (a prowl floor at 'ki', or a test-only section in the plant), and keep the
test's meaning; (2) lureRow.test imports W3_ROOTS: use W3_FLOATS only on the shared branch. Also on the shared branch: the 3-3 purge red
(w3Level.test.ts:261, box 6 step 1 below) must be fixed before FREEZE: it is the shelves' socket, and it will show there too.

## EXACT NEXT STEP for 3-2 (box 6 KIT-W3b-f hand-over at the box line, 10:56 AM ET Mon 11-30 by `date`)
Head: t-kit-w3b **dde94fd05** (pushed, ls-remote equal) = 86adfbdfd + a284082a1 (step 1, the shelves) + dde94fd05 (step 2, the toys'
frozen row). tsc 0; generalitycheck PASS (68 engine files, 26 literals, 26 known). Every count below is ALONE, file in box6/.
1. **OPEN RED, OURS (needs an R-number from the lead): w3Level.test.ts:261 'the purge's exact count' 6/1** on a284082a1 and dde94fd05
   (box6/w3Level-head.txt: seed 1 Normal laid 14 of 18, seed 3 Normal 15 of 18); base 86adfbdfd 7/0 (box6/w3Level-base-86adfbdfd.txt).
   Cause, proven: the shelves' new OCELOT socket (with it taken out the test passes 1/1, box6/purge-nosocket.txt). NOT the safe-spot
   purge: laid == filled (14 = 14, nothing taken out, repairs empty; box6/purge-trace.txt); the top-up simply places fewer once the
   shelves fill 3-3's f nodes, and it stands top-up ocelots on the brick's ENTRY bank (y = floor - 205: x 6002, 3761, 7563...). Next:
   read the top-up's floor rule (where 'topup' fills are chosen, pipeline.ts, grep "socket: 'topup'") for why it stops short, then fix
   in the brick (likely the 280-320 px 'in' bank taking top-ups it cannot hold: widen it or mark it no-top-up the way other bricks do);
   never by loosening the count. The bounded round (patch 0.25-0.6) stays: it keeps the ocelot over 200 px from the flag.
2. **3-2's real row onto t-kit-w3b (LEAD TO RULE)**: R1 (step 5) and w3Teach32 (step 3: 'every teach id on a socket in 3-2's pool on
   every roll') need ARC_32 / kitLib32 / stageTable '3-2' kit 'w3-32' (602179ef7 + 1021417f8, parked on t-kit-w3b-row32). The toys no
   longer read the row's kit (toyRowHarness.ts TOY_POOL over w3World), so landing the row cannot move them (lureRow.test's plant).
3. **3-2's lines (step 3, not started)**: lines-3-2.md (origin/t-story ee6e08ee): hang before T (w3-root-teach), still before C (prowl
   floor/pair) or X, glow before S (w3-root-den); W3_TIPS = {} (w3.ts:61); tip sockets only on their own beat's brick
   (pipeline.ts:3784-3786); w3Teach32 with the 800 px rule from tipReach (pipeline.ts:4330) and a plant.
4. Step 4 (n8 fern hide 16/16, the end quiet line at x ~27,000) not started; step 5 R1 not run (needs 2).

## Box 6 (KIT-W3b-f): what landed
- **Step 1, a284082a1**: w3Shelves + w3ShelvesDark from 33ccd1045 onto t-kit-w3b, in W3_FLOATS (in W3_LEVEL). Added: the ocelot socket
  on the cave floor, its round held to 0.25-0.6 of the floor (an unbounded round came within 200 px of the exit bank's flag:
  levelCheck.ts:1076). FOUND AND FIXED in the brick: it climbed 220 px net (exitDy declared 0), so any roll that reached it high swapped
  it out 'outside the corridor' (box6/probe/shelfRepairs.mts); the cave floor is now a walk-off drop (SHELF.drop 205) and the brick leaves
  SHELF_EXIT_DY (-65 px) over its entry, declared. The walk off the bank lands on shelf a (it starts under the lip); the floor is the miss.
  w3Level.test:87's invariant: the ground/climb loop untouched (W3_FLOATS left out of it), a NEW floating block (content 'floating', no
  teach job, ocelot sockets only on a non-'over' floor >= 240 px, a find socket, one walk drop, the exit within 100 px of the entry, every
  free ledge SHELF.first or more over the floor, no double).
  w3Shelves.test 2/2 (box6/w3Shelves-test.txt): rolled on 3-2's config with ARC_32's asks (dark asks left off, n8 asked 'Wf1&' so the
  ocelot socket is used), chunkSeconds 60 as kitLib32; seeds 1-4 both settings: three free shelves rising 70, exit > 190 over the floor,
  Normal's W ocelot on the brick's own socket. PLANTS: no shelves -> the f node refused 4/4; no ocelot socket -> none on it; the OLD rise
  (drop 53) -> test 1 RED (box6/plant-rise-old.txt).
- **Step 2, dde94fd05**: toyRowHarness.ts TOY_POOL (11 ids: W3_DOWN + 0060fbd26's W3_LEVEL) over w3World, no side effects at import;
  lureHarness kitOf/baitKitOf and w3Noise.test's kitOf read it. lureRow.test 2/2: the pool is TOY_POOL by id; PLANT a brick added to the
  live pool -> the toy roll identical on seeds 1-4, the live roll moved. R-165.628's plant (w3Lure) re-pointed: the frozen row has no
  root bricks, so the plant hands the toy kit W3_ROOTS where box 5's pool had them (its meaning kept, not loosened).
  ALONE on dde94fd05: **lureBots 6/0** (was 3/6), **w3Lure 7/0**, **w3Noise 12/0**, **lureRow 2/0**. ALONE on 0060fbd26: lureBots 6/0,
  w3Lure 6/0, w3Noise 12/0. The 240 s cap unchanged.
## Box 6: Polish check
No stills: no stage reached a screen (3-2's row is parked; level.md rule 29: no stills of a stage whose bots are red). The built geometry
was judged (rule 27): shelves free with nothing within 98 px under them, rises 70, exit 270 over the floor, the drop-in lands on shelf a,
the ocelot's round 230-560 px of a 930 px floor (clear of the landing and the flag). Rough spot named: top-up ocelots standing on the
brick's 280-320 px entry bank in 3-3's rolls (next step 1).
## Box 6: Learned
- A brick's declared exitDy is not what the pipeline uses: it lays the brick and reads the real exit (exitDyOf, pipeline.ts:2422). A
  climbing brick that declares 0 is swapped out on any high roll, and the R1 counts on one row hid it (n7 laid 16/16 there). Roll a new
  brick at a second place in a string (a late node) before calling it laid.
- A socket added to a brick changes where the top-up spends a stage's animals on every level stage in its feel, not just the stage asked
  for: run every count test of each W3_LEVEL_STAGES row (w3Level's 3-3 purge) after a socket change.
- A harness with side effects at import (readyDraft) breaks any test that readies drafts in another order: shared pieces go in a module
  that runs nothing at import (toyRowHarness.ts).
- Lessons applied: D36 (branch named before each commit), D40, D151/D168 (whole test files of every changed source, alone, on head and
  base), D153 (counts lines with every claim), D171 (toys/bots run first), level.md rules 6, 22, 23, 27, 29.

## EXACT NEXT STEP for 3-2 (box 5 KIT-W3b-e hand-over, 10:35 AM ET Mon 11-30 by `date`)
Heads: t-kit-w3b **08101f1de** (2d57c55a5 + t-eng-w3 0060fbd26 by hash + R-165.628), tsc 0, generalitycheck PASS. Parked side branch
t-kit-w3b-row32 **33ccd1045** = 602179ef7's row + b7798cd6b + the shelves brick (R-165.629's first piece). READY-32.md: NOT READY.
1. **LEAD TO RULE (R-165.628's remainder)**: lureBots 3/6 on 08101f1de; the 3 reds (RING Normal/Easy, BAIT Normal) are the toys rolling at
   x ~14,000 in 3-2's draft pool behind W3_ROOTS (child ends on the 240 s cap, lureBots.test.ts:68/:151; box5/childTrace.txt). Base
   0060fbd26 is 6/6. **RULED by the lead (after the hand-over was drafted): (a), the toys' OWN FROZEN row (rootHarness.ts ROOT_TOY '3-97'
   pattern, R-165.599), never (b); the 240 s cap stays.** Build it with its plant (adding a brick to W3_LEVEL must not move the toy's row),
   for lureHarness AND w3Noise.test.ts's call toy (:201, the same draft row); lureBots + w3Lure + w3Noise alone on the head and on 0060fbd26.
   Until it lands, NOTHING more goes into W3_LEVEL on t-kit-w3b: adding the shelves there made lureBots 2/6 and w3Noise 'no roll lays the
   call toy' x3. ORDER (the lead's): the f brick's sockets (step 2), then (a), then the lines (step 4).
2. **w3Shelves needs its ocelot socket** (the lead's R-165.629 note): w3Level.test.ts:87-96 holds every non-root W3_LEVEL brick to
   ground/climb + ocelot sockets only; the shelves (floating, no ocelot) fail it ('floating'). Add an ocelot socket on the floor under the
   shelves (allow ['ocelot'], floor >= 240 px) and EXTEND that test's rule to name the floating brick with its own invariants (free
   shelves, the exit out of the floor's reach: w3Shelves.test.ts), never by dropping the check. Then the find socket ('+') fill on a row
   that asks '+' (3-6's codes-trim line), its test + plant. A SECOND f shape is the next brick (Matt's variety rule: one f shape today).
3. 3-2's own items: n8 Wm1& 'no hide laid' 16/16 -> the fern hide (w3-props#fern, pokey_scale 0.9; the standing ruling holds), a hide-
   tagged W3 brick with test + plant; then the quiet line 16/16 (x ~27,000, 11-16 s) traced to file:line (box 4: the den laid twice 14/16,
   pipeline.ts:463 fast floor). R1 again after each (probe/r1n32.mts on the row branch).
4. Teach lines (step 3 of the packet; the lead's pointer): **origin/t-story ee6e08ee reference/story/lines-3-2.md** (the keeper's, 11-28):
   3-2.teach.hang (800+ px before T, the first root), 3-2.teach.still (before C, or X if X's ocelot is on his floor), 3-2.teach.glow
   (before S), plus note, wayside, mission, page, clue rows. W3_TIPS = {} today (w3.ts:61). w3Teach32: every id on a tip socket of a
   section IN 3-2's pool, rule 6's 800+ px, a plant. **RULED: T's first root on a walkable floor, no #soft.**
5. Art (R4): the shelves draw as 'branch' ledges; place the float-ok pieces (w3-next#shelfS-s37, rimS-s11; origin/t-art-next).

## Box 5: Polish check
No stills: nothing reached a screen this box (the brick is on a parked branch, its art is not placed: R4; level.md rule 29, no stills of a
stage whose bots are red). The built geometry was judged instead (rule 27; box5/probe/shelfLook.mts): the first build let the floor walk
skip the shelves (exit bank only 80 px up: a 'walk' step is clamped) and Easy's wider shelves reached over the one below (a head bump);
both fixed and held by w3Shelves.test (exit > 190 px over the floor; no piece under a shelf within 98 px), green on 8 rolls.
## Box 5: Learned
- A toy harness that picks 'the first X on any long floor' breaks the day the row gains bricks that lay X: pick by the toy's own anchor
  (R-165.628). Toys must not share a growing level pool: every brick added to W3_LEVEL moves them (seen twice this box).
- A 'walk' place with a big dy is clamped to a step; a raised exit is a 'jump' up off the last piece. Easy widens ledges: space floating
  pieces for Easy's width, and read them in tests by build (thin), not by Normal's width.
- Lessons applied: D36 (git status names the branch before each commit), D40 (the brick's art waits for its lay), D151/D168 (whole test
  files of every changed source run: w3*.test, lureBots), D153 (every claim carries its counts line), D171 (bots/toys run first), level.md
  rules 6, 22, 23, 27.

## Box 5: R-165.628 (the lead's ruling: mine, engine tier; ENGINE-FILE CHANGE: src/game/gen2/lureHarness.ts, lands with the line) (10:27 AM ET by `date`)
- lureHarness.ts `toyOcelot(st, stone, patch)`: the ocelot on the STONE's floor whose round holds stone and patch (the bait finder's shape);
  built() uses it (was :73's any-floor pick); the same wrong pick at lureBots.test.ts:59 (callRun's e0) now uses it too.
- Plant (w3Lure.test.ts 'R-165.628'): GREEN on the fix; with the old any-floor pick swapped back in, RED by name 0/1
  'the new pick: an ocelot whose round holds the stone and the patch' (box5/plant-628-oldpick.txt).
- Counts ALONE: this head w3Lure **7/7** (was 0/6; box5/w3Lure-fix.txt), lureBots **3/6** (was 2/6; box5/lureBots-fix.txt).
  Base 0060fbd26 ALONE: w3Lure 6/6, lureBots 6/6 (box5/*-base-0060fbd26.txt): the reds are NOT on the landed line; they come from box 3's
  W3_ROOTS joining W3_LEVEL (w3.ts:343) on this branch.
- Still red (3), TRACED (box5/childTrace.txt, probe/childTrace.mts): RING Normal (child: rang false), BAIT Normal (child: landed -1):
  the toys now roll at x ~14,000 (call 14037, bait 14843) after root bricks; the child ends on the 240 s cap (lureBots.test.ts:68 and
  :151, cap 240) at x 14021 / 14535, 6 hurts on the way (root-brick ocelots x 7512/7697, a pit x 11512). RING Easy: kid and expert pass
  the toy without ringing (rang false, cleared 120/138 s). Cause: the toys share 3-2's draft pool with W3_ROOTS, so the toy is laid
  deep. Fix (not done; the cap is a test bar and stays): the toy's own row (rootHarness.ts's ROOT_TOY '3-97' pattern, R-165.599) or the
  toy kit leaving W3_ROOTS out (kitOf, lureHarness.ts:43). LEAD TO RULE which.

## Box 5 (KIT-W3b-e) step 1 (10:22 AM ET Mon 11-30 by `date`)
Head = 2d57c55a5 + t-eng-w3 **0060fbd269270debbc506a39c517336cdb40d538** merged BY HASH (clean). tsc exit 0 (box5/tsc.txt); generalitycheck
PASS (68 engine files, 26 literals, 26 known). Inherited reds re-run ALONE on the merge: **w3Lure.test 0/6, lureBots.test 2/6** (box5/w3Lure-*.txt,
lureBots-*.txt): still red on the landed line. TRACED:
- CALL toy (w3Lure 6, lureBots RING x3): the toy IS laid: 6/20 seeds (1,4,8,10,12,20) lay w3-lure-toy with stone, patch and its ocelot, 0 errors
  (box5/lureTrace-seeds.txt). The miss is **lureHarness.ts:73**: `st.enemies.find(ocelot on ANY floor >= TOY_W)` returns the FIRST such ocelot,
  which on every one of the 6 seeds is a root brick's ocelot (box 3's W3_ROOTS in W3_LEVEL, w3.ts:343, lay ocelots on stone floors >= 1000 px,
  x 2183-6405), whose round misses the stone (x 13946-21837); the toy's own ocelot (stone.x + 400) covers stone and patch on all 6
  (box5/lureTrace-ocelot.txt). Fix (engine-lane file, not mine): pick the ocelot on the STONE's floor whose round holds stone and patch
  (the bait finder's shape, lureHarness.ts:126). A harness defect, not a game defect.
- BAIT Normal (lureBots.test.ts:173): the bait toy is found, but the child bot never lands on the bank within the 240 s cap
  (lureBots.test.ts:151, landed -1.00): UNTRACED past that (likely the child does not reach the toy, laid after the root bricks).

## EXACT NEXT STEP for 3-2 (box 4 KIT-W3b-d hand-over at the lead's STOP, 6:35 PM ET Sat 11-28 by `date`; 3-2's kit resumes in the morning)
Head **fdefdbd62** = box 3's 9cabdcce6 + t-eng-w3 **9c01b3ccdee09b9f72f49bb06982badb0133882c** merged BY HASH (the packet's step 1).
On it: tsc 0; generalitycheck PASS (68 engine files, 26 literals, 26 known). **INHERITED REDS ON THIS HEAD (not caused by box 4):**
- lureBots.test 2/6 (box4/lureBots-base-fdefdbd62.txt): RING TO CALL x3 "no roll of 3-2's draft (seeds 1-20) lays the call toy"
  (lureHarness.ts:78); BAIT AND CLIMB Normal: "child: landed -1.00 cleared -1.00" (lureBots.test bait Normal). The SAME test on
  t-eng-w3 9c01b3ccd alone: **6/6 pass** (box4/lureBots-t-eng-w3-9c01b3ccd.txt). So the merge with box 3's bricks breaks it: box 3
  put W3_ROOTS into the shared W3_LEVEL pool (w3.ts:343), the pool 3-2's draft rolls the lure toys from (lureHarness.ts:20 DRAFT
  '3-2', kitOf :43-44); likely the root bricks crowd out the toy section. Not traced, and not run on 9cabdcce6 alone: UNRUN.
- w3Lure.test 0/6 (box4/w3Lure-base-fdefdbd62.txt): all 6 "no roll of 3-2's draft lays the call toy" (same cause).
Steps left from the packet (in order; the lead's correction: there is NO row length field, stageTable.ts:17-31; the budget is computed,
stageTime.ts:94; dropped):
1. FIRST the inherited reds above (the lead routes: the lure toys need a toy id of their own, rootHarness.ts's pattern, ROOT_TOY '3-97',
   R-165.599, an engine-lane file; or box 3's roots leave the toy's pool). Nothing lands red.
2. The real row: 3-2's string with ruling 2's n2 'Tr1<'. **Already built, PARKED on origin/t-kit-w3b-row32 602179ef7** (built after the
   lead's STOP, which I read 10 min late: my miss, D57). Not reviewed by the lead; take it or rebuild. It holds: w3.ts ARC_32 / BRIEF_32
   (teaches ['root'], dealExact) / kitLib32 (chunkSeconds 60: sections by count, as 3-1's kitLib31; archetype 'stealth' = 3-2's config),
   listed.ts 'w3-32', DRAFT_TABLE '3-2' kit 'w3-32'; w3Row32.test.ts 4/4 green; plants red (box4/plant-arc-token.txt,
   plant-no-chunk.txt). Its ONE new red: the bait toy is no longer laid on 3-2's row (lureBots bait Normal and Easy,
   box4/toys-after-row.txt) for the same reason as step 1: the toys share 3-2's draft row, and a graph on that row lays only 3-2's string.
   So the row can only land once step 1 has moved the toys off it.
3. R1 on that row (box4/r1n-row.txt, probe/r1n32.mts on the side branch): **COUNTS 16 rolls: 0 clean, 0 flags only, 16 other, 0 threw;
   0/16 lay every asked beat.** FAMILIES (of 16): 16 pool short n8 'f' (no f section); 16 n9 'm' (cover) no hide laid; 16 the quiet
   line 11-16 s at x ~27,000; 14 n8 'f' laid ground; 2 + 2 V11 'r' (cap 4, neighbours); 2 n8 'f' laid rope. ALSO (box4/nodes-row.txt):
   14/16 rolls lay the signature den TWICE (n14 w3-root-den + w3-root-den): gen2.repairs "one more section (typical 168 s, fast 133 s)",
   because the fast model is under the 142.9 s fast floor (budget.seconds; pipeline.ts:463). The design asks one den. Re-measure after 4-5
   (D40: n8/n9 are stand-ins today).
4. P(f) beat 6, World 3's first floating level brick. Art from the inventory (src/game/art/inventory/w3.json): only
   w3-next#shelfS-s37 and w3-next#rimS/rimShort/rimLong-s11 MAY float (cut, not placed, origin/t-art-next); w3-props#ledge is a
   grotto rock, grounded (STAGE-RULES :593-597: rocks never float; a branch must be attached).
5. Ruling (1)'s fern hide: w3-props#fern 380x235, pokey_scale 0.9, scale_ok true. At 0.9 Pokey tall it ships about 130 px wide,
   inside W1_STILL's hide widths of 110-346 px (w1Cast.ts:196-201), but shorter than Pokey (89.1 px). The toy's still decides (STOP if not).
6. Roll again; the table.
## Box 4: Polish check: no stills (nothing built on this head). Pushback: reference/methods/two-hour-level.md is in none of the trees I
read (this one, t-kit-w3a, t-design-31-32, t-story); R1-R7 read from level.md 22-29 instead. Learned: read the queue BEFORE the first
step (D57); a draft row that toys play on cannot also be a real row (grep "'3-2'" in gen2 before giving a row its graph); merge results
are tested on the toys too, not only tsc (box 3's roots + t-eng-w3 broke 10 lure tests that each side passes alone). Lessons applied:
D36, D40, D57 (missed, then applied), D59 (no task left running), level.md 23/26.


## EXACT NEXT STEP for 3-2 (box 3 KIT-W3b-c hand-over, 3:13 PM ET Sat 11-28 by `date`; the K lane stops here until the lead restarts it)
Head **932cb8656** (t-kit-w3b = box 3's bricks 38a77b39a + t-eng-w3 ae212a7f by hash). 3-2's design string (3-2.md:43) on World 3's OWN kit,
8 seeds x both: clean 0/16, 111 refusal lines (rolls/3-2-box3-design.txt; script rolls/roll32.mts.txt, `TEACH=root npx tsx <it as .mts> "<code>"`: World 3's w3World pool, brief
teaches ['root'], dealExact). **No refusal names X, C or S** (the roots lay with their ocelots). Left, by beat, in order to clear:
1. P(f) n8 'Pf1<' (beat 6, stone ledges) x51: World 3 has no FLOATING level brick (27 'no f section in the pool', 24 'sections are
   ground/rope'). Content's next brick: hop ledges in the dark, feel W3_LEVEL_STAGES, a planted test. (V11 'r neighbours'/'r cap 4' x12
   are this node laid as rope; they go with it.)
2. W(m) n9 'Wm1&>' (beat 7) x24 'content m (cover): no hide laid'. **LEAD TO RULE:** the design asks a fern (cover) under the root's end;
   ENG-ROOT's spec says 'W: the root IS the hiding place (no cover brick)'. If the design holds, World 3 needs a hide-tagged fern brick
   (is a W3 hide prop in the kit? check stillLay.ts); if ENG-ROOT holds, the design's token changes to 'Wr1&>' (the designer's).
3. T(r) n2 '#soft' x24 ('no fall in its span' 18, 'laid hurt' 6 when a gap fell in). **LEAD TO RULE:** the design asks '#soft' (a soft
   dip); the keeper's 3-2.teach.hang says 'no #soft, first try cannot fail'; the teach root is laid on a walkable floor (keeper's). A soft
   jump gap tried in this box read 'hurt' (pipeline.ts:4377: a drop whose ends are not 'putback' reads hurt; softFalls:true did not change
   it): if '#soft' stays, that read is an ENGINE question (file:line above), not a brick.
4. Then: R3 (below), the full suite in shards, lockall --out/--check <file>, seedlist --check, all UNRUN this box.

## Box 3 (KIT-W3b-c): the ROOT BRICKS (R1; ENG-ROOT's spec, its REPORT lines 26-41)
- src/game/gen2/worlds/w3.ts `rootBrick` + W3_ROOTS (in W3_LEVEL): entry bank, a plain 50-56 px step down onto a stone floor walkable
  its whole length, the place `root` from 300 px in to 300 px from the end, up 190 Normal / 170 Easy (3-2.md:11), rings 90/60 (:16),
  a step up to the exit bank, darkEnds 'glow' when dark, flag on the exit bank. teach (1200, lit, no ocelot, teaches 'root'); dark
  (practise, 1200); prowl (test, 2200, one ocelot, patch 0.26..0.74 = the toy's proven numbers); lit (twist/combine, 3000, 2 ocelots,
  patches at 0.3 and 0.72 normalOnly); den (signature, 3800, 3 ocelots, 3 patches, the middle normalOnly).
- w3Root.test.ts (3 tests, ~8 s): each brick on its OWN toy row (rootHarness's toy kit, R-165.599); root 190/170 over the floor; THE
  WATCH RULE 8 rolls x both on prowl/lit/den, 0 breaks; **PLANTED RED: patch bounds off -> breaks on every brick**. No teach has an ocelot.
- w3Level.test (my lane's): test 14's prowl checks scoped to the prowl bricks (feel still checked on all of W3_LEVEL; roots held by
  w3Root.test); the unlit plant also drops the roots' patches (else dark.ts throws by name, correct). Promise unchanged.
- On 932cb8656: tsc 0; generalitycheck PASS (26 literals, 26 known); w3Root + w3Level + w3 + w3HazardAsks + rootRow 21/21.
## R3 (words): **lines-3-2.md exists on no branch** (t-story 71d7c56b2 holds lines-3-1.md only). The keeper's 3-2 lines are in
t-keeper-3x 958121290 reference/story/lines-3.md:95-102 (3-2.teach.hang/still/glow, 3-2.mission). NONE is in the data (grep src: 0).
Retired ids STILL in data: hint.3-2.dark dotLinesData.ts:191 + dotTips.ts:144; eng.glow.woke dotLinesData.ts:190 + dotTips.ts:40 (the
E1 lane's, per the packet; not touched). teach.still/glow are written to the TRIMMED code (C on ground); the design's C is a root.
## Design fidelity (3-2.md line by line vs this roll): :43 vs the old trimmed code (w3Level.test CODE_32_DARK: Pf/Xc/Wr/Cg) differ in
6 of 15 tokens; :37 W fern vs ENG-ROOT; :31/:43 T '#soft' vs keeper; :33 beat 3 'over dark water' (a 1-3 rope over a gap) is laid as a
root over floor (World 3's pit is soft, no water brick); :40 'patches flicker as the den stirs' not laid (fixed patches, :78 agrees).
## Polish check: no stills this box (rule 29: the bots are not green; 3-2 refuses 16/16). Art: the root draws World 1's vine (ART-W3).
## Pushback: the brief's lines-3-2.md does not exist (above). Unresolved: P(f), W(m), T(#soft); turnover note art-director.md NOT
rewritten this box (cut for the line); gates past the fast ones UNRUN. Learned: a level brick added to a shared list (W3_LEVEL) breaks
every test that models that list as one kind: grep the list's readers before adding (here w3Level 14, 17, 18). Lessons applied: D36,
D57 (queue at each step), D62/D75 (toy rows, not the draft), D70 (no engine file touched), R-165.599.


## (box 2) NEXT STEP, superseded (box 2 hand-over, 9:53 AM ET Fri 11-27 by `date`)
Candidate: **5035c191a** (t-kit-w3b; ENG-ASKS-b merged: its code 5196f738f, then its landing f79963053 on top, code-identical). Box 2 is
staying on as a TAIL running only this candidate's gates (frozen worktree, src/game/gen2/proven/ writable): 6 shards + the CI tool line,
and ONE `lockall --check` (full, 102 stages). Done before the hand-over: tsc 0, generalitycheck PASS (26 literals, 26 known). It sends the
lead each shard's totals, the tool line and the lock counts. Box 3:
1. `git fetch origin +refs/heads/t-kit-w3b:refs/remotes/origin/t-kit-w3b && git checkout -B t-kit-w3b origin/t-kit-w3b`; `npm ci
   --legacy-peer-deps` and `git fetch --unshallow origin` with run_in_background. ReadNotifications: take the tail's gate totals.
2. If the tail's gates are green and no listed stage moved: seedlist --check on every list w3.ts touches (`npx tsx tools/engine/registrycheck.ts
   --lists`, then the World 3 / shared ones; none was run in box 2), then LAND: `git fetch origin t-eng-w3`, `git merge --no-edit
   origin/t-eng-w3` into t-kit-w3b, then onto t-eng-w3 by merge (no force, never rebase), re-run tsc and the FULL lockall after the
   merge, push, `git ls-remote`, send the lead the hash, each shard's totals and the before/after counts below.
3. If a gate is red: fix on the branch, NEW candidate, the gates ONCE on it.
4. Next brick (NOT started, the lead to rule order): 3-3's `Pc1^<` asks a RISING climb and every World 3 climb leaves level ('shape ^
   (rising): its sections rise 0 px' x12 on 3-3). A rising climb out (no walk off the shelf: the exit bank at the shelf's height, exitDy
   -(180-54)) is the w3.ts prowlClimb way with a third flag; counted by a test on 3-3's code with its planted red.

## GATES and LANDING (box 2 tail, by `date`: gates done 10:57 AM ET, landed after 11:15 AM ET Fri 11-27)
Frozen candidate 5035c191a (worktree, src and tools read-only, src/game/gen2/proven/ writable, D115):
- tsc 0; generalitycheck PASS (68 engine files, 26 literals, 26 known).
- Suite, 6 shards (deploy.yml's split): 1: 656 tests 655 pass 0 fail 1 todo; 2: 650/650/0; 3: 766/766/0; 4: 722/722/0; 5: 630/629/0/1
  todo; 6: 728/727/0/1 todo. The CI tool line (gates.yml 'rolled'): 355 tests 354 pass 0 fail 1 todo. Every 'not ok' is a listed TODO
  (R-165.312's roost boa; 4-3's boulder; the chase child bot).
- Lock: **102/102 stages unchanged, 3264 builds** (`lockall.ts --layouts 16 --out` on the landing base f79963053, then `--check <that
  file>` on 5035c191a). MY MISS, owned: the first run was `lockall.ts --check` with NO file: it builds every stage, compares nothing,
  prints no counts and exits 0, an empty pass, counted as not run. Countermeasure accepted by the lead: R-165.536 (lockall exits 1 on a
  bare --check, with a planted test; every brief spells out `--check <lock file>`; a lock result without its counts line is not run).
  Box 1's and box 2's earlier next steps printed the bare command; this record replaces them.
- seedlist --check, all 14 proven lists (no World 3 stage has one; w3.ts is imported by stageTable.ts, which every listed stage reads):
  1-1 PASS 161 seeds, 1-5 PASS 150, 1-2 1-3 1-4 1-6 1-7 1-8 1-9 2-1 2-2 2-3 2-4 2-5 PASS 100 each, every seed clean on both settings.
Landing: t-eng-w3 had moved to 9818cc87d (ENG-CATCH, tower.ts); merged into t-kit-w3b = 75d4f3af8 (clean). After the merge: tsc 0;
w3.test + w3Level.test + tower.test + w3HazardAsks.test 65/65; lock **102/102 unchanged, 3264 builds** (recorded on 9818cc87d, checked
on 75d4f3af8). Then onto origin/t-eng-w3 by merge (fast-forward), no force.

## Box 2 (R-165.505): the climb out, in the light and the dark
### The bricks (src/game/gen2/worlds/w3.ts; all `feel` = W3_LEVEL_STAGES, jobs PROWL_JOBS (never a teach), ocelot sockets only)
- `w3-prowl-climb` / `-dark` (content 'climb', needs climb): an entry bank 280-320, a plain 54 px step (0.61 Pokey) down onto the ocelot's
  stone floor 540-620 (ONE ocelot socket, t 0.3-0.45), a 180 px vine at its end (2.0 Pokeys: past a plain jump's rise, so the vine is the
  way), a branch shelf 220-260 over the vine's top, a walk off the shelf down 126 px onto the exit bank (back at the entry's height; a walk,
  never a jump, R-165.524). Petals on the shelf and the exit bank, the flag socket on the exit bank (t 0.7: never within SAFE_APPROACH of
  the ocelot's patch).
- `w3-prowl-climb-high` / `-high-dark`: the same, a plain step UP off the shelf onto a higher branch 200-240, the walk off from there. A
  climb node takes two sections; with one shape, X(c)'s second was a World 1 stand-in that asks the double (box 1's 'X double' x12).
- `w3-prowl-floor-dark`, `w3-prowl-pair-dark`: box 1's ocelot ground with the dark stretch over it (darkEnds entry -> exit, a glowworm), for
  3-2's '#dark' C beat ('Cg1&>:#dark:&ocelot*2' refused 'no dark zone in its span' x12 on the #dark form).
- `-dark` = `darkEnds(entry, exit, 'glow')`: the node that asks #dark draws it (pipeline 2493, a section that lays the node's hazard).
- Art: World 3's painted stone bank (w3#bank/#fill/#bankEnd) and branch (w3#branch), the rows W3_ART names and w3.test holds; the vine is
  drawn as the kit's climb trunk, **w3#trunk, whose inventory row says 'needs fix: grey square in its top-right corner; flat cut edges'**:
  every World 3 climb draws it (3-1's too). NAMED, not fixed here (an art job). No stills shot in box 2: the gates took the box.

### The count (w3Level.test.ts, 5 tests, about 15 s, seeds 1-3 x both)
- 3-2's P(c) ('Pc1&<:&ocelot*1'), the node picked by its PLACE in the code (a node's token is its laid code: the Pf node laid as climb read
  'Pc', box 2's first try counted the wrong node): no refusal names it, its sections are World 3 climbs, Normal's ocelot on the brick's own
  foot socket (1). PLANTED RED: sockets stripped -> 0 on every roll.
- 3-2's X(c) on ENG-ASKS-b's form ('Xc1&<:#dark:&ocelot*1'): no refusal names it, at least one dark climb, Normal's ocelot on its socket.
  PLANTED REDS: sockets stripped -> 0; dark ends stripped -> refused '#dark' by name.
- 3-2's dark C ('Cg1&>:#dark:&ocelot*2'): no refusal, a dark ocelot ground laid, 2 on Normal's sockets. PLANTED RED: dark ends stripped.
- Easy: its 60% cut (pipeline.ts 'Easy's enemy budget') can take a later ocelot off its socket; the node's ask then stands it back on the
  node's main ground as a top-up (the ask's 'at least one on Easy'). Kept as noted; the lead: R-165.527 (ENG-LURE) settles it.
- w3.test (ruling a): the cast check is `castLeaks()`. PLANTED REDS: an ocelot socket put on a tower brick -> 'w3-ledge has an animal
  socket'; a level brick with 3-1 in its feel -> '<id> is in 3-1's pool'. w3.test 10/10, w3HazardAsks.test green.

### Before / after (4 seeds x both, the audit's wide pool; rolls/*-box2-r.txt on box 1's code form, *-box2-d.txt on ENG-ASKS-b's #dark form)
| Stage | Box 1 (7be2c37e8) | Box 2 (5035c191a) |
|---|---|---|
| 3-2, codes-trim-rolled | 66 refusal lines, clean 0/8 | **20**, clean 0/8 |
| 3-3, codes-trim-rolled | 138, clean 0/8 | **105**, clean 0/8 |
| 3-2, #dark form (codes-trim.txt) | (not rolled) / 170 on box 2's first climb (7aa521c08) | 149, clean 0/8 |
| 3-3, #spore form | (not rolled) | 207 (ENG-SPORE's puff and ENG-LURE's lure lines) |

3-2 cleared by name: P(c) 'ocelot*1: laid 0' x11 and 'no creature laid' x11; X 'move 1: a section asks for the double' x12; World 1's tip
keys x12 (no World 1-2 climb stand-in left at P/X). On the #dark form: **X(c)'s 'no dark zone in its span' cleared**, C's x12 cleared.
Left on 3-2 (box 1's form): the quiet line x8 (finding 4), S 'content f (floating): sections are ground / climb' x12: S asks floating and
World 3 has no floating brick with an ocelot (on the #dark form S asks r: the root rope). **Wr / Sr stay ENG-ROOT's**: 'pool short ... no
rope section left' x45 and 'content r: sections are ground / climb' by name; their '#dark' lines no longer print only because a dark
ground or climb now stands in that node, so the rope's content refusal is the one that names them.
3-3 by line (box 1 -> box 2): Pc 'no creature' 11 -> 0, Pc 'ocelot*1 laid' 11 -> 0, Pc 'rise -1/-5 px' 6 -> 0, World 1's tip keys 12 ->
0 and 12 -> 9, Cg ocelot*2 8 -> 4; NEW: **Pc 'shape ^ (rising): its sections rise 0 px' 3 -> 12** (3-3's Pc1^< asks a rising climb; World
3's climbs leave level: next step 4); Sc 'content l: no lure' 0 -> 9 (S laid climbs where it asks the lure: ENG-LURE's). The over-laid
purge counts are R-165.527.

## Box 1: the ocelot's ground (R-165.505; AUDIT-W3 "ocelot sockets laid 0")
- `w3-prowl-floor` (1 ocelot socket): a stone bank 300-340, a 50-56 px step down onto the ocelot's floor 540-620, a step up onto the exit
  bank 280-320 (petals in, a petal and the flag socket on the exit bank).
- `w3-prowl-pair` (2 ocelot sockets, for '&ocelot*2' beats): in bank, a low floor and a high floor (540-620 each, a 50-56 px step between:
  the stand-still spot), an exit bank.
- Both: content 'ground', jobs practise/test/combine/twist/signature (never teach: the first ocelot is the build's, rule 7), `feel` =
  W3_LEVEL_STAGES (3-2, 3-3, 3-6..3-9), so no tower's roll (3-1's draft, 3-4, 3-5) and no listed stage moves. Ocelot sockets allow only
  'ocelot' (maxThreat 3: the jaguar never), Easy 'soften'.
- Art: World 3's painted stone bank only (w3#bank / w3#fill / w3#bankEnd, the kit painter's 'bank' shape, the same rows W3_ART.bank names
  and w3.test.ts holds in scale). Scale to Pokey (89.1 px): floors 6.1-7.0 Pokeys long, steps 0.56-0.63 of his height (a plain step).
- A fix found on the roll: a checkpoint the pipeline dropped on the pair's high floor (3-2 seed 1 Normal, x 32026) took the second
  ocelot's patch (levelCheck SAFE_APPROACH 200, pipeline.ts patchFor). Each brick now carries a flag socket on its exit bank (t 0.7) and
  its ocelots sit at t 0.3-0.5 of their floors. After it: the C beat lays 2 ocelots on its own sockets on every roll.

### Before / after (4 seeds x Normal and Easy, the audit's wide pool, codes-trim-rolled; rolls/*.txt)
| Stage | Before (13135bf6b) | After (7be2c37e8) |
|---|---|---|
| 3-2 | 152 refusal lines, clean 0/8 | 66 lines, clean 0/8 |
| 3-3 | 248 lines, clean 0/8 | 138 lines, clean 0/8 |

3-2, cleared by name: 'pool short at slot N (n11 combine: no ground section left)' x45; C 'move 1 (plain jumps): a section there asks
for the double' x12; C "content 'g' (ground): N of N sections are floating / climb" x12; S 'threat ocelot*3: laid 1/2' x8; S "content
'f': sections are bounce" x6. **3-2's Cg1&>:&ocelot*2 is laid from the prowl bricks with both ocelots on every roll** (w3Level.test.ts).
NEW by name x12: S "content 'f' (floating): 2 of 2 sections are ground": S's ocelots now come from these ground bricks because no
floating/rope section carries an ocelot socket (S r is ENG-ROOT's root rope; brick 2's scope). Left: P(c) 'ocelot*1: laid 0' x11 +
'no creature laid' x11 (a climb with an ocelot socket: brick 2), the X double x12, World 1's tip keys x12, the quiet line x8 (all the
World 1-2 stand-ins' own, finding 4).

3-3, cleared by name: 'pool short (no ground section left)' x30; W/C 'move 1 asks for the double' x24; C "content 'g'" x12; V14/V11
'node code' rewrites x33; 'no creature laid' at W(g) x8, S x2, P(g) x2. NOT cleared: every ground node's ocelot count is OVER-laid ('ocelot*1: laid
3-5'): 3-3 is a PURGE (targetCount 16) and pipeline.ts topUpFoes stands goal+2 = 18 animals on the widest main pieces, now these
floors (probe, 3-3 seed 1 Normal: 18 enemies = 15 'topup' + 3 on the bricks' sockets). The lead ruled it an ENGINE fix, **R-165.527**
(ENG-LURE's lane): the top-up never stands an animal in a node whose code names its threat count. Not touched here. 3-3's lure 'l'
refusals x36 are ENG-LURE's.

On World 3's own pool alone (rolls/*-after-w3.txt) 3-2 and 3-3 still cannot be laid: no World 3 level climb, rope or floating brick
('pool short ... no climb section left' x75 on 3-2). Before the bricks the w3-only roll of 3-2 threw 'no section fits node n3' on all 8.

### The count (w3Level.test.ts, 2 tests, 3.7 s)
- the bricks are in the level stages' pools only, ground, never a teach, ocelot sockets only, each on a floor 240 px or more, steps 60 px
  or less;
- 3-2's C beat, seeds 1-2 x both: no refusal names it, its sections are World 3 level bricks only, 2 ocelots on the bricks' OWN sockets
  on Normal (1-2 on Easy). PLANTED RED 1: the bricks with their ocelot sockets taken out: the count on them drops to 0 on every roll.
  PLANTED RED 2: no level bricks: the C beat refuses by name on at least one roll (World 1-2's stand-ins).

## Gates (not run this box: the next box runs them ONCE on the frozen candidate, step 5)
- On the head after w3.test's change (below): tsc clean; generalitycheck PASS (26 literals, 26 known); w3.test + w3Noise.test +
  w3Level.test 19/19. NOT RUN: the CI tool line, the 6 suite shards, lockall, seedlist. (w3.test's cast-rows check 'no brick has an
  animal socket' tripped on the level bricks, which carry them by design: it now holds every NON-level brick to it (the way down
  casts none, as before) and adds that no level brick is in 3-1's pool. Its promise is kept, not loosened; the critic may rule.)

## How to read a roll
`sed -E 's/^([0-9]+)x (normal|easy) /\1 /; s/node n[0-9]+ "([A-Z])([a-z]?)[^"]*"/node \1\2/; s/at x [0-9]+/at x/; s/[0-9.]+ s with/N s
with/; s/slot [0-9]+/slot N/; s/laid [0-9]+/laid K/' <file> | awk '{n=$1; $1=""; a[$0]+=n} END{for(k in a) print a[k], k}' | sort -rn`.
A node's label is the code AS LAID (its laid letters), not the asked code: an S node asked 'f' and laid ground prints "Sg".

## Learned
- A creature socket is not "laid" until a flag cannot land on its floor: the pipeline's checkpoints are placed after the sockets and a
  safe spot within 200 px removes the animal (patchFor). A brick with an animal socket carries its own flag socket off the animal's floor.
- A purge's top-up fills the widest pieces, so a wide animal floor in a purge stage draws top-ups: count the animals ON the brick's own
  sockets, not the node's total, when proving a brick.
- The audit's wide pool hides the gap for a planted red (World 1-2's stand-ins sometimes lay the beat): the red that counts is the
  brick's sockets removed (count drops to 0), not the brick removed.

## Proposed rule change (level.md)
- Rule 23 (or a new short rule): "A brick with an animal socket is proven by the count ON its own sockets (FilledSocket.socket), with a
  planted red that strips the sockets; a flag socket keeps the checkpoint off the animal's floor." Evidence: 3-2 seed 1 Normal lost its
  second ocelot to a checkpoint until the flag socket went in; the brick-removed red passed on 3-2 seed 2 Normal.

## Learned (box 2)
- A node's token in `gen2.nodes` and in every refusal is its LAID code, and node ids are 1-based (n1 = A): a test that finds a node by its
  asked letters ('Pc') can count the wrong node (box 2's first P(c) count read the Pf node laid as climb). Pick the node by its place in the
  code and match refusals on the id the roll returns.
- A climb node takes two sections: one World 3 shape hands the second to a World 1-2 stand-in, with its double and its tips. Two shapes per
  content (lit and dark) cleared 3-2's X double and the tip keys at once (Matt's variety rule: more pieces, not rerolls).
- An animal socket on Easy is not 'laid' by the brick alone: Easy's 60% cut can move it to the node's ask top-up. Count Normal on the socket,
  Easy by the ask.
- Lessons applied: D115 (frozen worktree, proven writable), D128 (stamps from `date`), D134 (next step
  pushed and ls-remote-confirmed before the hand-over), D138 (the hand-over ends new work; box 2 stays a gates-only tail), D140
  (ReadNotifications at each step), D141 (the CI tool line on the candidate), CI #89 (the 20-minute recommendation: merging 5196f738f).
- MISSED D119 once: the hand-over commit 5cec5d304 ran in the same command as a heredoc that appended this section (the commit is intact;
  no other commit used one).
- Proposed rule (for the lead's retro, with box 1's): **every content letter a level's code uses gets at least two World 3 shapes, each lit
  and dark where the code asks #dark**, checked by a test that rolls the trimmed code and asserts no section at that node is another
  world's stand-in.
