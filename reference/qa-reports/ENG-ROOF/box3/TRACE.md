# ENG-ROOF box 3 (ENG-ROOF-c): (b), detail (summary in ../REPORT.md "Box 3")

- BASE: the branch t-eng-roof-wip-b starts at t-eng-w3 dcccd1641 with box 2's wip head 193cf861 merged (193cf861 was NOT on dcccd164:
  it lacked 44e0bbbd's darkBots.test.ts; `git merge-base --is-ancestor` said no). src differs from dcccd164 only by tower.ts and tower.test.ts.
- COMMITS: 8db75296 RED test; 5fc2af80 4b; d25926ee trigger narrowed to the throw band; d095274d trigger widened to the SLIDE spans
  (n23), run-on seamed; 51154ce6 run-on onto sound wood (n7). Each pushed; the kit's fix tree re-merged before each trace.
- KIT TRACES: scratch trees /home/user/wt-kitbase (e80ca0aa) and /home/user/wt-kitfix (e80ca0aa + the fix), both with box2's
  probe-pipeline.patch (log lines only); trace.mts here = box2's + one `TRACE <setting> <seed>` stderr line per build, so each
  refusal is read per roll (refusals.mjs). Base: refusals-kit-e80ca0aa-base.txt, trace-kit-base.json.
- d095274d (36 of 48 rolls, partial, stopped for 51154ce6): 6 REFUSED lines on 5 rolls (n2, n7, n22 x2, e2, e7), counted before the counter read Easy FAIL lines.
- POLISH: no drawing changed; moved rows go to castBots when the lead rules (D170/D132). PUSHBACK: the packet's 'a catch beside the
  column' alone cannot satisfy the down invariant (straight drop), hence the run-on; named, not silently changed.
- SUGGESTION (lead's call): the same beside-mend for UP towers once the throw guard goes up too (box 1's suggestion).
- TURNOVER: engine-core.md is not in this packet's WRITE line; proposed line for it: "tower.ts 4b (beside): an end whose fall line
  or SLIDE spans meet a bounce's throw column runs on past it (seamed) and lays a bough beside it, or none over sound wood; a
  full-speed walk-off lands it with LAND_IN (landings.ts). Toy: tower.test.ts 'ENG-ROOF (b)'."
