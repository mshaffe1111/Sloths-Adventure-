# ENG-PLACE-a: the pipeline's placement rules (R-165.616 / .638 / .640)

## EXACT NEXT STEP (stamped 12:11 PM ET Mon 11-30 by `TZ=America/New_York date`)
Head **75c9b6771** on t-eng-place (base t-eng-w3 0060fbd26; pushed, ls-remote equal). Faults 1 and 3 DONE with plants; faults 2 and 4 NOT
STARTED in code (scope cut to keep every check; the designs below are ready). The successor box, on 75c9b6771:
1. Read GATES below: the 3 suite shards and castBots 1-9 (head vs base) were running at the line; their counts go to t-eng-place-late.
   NOT RUN (past the line, nothing new): the CI tool line (scratchpad ciline.sh = gates.yml:157), tipwalk, registrycheck, tierBots, the
   16 ciTests.known files on both trees, drawcheck. The successor runs them on the final head.
2. Fault 2 (R-165.638, topUpFoes pipeline.ts:4127): pass the stage's TEACH hints (`hints.filter(h => h.teach)`, in scope at :3575) into
   topUpFoes; refuse a candidate x in [h.x, end] where end = max(h.x + 800 (level.md rule 6), the first standing socketed animal at or past
   h.x), capped at h.x + 2400 (the lead to rule the cap; 3-2's glow case is 116 px after its line, caught by any of them). And drop a
   candidate on a section's ENTRY or EXIT piece (the main piece under PlacedSection.entry / .exit, types.ts:825-826) while that section has
   a main piece that is neither. Plant: NOT the mixKit foe brick (its 'topup' spiders, seeds 1/2/4/6, stand on the far bank of a section
   with only 2 main pieces, so the rule allows them: probe2b). It needs a toy brick with entry bank + middle floor + exit bank, and a toy
   teach tip; red first, then the fix.
5. 3-2's real row lives on t-kit-w3b, not on this base: prove fault 1 there (S laid once, no empty copy; KIT-W3b box7/grow32.txt's probe).
3. Fault 4 (sectionSeconds :2154): 'filled' is not known at pass 3 (the fill pass runs later; whether a socket fills hangs on the cast's
   `allow`, maxThreat, the node's threat budget and asks). Proposed rule for the lead: count a socket's fight only if some creature in the
   stage's cast (castRows) passes its `allow` and maxThreat, AND its node is dialled (threatLeft) or the socket's chance > 0. 3-3's shelves
   (`chance: 0` since 00ed7ea06) already sidestep it. PUSHBACK-lite: 'count only filled sockets' as written needs that ruling.
4. Lock DONE on 75c9b6771 vs base 0060fbd26: 101/102 stages unchanged; ONLY 1-9 moved (enemies, gen2): fault 3 (1-9's boa ask on Easy),
   as expected. 2-5 did NOT move (its snapper ask is not cut on any of the 16 layouts). Fault 1 moved NO shipped stage. Judge 1-9 by
   castBots head vs base (cast19-*.txt, late) before landing (D170).

## Done-items
| # | Item | State |
|---|---|---|
| 1 | R-165.616 growPlan spreads by share, never doubles the signature | DONE: plant growSpread.test.ts 1/3 pass on base code (plant-616.txt), 3/3 after |
| 2 | R-165.638 topUpFoes teach window + entry/exit banks | NOT STARTED (design above) |
| 3 | R-165.640 Easy's cut passes asked animals | DONE: plant easyAsk.test.ts red on seeds 1-4 (plant-640.txt), green after |
| 4 | R-165.640 sectionSeconds counts filled sockets only | NOT STARTED (needs a ruling, above) |
| 5 | Lock vs base, moved stages named + castBots | see GATES |
| 6 | Every gate once on the final head | see GATES |

## The fixes (pipeline.ts)
- growPlan: the new slot goes to the working node furthest under its share of the working slots ((held+1) x share / sum - its slots,
  missionGraph's own split), a tie to the later node; never a `signature` while another working node can take it; the window rule kept.
- Easy's cut: a socket animal laid under its node's count ask (threatLeft) is marked `stay` (passed by, not counted). A plain `&` ask was
  probed and does NOT hit the cut (its sockets fill from the threat budget: probe3 on 'A Pg& Cg& R Xg& R S E', all 'foe'), so it is left.

## GATES on 75c9b6771
- tsc 0; generalitycheck PASS (68 engine files, 26 literals, 26 known).
- Plants: growSpread.test 3/3 (1/3 before the fix), easyAsk.test 1/1 (red before the fix, seeds 1-4).
- Lock (lockall --layouts 16, base 0060fbd26 --out, head --check): 'lock: 101/102 stages unchanged', '1-9: enemies, gen2' (lock-head.txt).
  The 'gained verdicts and drops (not hashed)' line names 37 stages: not a hashed move.
- Suite (3 shards, the CLAUDE.md glob) on 75c9b6771 at the line, RUNNING: shard 1 735 ok / 0 not ok, shard 2 465 / 0, shard 3 375 / 0.
  NOT a result until each '# pass / # fail' line lands (late branch).
- castBots 1-9 seeds 1-40, head and base: RUNNING at the line (late branch).

## Polish check
No drawing, screen or art changed; nothing to shoot. The two changed placements are judged by counts (tests) and the lock.

## Learned
- Run `npm install --legacy-peer-deps` first: a node_modules symlink to a missing folder lets `npx tsx` run while tsc fails on vite/client.
- growPlan's old reverse walk is exactly 'the last working node': any stage whose last working node is its signature doubled it.

## Lessons applied
D15, D59, D92 (plants first), D151 (property, not seed), D153 (lock with its counts line), D168 (whole suite: pipeline.ts imports
everything), D170 (castBots on moved stages: open if the lock moves any), CI #93 (counts lines below).
