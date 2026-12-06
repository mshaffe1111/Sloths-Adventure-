# KIT-W3a box s: two of 3-1's four SIGNATURE falling 'g' bricks (beat 12 'Sg1_<:#dark'), each its own file. Branch t-kit-w3a-puff

## EXACT NEXT STEP (box s, KIT-W3a-s; written 6:18 PM Sat 11-28 ET by `TZ=America/New_York date`, at the line)
Head: t-kit-w3a-puff = the commit after 80aa6611e (this REPORT; pushed, ls-remote = HEAD). Base 0e75a22df (box q). MERGED 9c01b3ccdee09b9f72f49bb06982badb0133882c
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
 - SCRATCH (boxs/r1n-plain-SCRATCH.txt: this head + box p's two plain-gap edits only, uncommitted, in a scratch worktree, as box q's boxq/r1n-puff-final-plain-SCRATCH.txt):
   0 clean, 0 flags-only, 16 refused on other, 0 threw; 0/16 lay every beat. Refusals naming w3-31-sig-curtain-drop or -pool-drop: 0.
   Families vs box q's same tree: signature pool short g 16/16 (16), now "3 in the pool, 3 laid already" at the S node (these two + one),
   171 slot-lines over 16 rolls (165): the S node holds at least 7 slots a roll, not 4 (3 laid + slots 14-17 short on 16/16; the
   per-roll print shows 5 errors only; Normal 1 lists 13 other errors, Easy 1 26, so the exact count a roll is not read here). combine pool short 16/16 ("no section for the job left": box p's w3-31-shaft-drops is not on this branch). '#soft laid hurt'
   16/16 (R-165.609, engine). FLAGS 12/16 (16). GONE: V 'g' deal 14 -> 0, V11 'b' neighbours 6 -> 0. Content 'g' at S laid as non-g
   2/16 per mix (3 lines each): the S slots past the three g bricks.
NEXT, in order: 1. the lead: send this head to KIT-W3a-r's successor, who merges t-kit-w3a-puff into t-kit-w3a BY HASH (box q's brick + these
 two; w3.ts conflicts only on kitLib31's pool line and the imports: keep every brick). 2. on the merged head (box p's plain gaps in), R1
 16 rolls: S should hold 4 different 'g' bricks (r's thorn-shelf + puff-lit, these two) with 0 signature pool-short. 3. fix the toy's
 lookup (FAIL 1 above) and rerun w3Sig31.test: 4/0 only once R-165.612's dyPx lands; then re-ask these drops as dyPx bands (curtain the
 longest in sight, pool 200-220 / 240-260) in the commit that merges R-165.612's hash. 4. stills of each brick at phone size, upright and
 sideways, once a roll builds clean (rule 29), dark and woken, and the drop's landing in view from the rim (3-1.md :35).
POLISH CHECK: NO stills (rule 29): no roll of the real row builds clean (committed head throws 16/16; the scratch head refuses on families
 that are not these bricks', and the S node is pool short until KIT-W3a-r's two bricks join). Nothing judged on a screen, nothing passed
 by label. Every number here is read from the BUILT toy (rule 27): the BUILT lines in boxs/w3Sig31-test.txt.
LEARNED: (1) a built platform carries no section uid and gen2.sections has no pieces or y (types.ts:967): a brick's built pieces
 cannot be read exactly by data today; propose (ENGINE-WORTHY, small) a `section` uid on each laid platform or a per-section piece list,
 so every toy reads its own pieces. (2) the S node holds at least 7 slots a roll on the real row (3 laid + slots 14-17 short, 16/16; 171 short lines in all: count
 the family's other-kind line, not the 5-line per-roll print) and 15 in the toy: four bricks may not fill it; FOR THE LEAD: read S's slot count
 (pipeline.ts:738-750, the chunk count by share) before a fifth brick is asked for. (3) patience '<' does not lower the tempo's dy factor: x1.28-1.40 on these rolls, so every
 asked drop over ~215 px can build past the 300 sight until R-165.612.
GATES (scoped, law 5; on this head): tsc 0; generalitycheck PASS (26 literals, 26 known); knowncheck PASS; w3Sig31.test 2/2 (above). Full suite and roadmapcheck NOT RUN (the box; roadmapcheck needs a full clone, box q).
METHOD UPDATE: a toy that reads a brick's BUILT pieces needs a section->platform record first (Learned 1); until then say the lookup
 is a heuristic and fail loudly when it is not unique (it did, FAIL 1), never pick the first match.
LESSONS APPLIED: D15 (plant both ways), D19, D40 (no hurt gaps patched here; box p's), D59 (no run left), D153/D171 (counts lines),
 level.md 22 (no engine line), 23 (real row), 26 (tempo dy named, not coded around), 27 (built numbers), 29 (no stills on a red roll).
