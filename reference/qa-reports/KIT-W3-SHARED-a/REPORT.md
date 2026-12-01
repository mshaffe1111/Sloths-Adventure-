# KIT-W3-SHARED-a: World 3's shared level pieces on one branch (t-kit-w3-shared from t-eng-w3 0060fbd26). Box 1 hand-over, written 11:23 AM ET Mon 11-30 (by `TZ=America/New_York date`)

## EXACT NEXT STEP
NOT FROZEN, NOT READY TO LAND. Head **t-kit-w3-shared b4209c59a** (code; this REPORT commit on top; pushed, ls-remote equal). Nothing new started after it. Next box:
1. **ONE OPEN RED, OURS: w3Level.test.ts:142** '3-2's C beat ... both ocelots on its own sockets' -> 'seed 3 easy: 0 on Easy' (w3Level-fix.txt;
   base 0060fbd26 7/0 and bricks 56db1285c 7/0: w3Level-base-0060fbd26.txt, w3Level-bricks-56db1285c.txt). Proven: the shelves' ocelot
   socket (taken out, :142 passes: probe-nosocket.txt). What the trace shows (probe/c32-head-s3e.txt vs c32-head-s3n.txt, CODE_32 seed 3):
   Normal and Easy lay the SAME templates; on Normal the W node's shelves take the asked ocelot on the brick's socket (ocelot@20055) and
   C's two prowl floors take theirs on their sockets (ocelot@27061, ocelot1@28430); on Easy the shelves' socket stays EMPTY (W's ocelot
   comes from the ask's top-up, topup@20524) and C's two ocelots are BOTH top-ups (topup@27615, topup@29502), so onSockets 0. Next: read
   fillSockets' Easy path (pipeline.ts:3825-3845: normalFoes keyed `${sec.uid}/${s.id}`, then patchFor with the socket's patch bound
   [0.25, 0.6]) for why Easy drops the shelves' socket and why that empties C's sockets after it. RULED OUT this box: the patch bound
   (socket without it, chance 0: still 'seed 3 easy: 0 on Easy', probe-142-nopatch.txt). Next suspects: Easy's drop (dropOnEasy /
   easyFirst, pipeline.ts:3835) and the ask's count on Easy (threatLeft) once W's ask is filled by its top-up instead of the socket. Fix IN THE BRICK (law 22: never the test); if the cause is the Easy path for any patch-bound
   socket, that is ENGINE-WORTHY (tag it, file:line, to the lead).
2. Then step 4 (stills of the 12 bricks + the shelves, lit/dark, upright/sideways, at Pokey's scale, to '@parent') and step 5: EVERY GATE
   ONCE on the exact head (suite 3 shards, the CI tool line, lockall --out base.json on 0060fbd26 / --check on the head with its counts
   line, the 16 ciTests.known files on BOTH trees, drawcheck) -> FREEZE -> '@parent' -> land only on 'your turn'.
3. The lead's 11:13 message (data, not ids) is DONE this box (below); its planted RED side (the old id-over-live toyBase) was not run:
   run lureRow.test's third test once against 39168e0ed's toyRowHarness.ts and record the red by name. Collapse with KIT-W3a-ad's
   darkHarness on landing: src/game/gen2/darkToyPool.json here is a byte copy of t-kit-w3a 55eacd2cc's.

## What this box did (every count ALONE, one file per process; files in this folder)
- **Step 1**: t-kit-w3-shared from 0060fbd26 by hash; merged 56db1285c by hash (no conflict); ported the three KIT-W3b-f commits, CODE ONLY
  (their reports stay on t-kit-w3b): 08101f1de -> 76dde9c5b, a284082a1 -> 442e5a0d4 (w3.ts conflict resolved
  as W3_LEVEL = prowl x4, ...W3_CLIMBS, ...w3LevelBricks(W3_LEVEL_STAGES), ...W3_FLOATS; w3Level.test's two extensions SIDE BY SIDE: the
  feel check over all of W3_LEVEL, the BRICK_KIND content check over W3_LEVEL less W3_FLOATS, the floating block untouched), dde94fd05 -> 39168e0ed
  -> 39168e0ed (TOY_POOL; lureRow.test reads W3_FLOATS + W3_BRICK_KIND's ids, no W3_ROOTS; R-165.628's plant hands the toy kit a TEST-ONLY section, the
  prowl floor stretched to a root brick's 2200 px, two copies, before the toy: the ruling, meaning kept and the plant BITES: w3Lure 7/0).
  tsc 0; generalitycheck PASS (68 engine files, 26 literals, 26 known). Pushed 39168e0ed.
- **Step 3 (toys)** on 39168e0ed: lureBots 6/0, w3Lure 7/0, w3Noise 12/0, lureRow 2/0 (*-head.txt). On 0060fbd26: lureBots 6/0, w3Lure
  6/0, w3Noise 12/0 (*-base-0060fbd26.txt). The toys did not move.
- **Step 2, the 3-3 purge red (w3Level.test.ts:267, 'the purge's exact count')**: on 39168e0ed it was seed 3 Normal 13 of 18
  (w3Level-head.txt; KIT-W3b-f saw 14 and 15 on its tree). ROOT CAUSE (probe/purge33.mts, head-s3n.txt vs nosocket-s3n.txt): the shelves'
  socket was NEVER filled on 3-3's undialled 'f' nodes, but sectionSeconds (pipeline.ts:2155) counts every enemy socket at its chance (1)
  as a fight's seconds, so each 'f' node was 'full' with the shelves alone and laid ONE section, not two: the stage came 1,700 px shorter
  (exit 24120 vs 25848) and the purge's top-up found room for 13. The KIT-W3b-f guess (the entry bank taking top-ups) is not the cause:
  the top-up stands on the 'in' bank with and without the socket (topup@2926 in both). FIX IN THE BRICK (00ed7ea06): the socket's
  `chance: 0`: it stands an ocelot ONLY where a node asks (3-2's 'Wf1&>:&ocelot*1': an ask fills a socket whatever its chance,
  pipeline.ts:3824/3835), never from the threat budget, and costs no seconds on an undialled node. After: w3Level 6/1 (:267 GREEN, all 3
  seeds x both settings; w3Level-fix.txt), probe seed 3 Normal 18 of 18 (probe/fix-s3n.txt). RED before / GREEN after on record
  (w3Level-head.txt / w3Level-fix.txt).
- **w3Shelves.test (ported)** was RED on 39168e0ed (1/1: 16 'no r section in the pool' refusals: its 3-2 string asked root 'r' nodes, which
  t-eng-w3 does not have; w3Shelves-prefix-39168e0ed.txt). Ported to the line's 3-2 string (w3Level CODE_32's nodes, S as a climb since
  the shelves' cap is 2; teaches []), both f asks kept: **2/0 with its plants** (no shelves -> f refused; no socket -> none on it)
  (w3Shelves-fix2.txt). The W ask still stands its ocelot on the brick's socket on Normal with chance 0.

- **The lead's message (sent 11:13 AM ET, read 11:24: I missed it at my second and third pushes; my miss)**: the toys' frozen row is now
  DATA: toyRowHarness.ts reads src/game/gen2/darkToyPool.json (byte copy of t-kit-w3a 55eacd2cc's, same name and shape, the 11 sections of
  0060fbd26's W3_DOWN + W3_LEVEL; all 11 equal to this branch's live sections, so no roll moved); TOY_POOL = its ids. New plant in
  lureRow.test: w3-ledge's sockets emptied in the LIVE pool -> the toy's w3-ledge keeps its sockets and the toy's roll is identical on
  seeds 1-4. ALONE on this final tree: **lureBots 6/0, w3Lure 7/0, w3Noise 12/0, lureRow 3/0** (*-frozen.txt); tsc 0; generalitycheck PASS.

## Polish check
No stills this box (step 4 not reached): NOT DONE. The bricks and shelves have never been shot. Rough spot named, seen in the probes:
the purge top-up stands an ocelot on the shelves' 280-320 px ENTRY bank (topup@2926 on the bank at x 2771-3071; probe/head-s3n.txt), with or without
the socket; the stills must judge whether a prowl on that short bank reads fair at the landing.

## ENGINE-WORTHY (for the lead)
- sectionSeconds (pipeline.ts:2154-2156) counts every enemy socket's fight on a purge/gauntlet whose reserve (pipeline.ts:2389-2390) already
  holds 0.75 of the lay count's fights back for the top-up: on an undialled node a chance-1 socket the fill pass never fills shortens the
  stage. The brick fix sidesteps it for the shelves; any World 3 brick with a chance-1 socket on an undialled purge node can hit it.

## Learned
- A socket is not free: its chance is time in the node's seconds. A brick whose animal is only for an ASKED node should say so (chance 0)
  so an undialled node is not 'full' of a fight that never stands.
- A ported test rolls its OWN string: check every node letter it asks exists on the new base (W3_ROOTS lived only on t-kit-w3b).
- Proposed level.md rule: a level brick's optional animal socket is chance 0 unless the brick IS the animal's beat; check: a test that an
  undialled purge node's laid sections are the same with and without the brick's sockets.

## Lessons applied
D148, D151/D153 (every claim with its counts line and file), D163/D167 (base runs the same hour), D168 (whole test files of every changed
source), law 22 (fixed in the brick; the counts and the invariants untouched; the plant re-pointed with its meaning kept), D40.
