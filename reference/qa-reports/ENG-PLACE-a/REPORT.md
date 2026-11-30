# ENG-PLACE-a: the pipeline's placement rules (R-165.616 / .638 / .640)

## EXACT NEXT STEP (stamped STAMP_HERE by `TZ=America/New_York date`)
Head **75c9b6771** on t-eng-place (base t-eng-w3 0060fbd26; pushed, ls-remote equal). Faults 1 and 3 DONE with plants; faults 2 and 4 NOT
STARTED in code (scope cut to keep every check; the designs below are ready). The successor box, on 75c9b6771:
1. Read GATES below; any shard still running at hand-over finishes and its counts go to '-late'.
2. Fault 2 (R-165.638, topUpFoes pipeline.ts:4127): pass the stage's TEACH hints (`hints.filter(h => h.teach)`, in scope at :3575) into
   topUpFoes; refuse a candidate x in [h.x, end] where end = max(h.x + 800 (level.md rule 6), the first standing socketed animal at or past
   h.x), capped at h.x + 2400 (the lead to rule the cap; 3-2's glow case is 116 px after its line, caught by any of them). And drop a
   candidate on a section's ENTRY or EXIT piece (the main piece under PlacedSection.entry / .exit, types.ts:825-826) while that section has
   a main piece that is neither. Plant: a toy whose ask top-up lands on an entry bank (mixKit + 'A Pg&:&spider*1 Cg&:&spider*1 R Xg&:&spider*1
   R S E' lays 'topup' spiders on seeds 1, 2, 4: scratchpad probe3.mts) and a toy teach tip; red first, then the fix.
3. Fault 4 (sectionSeconds :2154): 'filled' is not known at pass 3 (the fill pass runs later; whether a socket fills hangs on the cast's
   `allow`, maxThreat, the node's threat budget and asks). Proposed rule for the lead: count a socket's fight only if some creature in the
   stage's cast (castRows) passes its `allow` and maxThreat, AND its node is dialled (threatLeft) or the socket's chance > 0. 3-3's shelves
   (`chance: 0` since 00ed7ea06) already sidestep it. PUSHBACK-lite: 'count only filled sockets' as written needs that ruling.
4. Lock: `--check lock-base.json` (base 0060fbd26, scratchpad) on 75c9b6771; name every moved stage; castBots vs base on each (D170).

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
GATES_HERE

## Polish check
No drawing, screen or art changed; nothing to shoot. The two changed placements are judged by counts (tests) and the lock.

## Learned
- Run `npm install --legacy-peer-deps` first: a node_modules symlink to a missing folder lets `npx tsx` run while tsc fails on vite/client.
- growPlan's old reverse walk is exactly 'the last working node': any stage whose last working node is its signature doubled it.

## Lessons applied
D15, D59, D92 (plants first), D151 (property, not seed), D153 (lock with its counts line), D168 (whole suite: pipeline.ts imports
everything), D170 (castBots on moved stages: open if the lock moves any), CI #93 (counts lines below).
