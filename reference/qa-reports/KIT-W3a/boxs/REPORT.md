# KIT-W3a box s: two of 3-1's four SIGNATURE falling 'g' bricks (beat 12 'Sg1_<:#dark'), each its own file. Branch t-kit-w3a-puff

## EXACT NEXT STEP (box s, KIT-W3a-s; written STAMP by `TZ=America/New_York date`, at the line)
Head: t-kit-w3a-puff = HEADLINE (pushed; ls-remote = HEAD). Base 0e75a22df (box q). MERGED 9c01b3ccdee09b9f72f49bb06982badb0133882c
(t-eng-w3, R-165.603 + the dark words) BY HASH as 7a0f30345: tsc 0, generalitycheck PASS (26 literals, 26 known). No run left (D59).
BUILT (commit e3dadc794 + the toy fix after it):
 - src/game/gen2/worlds/w3Sig31Curtain.ts `w3SigCurtainDrop31` 'w3-31-sig-curtain-drop': a moss_stone lip (200-220) and ONE long walk-off
   drop (asked dy 270-290, gapPx 8-14) onto a wide shelf (240-260). Declared widest 542 (bar 1026). darkEnds a..b 'glow'. Petal b t 0.8.
 - src/game/gen2/worlds/w3Sig31Pool.ts `w3SigPoolDrop31` 'w3-31-sig-pool-drop': a lip (190-210), a middle drop (asked 200-220) onto a
   ledge (200-220), the last drop (asked 240-260) onto the wide grotto floor (320-340). Declared widest 894. darkEnds a..c 'glow'. Petal c t 0.75.
 - Both content 'ground', jobs ['signature'], cap 1, feel ['3-1'] own, mirrorable false; art style moss_stone (World 1's ground chunk in
   its World 3 tint, inventory w3.json 'landing/platforms solid moss_stone', in game, 0.48 Pokey tall of 89.1 px), as boxes o/p's bricks.
 - REGISTERED: w3.ts, 2 imports (:35-36) + the one pool line in kitLib31 (`...W3_31_SIG_CURTAIN, ...W3_31_SIG_POOL`). No other file.
TOY: src/game/gen2/worlds/w3Sig31.test.ts (boxs/w3Sig31-test.txt). 4 tests, 2 pass / 2 fail:
 PASS 3: declared widest 542 / 894 <= 1026, pieces 190+. PASS 4 (PLANT): both dropped -> neither laid, the S node reads "asks 'g' (ground): no g
 section in the pool" (Normal, Easy). With them (8 toy rolls, seeds 1-4 x both, an earlier probe): the S node holds BOTH, 8/8.
 FAIL 2 (THE REAL DEFECT, R-165.612, ENGINE; not coded around, rule 26): BUILT drops past TOWER.see 300 (tower.ts:45): Normal 1 curtain
 976-1186 y3257 -> 724-966 y3635 = 378 (asked 270-290); pool 24-220 y3982 -> 231-443 y4263 -> 452-783 y4583 = 281, 320 (asked 200-220,
 240-260); Easy 1 curtain 378. Tempo factor x1.28-1.40 on these rolls (pipeline.ts:1430 `if (T && !pc.block) dy *= T.rise`), patience '<'
 too. So every curtain roll and the pool's last drop build past sight; asking lower to dodge it would be the workaround rule 26 forbids.
 FAIL 1 (MINE, the toy's measure, w3Sig31.test.ts piecesOf ~:58): a platform carries no section uid (keys id|x|y|width|height|type|style);
 my lookup (moss_stone in the section's x span, consecutive ids stepping down) finds 3 runs for the pool brick on Easy 1 (11 stone pieces in
 38-893): other stone shares the span. The brick is laid there (the probe); the MEASURE is not exact yet. Test 2 stops on the same lookup
 at Easy 1. Fix: read the section's pieces from a built record (none exists in gen2.sections, types.ts:967) or bound the span in y by the
 node's entry/exit; NOT loosened.
R1 ON THE REAL ROW (probe/r1n.mts, 16 rolls, Normal+Easy seeds 1-8):
 - COMMITTED HEAD (boxs/r1n-committed.txt): 0 clean, 0 refused, 16 THREW: inherited, pipeline.ts:3006 "section w3-31-thorn-gaps lays a
   hurt place and the world's manifest has no hurtFloor row" (box o's hurt gaps; box p's b85cd8165 makes them plain, not on this branch).
 - SCRATCH (boxs/r1n-plain-SCRATCH.txt: this head + box p's two plain-gap edits only, uncommitted, in a scratch worktree): R1LINE
NEXT, in order: NEXTLIST
POLISH CHECK: NO stills (rule 29): no roll of the real row builds clean (committed head throws 16/16; the scratch head refuses on families
 that are not these bricks', and the S node is pool short until KIT-W3a-r's two bricks join). Nothing judged on a screen, nothing passed
 by label. Every number here is read from the BUILT toy (rule 27): the BUILT lines in boxs/w3Sig31-test.txt.
LEARNED: LEARNEDTEXT
GATES (scoped, law 5): tsc 0; generalitycheck PASS (26/26); w3Sig31.test TESTCOUNT. Full suite, knowncheck, roadmapcheck not run (box).
LESSONS APPLIED: D15 (plant both ways), D19, D40 (no hurt gaps patched here; box p's), D59 (no run left), D153/D171 (counts lines),
 level.md 22 (no engine line), 23 (real row), 26 (tempo dy named, not coded around), 27 (built numbers), 29 (no stills on a red roll).
