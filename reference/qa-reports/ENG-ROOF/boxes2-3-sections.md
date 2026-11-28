# ENG-ROOF boxes 2 and 3: their REPORT sections, moved verbatim by box 4 to keep REPORT at 60 lines

## Box 2 (ENG-ROOF-b): trace, lock, gates, landing (full trace: box2/TRACE.md; files: box2/)
- Box 1's count tool was wrong (D15): length signature + last roll's repairs only. Full diff: 43 of 48 kit rolls moved, 5 unchanged.
- CLASS A, 17 rolls: same seed, same sections; every removed piece lay in a bounce's throw column and is re-laid outside it, with its
  bridge run and mend catches; vines, ropes, zones, foes and flags unchanged. n18 371-494@8748 -> 264-444@8657. The fix's intent.
- CLASS B, 26 rolls (seeds 2,3,4,6,7,9,10,15,19,20,22,23,24 x both): roll 0 REFUSED (unmendable blind drop), so the seed search lays a
  different stage (the 41-platform gap: n3 160->195, seed 3->10946). RED as the packet words it. What it bans: 98-150 px over the bounce
  (lands on it: refusal right) on 6 seeds; only 212-220 px (his feet top out 33 px under it: HEAD's margin) on 5; head room on 2.
- LOCK: box 1's 102/102 unchanged (no castBots owed); t-eng-w3's own 3-1 draft 48/48 identical by full hash. GATES on ba8f4b10: tool
  line 354/355 (0 fail, 1 todo), tipwalk, registrycheck PASS, tierBots 9/9, seedlist 1-4 PASS (100); on dcccd164: tsc 0, tower 8 123/123.
- LANDING: t-eng-w3 44e0bbbdb -> dcccd164 (fast-forward, ls-remote equal), after both tails GREEN (the lead's relays) and the ruling.
- Learned: count moved rolls by a full diff, ids dropped, and refusals from every roll's log. LESSONS: D15 D57 D36 D30 D52 D117.
## Box 3 (ENG-ROOF-c): (b) the mend beside the throw column (tower.ts 4b, before step 4's end is left open)
- FINDING: the down invariant reads the STRAIGHT drop (openEnds -> catchUnder): a catch only the drift reaches is never 'caught'. So 4b
  runs the piece on past the column (seamed, merged), then a bough under the NEW end beside it spanning its fall line (SLIDE), or none
  over sound wood in view; a full-speed walk-off lands it FIRST with LAND_IN margin, both settings (landings.ts, D46). Trigger: a bounce
  whose throw band meets HEAD..most under the end, its column meeting step 4's SLIDE spans (n23: fall line 320, column 335-449).
- TOY (tower.test.ts 'ENG-ROOF (b)', gaps 302/328/348): RED on dcccd164 ('302 px to its landing'), GREEN, planted (4b out) RED; base refuses even gaps 302-348, fix lays 290-356 (328: 746-1210@214, catch 572-752@298). tsc 0, generality PASS.
- KIT e80ca0aa, 48 rolls (box2's trace.mts + a per-roll marker; PROBE patch; refusals.mjs counts REFUSED and Easy-lay FAIL lines): base
  56 refusals on 28 rolls; fix 4 on 4, none throw-column (step 2); 0 errors both. 33 moved (kit-rolls-cmp.txt): 24 now lay the asked
  seed at roll 0 (seeds 2-4 6 7 9 10 15 20 22-24, both), 7 same seed re-laid (n5 n8 n14 n16 e5 e14 e16), seed 19 42928->27090 (both).
- Learned: read the invariant a fix must satisfy before shaping the fix (a 'beside' catch the straight-drop reading cannot see is no
  catch); count refusals from EVERY refusal form (my first count missed Easy's FAIL lines: 24 read, 56 real). LESSONS: D15 D21 D30 D36 D46 D52 D57 D59 D117.
