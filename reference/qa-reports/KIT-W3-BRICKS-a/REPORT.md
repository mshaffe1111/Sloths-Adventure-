# KIT-W3-BRICKS-a: World 3's shared level bricks (R-165.629 bounce b, R-165.630 rising/falling climbs). Box 1 hand-over, written 10:54 AM ET Mon 11-30 (by `TZ=America/New_York date`)

## EXACT NEXT STEP
NOT READY TO LAND. These are this box's last commits, and nothing new was started after them. Next box, on t-kit-w3-bricks:
(1) lureBots.test.ts goes red with my bricks: 5 tests, :90, :104, :118, :171 x2 (Normal, Easy). Base 0060fbd26 is 18/18 green, so these reds are MINE: the bricks crowd the toys' live pool (the lead's note: the cure is the 3-2 kit's frozen toy row). Landing waits for that row, then re-run lureBots + w3Noise.
(2) Then the gates: unit suite in 3 shards, the CI tool line, the lock (lockall --out base.json on 0060fbd26, --check on my head, with its counts line), and the 16 ciTests.known files on both trees.
(3) 3-8's 'Pg1^' (rising GROUND, not a climb) still refuses 18 lines. It needs a W3 rising ground brick: no R-id yet, for the lead.

## Counts (audit go.sh, AUDIT-W3-c2 scratch.patch, AUDIT_REAL=1, 8 seeds x Normal+Easy; files in rolls/, lip 200 is in d3a89bfe8)
| level | pool short b (base -> now) | content b on ground/climb | rise/fall 0 px | left |
|---|---|---|---|---|
| 3-6 | 48 -> 0 | 24 -> 0 | Pc1^ 24 -> 0 | f brick (KIT-W3b-e), finds (R-165.505), V11/V14, quiet line, relic quota |
| 3-7 | 39 -> 0 | 24 -> 0 | Pc1_ 24 -> 0 | f, finds, #spore@puff brick (R-165.502), V11/V14, quiet line |
| 3-8 | (no b ask) | - | Pg1^ (ground) 15 -> 18 | rising ground brick (NO R-ID), #thornvine (R-165.514), s emitter (R-165.510), f |
| 3-9 | 30 -> 0 | 24 -> 0 | Cc1^ 24 -> 0 | f, #thornvine, the 3-4 ocelot ground (R-165.505), V11/V14 |
The earlier sizes did not clear the asks: rise 126/180 and fall 126/180 were clamped out by the W3 corridor (bottom G+60, w3.ts:331; pipeline.ts:2592) and LEVEL_SWING 110 (pipeline.ts:2599). Resized to rise 72 and fall 54 (exits still past JUMP_RISE ~108), the count went to 3 and 15. Then lip 200 cleared the rest. 3-3 was not rolled (no DRAFT_TABLE row in the audit patch).

## What was built
src/game/gen2/worlds/w3LevelBricks.ts: 12 bricks. bounce-up, bounce-pair, rise-climb, rise-climb-over, fall-climb, fall-climb-hollow, each lit and dark. Each has a find socket and an ocelot socket on a 540-620 px floor. Art: bounce#cap-w3 (inventory W3 best, in game, scale_ok), w3#bank, w3#branch and the vine. No Hugging Face. w3.ts: one import and the W3_LEVEL pool line.
Tests: w3LevelBricks.test.ts 4/4 (rules on the real lay, 3 rolls each; PLANTED RED: a low lip, a rise that falls, a fall past the corridor, no find, no ocelot). The real-lay test caught lip 205 (exit +3: the cap's reach clamp) and I fixed it to 200. w3Level.test.ts 7/7 (the joint run: 11 tests, 10 pass, the 1 red being my lay test at lip 205, then 4/4 alone at 200) after extending its invariant: my kinds keep their own lines, and its World 3 climb set takes my climbs, still World 3's own and never a stand-in.

## Polish check
No stills this box: I did not shoot the bricks. NOT DONE. Next box shoots them upright and sideways (kitaudit/shoot.mjs) against Pokey: the cap and the lip, the vine down the fall face, and the hollow.

## Learned
A level brick's height must fit the world's corridor and LEVEL_SWING before it is drawn: size it from w3.ts corridor and pipeline LEVEL_SWING first. A brick's declared exitDy needs a real-lay test, because the lay clamps bounce lips. Proposed level.md rule: a shaped brick states its corridor fit (rise <= LEVEL_SWING, fall <= corridor bottom) with a test.

## Lessons applied
D148, D151/D153 (every claim has its counts line), D163/D167 (base toy run, read the same hour), law 22 (the invariant was extended, not loosened), D168 (whole test files of the sources I changed).
