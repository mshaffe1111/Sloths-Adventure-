# KIT-W3a box v (KIT-W3a-v): three MORE signature falling bricks for 3-1, on t-kit-w3a-sig2 (cut from t-kit-w3a b4476d144, which holds 9db6aad4e)

## UPDATE (written 7:21 PM Sat 11-28 ET by `TZ=America/New_York date`): the lead's FYI, merged; the re-roll on the marker
t-eng-w3 68bd86b2068b6b1decda9b6dbc45890cf1bd5286 (ENG-FLAG-c, the glow marker; = origin/t-eng-w3 by rev-parse) merged BY HASH into
t-kit-w3a-sig2 as a6b939a78 (clean, no conflict); tsc 0 (tsc-merge.txt). The real row re-rolled on a6b939a78 + ENG-TIME's clock (scratch,
4fa6ac735 + ac8bbefb0, never committed), 16 rolls:
- sig-merge-fix.txt: S pool short on 2/16 rolls (3 lines, seed 6 only: asks 9 Normal / 10 Easy), a brick twice 0; S laid per roll and the
  bricks' counts the same as before the marker.
- r1n-merge-fix.txt: 0 clean, 0 flags-only, 16 refused-other, 0 threw. FAMILIES unchanged: FLAGS 16/16, '#soft laid hurt' 16/16, S pool
  short 2/16, 'content g: N of M are bounce' 2/16. Every per-roll line is identical to r1n-v-fix.txt (diff: same), so the marker moved
  nothing on 3-1's FLAGS count. (Not traced here: which flag words remain; ENG-FLAG's lane.)
- CORRECTION to the counts below: the beat miss is n9 'Pb1<' on 16/16 rolls, laid 'Pb<' on 12, 'Pb_<' on 2 (seed 7), 'Pb^<' on 2 (seed 8);
  below it said 'Pb<' on every roll (exact only for 12).

## EXACT NEXT STEP (written 7:12 PM Sat 11-28 ET by `TZ=America/New_York date`, at the line)
Head: t-kit-w3a-sig2 = the commit carrying this note (hash in the message to the lead; ls-remote = HEAD). KIT-W3a-u merges it into t-kit-w3a BY HASH.
1. THE BAR ('S pool short' 0 on the real row with ENG-TIME's clock, scratch tree only): **NOT MET: 2/16 rolls, 3 lines, both seed 6**
   (sig-v-fix.txt). Seed 6 asks S for 9 slots on Normal, 10 on Easy; seven bricks fill 7, w3-cap-down (a bounce brick in a 'g' node)
   fills the 8th, then 'pool short at slot 20 (n13 signature: asks 'g' (ground): no g section left (9 in the pool, 9 laid already))'.
   Every other roll asks 5-7 and is filled by 3-1's own signature bricks, none twice. NEXT: the lead rules: (a) two or three more
   different bricks (S never repeats), or (b) seed 6's ask is the clock's (growPlan, pipeline.ts, the last working node takes every new
   section; 9-10 slots is past the 4-6 more sections ENG-TIME measured) and goes to ENG-TIME with seed 6's numbers.
2. dyPx (R-165.612) lands: re-run w3Sig31v.test.ts. Its test 2 is RED on seed 1 both settings: w3-31-sig-spray-drop drop 2 BUILT 314 px
   (asked 230-250, tempo-scaled at pipeline.ts `dy *= T.rise`; seed 1 scales every drop ~1.27-1.37x), past TOWER.see 300. Not loosened, not
   sized around the scale (level.md rule 26).
3. Stills of the three once a roll builds clean (rule 29): none yet, every roll still refuses (FLAGS, #soft, engine).

## What was built (each its own file, ONE pool line: w3.ts kitLib31 `...W3_31_SIG_FUNGUS, ...W3_31_SIG_ROOTS, ...W3_31_SIG_SPRAY`)
| Brick | File | Shape (asked) | Declared widest (bar 1026) |
|---|---|---|---|
| w3-31-sig-fungus-steps | w3Sig31Fungus.ts | three short soft drops 120-140, four 160-180 shelves (a staircase: a true left-right zig-zag is not a piece layout) | 906 |
| w3-31-sig-root-gap | w3Sig31Roots.ts | drop 200-220 onto a mid shelf, then a LEVEL jump (dy 0) across an 88-96 dark gap between the curtains | 876 |
| w3-31-sig-spray-drop | w3Sig31Spray.ts | step 100-120 onto a narrow 140-160 rim, then a jump OUT over 48-64 and down 230-250 | 814 |
All moss_stone (inventory w3.json 'landing/platforms solid moss_stone', ready, 0.48 Pokey of 89.1 px), darkEnds 'glow', every piece 140 px+.
No new picture art: the fungus shelf (w1-fungus-shelf-big, 'fungus_shelf') is in the W3 inventory but 'needs fix' (271x121); the roots are
dressing; a spray is water, which hurts, so it needs its painted art and zone first (D40). Named, not faked.

## Counts (every claim with its line)
- tsc: 0 (tsc.txt bricks + pool line; tsc2.txt with the toy).
- TOY w3Sig31v.test.ts (toy2.txt, committed tree, the old clock): 3 pass / 1 fail. GREEN: S holds all three once each, no refusal names any,
  each falls and sits inside one dark (seeds 1-2 x both); widths (906/876/814 of 1026), pieces 120+, all SEVEN signature shapes distinct;
  PLANT (seed 1): box v's in S 3 -> 0, S short 13 -> 15 Normal, 26 -> 30 Easy. RED: test 2, spray drop built 314 (seed 1, both): R-165.612.
  Built drops: fungus 175/161/161 (seed 1), 137/132/119 (seed 2); root 285/0, 206/0; spray 153/314, 113/241.
- The toy's FIRST plant measure ('3 slots MORE short') was wrong, traced before changing it (D15, plantwho.trace.ts): the old clock's S ask
  moves with what is laid (29 slots with, 30 without) and the tower's repeat bricks (w3-drops, w3-cap-down) refill two of the three freed
  slots. The measure now asserts what holds; the real plant is below, where the base is green.
- REAL ROW with ENG-TIME's clock (4fa6ac735 + ac8bbefb0 applied in a scratch tree only, never committed: ac8bbefb0 alone does not apply,
  it builds on 4fa6ac735), probe sig.mts, 16 rolls:
  - BEFORE (four bricks, sig-base-fix.txt): S pool short on 16/16 rolls (48 lines); a brick twice 2; S filled by w3-drops 10, w3-cap-down 6,
    w3-two-roots 6, w3-shelf-hops 6 (climb/bounce/floating in a 'g' node).
  - AFTER (seven, sig-v-fix.txt): S pool short on **2/16 rolls (3 lines, seed 6 only)**; a brick twice 0. S laid per roll (N/E):
    s1 7/7, s2 5/5, s3 6/6, s4 6/6, s5 7/7, s6 8/8 (+1/+2 short), s7 7/7, s8 6/6. Bricks laid in S of 16: curtain 16, pool 16, fungus 16,
    root 14, thorn 14, puff 14, spray 12, w3-cap-down 2 (seed 6).
  - PLANT (sig-plant-fix.txt, PLANT=1 drops my three): S pool short back to 16/16 rolls (48 lines): the job is mine.
- R1 (probe/r1n.mts on the scratch tree, r1n-v-fix.txt): 16 rolls: 0 clean, 0 flags-only, 16 refused-other, 0 threw; 0/16 lay every beat.
  FAMILIES: FLAGS 16/16 (engine, ENG-FLAG); '#soft laid hurt' 16/16 (engine, R-165.609: the T node); 'S pool short' 2/16 (seed 6, above);
  'content g: N of M sections are bounce' 2/16 (seed 6's w3-cap-down in S). Every roll misses n9 'Pb1<' (laid 'Pb<' 12, 'Pb_<' 2, 'Pb^<' 2; inherited,
  not a signature brick: not traced in this box).

## NOT RUN (named, not skipped quietly)
Full suite, vite build, chunkcheck, drawcheck, clipcheck, paintcheck, the bots, the box s/t toys on this head (w3Sig31.test.ts, w3Sig31t.test.ts):
not in the 28-minute box. The box t toy narrows to its own two bricks and should hold; box s's plant (w3Sig31.test.ts) was already expected
RED (box t's note: it drops only s's two). Run them on the merge into t-kit-w3a.

## Polish check
NO stills: every roll still refuses (FLAGS, #soft: engine), so nothing to shoot (rule 29). Rough spots named: spray drop builds 314 on seed 1
(the tempo scale); the root gap's built first drop is 285 on seed 1 (inside 300, near the edge); no fungus, root or spray art on these
pieces (inventory gaps above).

## Learned
(1) A plant's "N more short" only holds when the asked slot total is fixed; under a growing clock, count the slots the brick fills
(N -> 0) and run the full plant where the base is green. (2) An engine fix named by one hash can sit on a parent commit: apply the
range (base...fix), not the one commit.
Lessons applied: D15 (the plant measure traced before it was changed), D19 (the toy builds through buildGen2Stage), D40 (no spray water,
no fungus art before it is fixed), law 22 (test 2 left red, nothing sized around :1430). D151: not found by grep in this box (not applied by name).
