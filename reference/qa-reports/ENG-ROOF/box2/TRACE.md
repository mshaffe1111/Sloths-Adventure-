# ENG-ROOF box 2 (ENG-ROOF-b): the full trace (summary in ../REPORT.md)

- TOOL FIX FIRST (D15): box 1 counted 38 of 48 moved by (platform count, JSON length) and "0 refused" from the final stage's repairs,
  which hold only the laid roll's (ba8f4b10 pipeline.ts:5050 `repairs` per roll, :5099). Full diff: 43 of 48 moved, 5 unchanged (kit-rolls-cmp.txt).
- CLASS A, 17 rolls (n 1,5,8,12,13,14,16,17,18,21; e 5,8,12,13,14,16,21): same seed, same sections; every removed piece lay in a bounce's
  throw column (THROW) and is re-laid outside it, its bridge run with it (often 108 px up) plus mend catches; vines, ropes, zones, foes,
  flags unchanged (classA-platform-diff.txt). n18: 371-494@8748 -> 264-444@8657; n12: 476-659+659-765@3602 -> 479-699@3466. INTENT.
- CLASS B, 26 rolls (seeds 2,3,4,6,7,9,10,15,19,20,22,23,24 x both): roll 0 REFUSED (TowerRefusal, unmendable blind drop 310-498 px), on
  Normal or on Easy's lay of Normal's plan, so the search lays roll 1-4 (seed*1009+roll*7919): a different stage, the 41-platform gap.
  n3 160->195 (3->10946; Easy: x 500-660 y 5720, 324 px); n9 181->192 (9->17000; Easy: x 737-917 y 5761, 358 px) (classB-why-rerolled.txt,
  probe-pipeline.patch: a log line only, in a scratch tree). NOT the packet's intent as written ("a different section chosen"): RED.
- WHAT B BANS (base-kit-inthrow-heights.txt, base kit, heights over the bounce top; rise = 181, guard = rise + HEAD = 265): 98-150 px, he
  lands on it off the bounce (n22, e3, e6, e10, e15, e20: refusal right); ONLY 212-220 px, his feet top out 33 px under it and his head
  passes up through it (n7, n23, n24, e4, e9: HEAD's margin alone refuses them); none in the throw (n2, e19: the head-room half).
- NARROWING (for the ruling): the mend slides a catch at most SLIDE.out past the fall line (ba8f4b10 tower.ts:610-620), so under an end beside a
  bounce no fair catch fits; options: a narrower catch beside the column, or the throw guard at rise + a landing margin, not + HEAD.
- LOCK (box 1, 06f378bf): 102/102 stages unchanged, 0 of 3264 builds differ: no shipped stage moved, no castBots owed. t-eng-w3's own 3-1
  draft 4f49571e0 vs ba8f4b10: 48/48 identical by sha1 of platforms+vines+ropes+zones+enemies+flags (teng-w3-draft-fullhash.txt).
- GATES on ba8f4b10 (frozen tree): gates.yml:157 tool line exit 0, :160 tipwalk exit 0, :164 registrycheck exit 0 (1:39-1:47 PM ET);
  `seedlist 1-4 --check` PASS, 100 seeds clean on both settings (1:39-1:42 PM ET); tierBots (gates.yml:168): see the push after this.
- LANDING: NOT LANDED (class B unruled). t-eng-w3 = 44e0bbbdb (the lead's message); the merge is step 2 above.
- Learned: a moved-roll count is a full diff with ids dropped (ids renumber), never a length; a refusal count reads every roll's log.
LESSONS APPLIED (box 2): D15 (the count tool tested and fixed first), D57 (queue at each step), D36, D30, D52, D117 (classes sent first).
