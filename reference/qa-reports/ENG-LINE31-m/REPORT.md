# ENG-LINE31-m REPORT (t-eng-line31-m, on origin/t-eng-line31-k dbcffc6f2). Stamped Wed Dec 2 2:07 PM ET (`TZ=America/New_York date`)

EXACT NEXT STEP:
1. darkBots whole: FINISHED after the stamp, `# tests 40 # pass 39 # fail 1` (see (3): #27 :756, the noLevelRead plant's shape search
   finds no child Normal toy roll 1-40). Was: RUNNING at the stamp. Frozen worktree scratchpad/wt-dbcffc6f2 (dbcffc6f2 = this branch's src), npm
   PID 3659 (node 3688), log scratchpad/logs/darkBots-dbcffc6f2.txt, alone the whole time (only edits and git ran beside it, plus one
   tsc of seconds). It runs on ONE CPU at 100% (node --test runs the file in one process) and prints nothing until the file ends:
   29.7 min at the stamp. Expected '# tests 40 # pass 40 # fail 0'. If the container is gone: `git worktree add <dir> dbcffc6f2;
   ln -s <repo>/node_modules <dir>/`, run it alone, allow 40+ min.
2. Job (1), the lead's YES (callFaults to ruling (a); the toy's round by Socket.patch; w3Lure :57/:139 to (a)'s shape, plants kept): the
   code is written, NOT RUN, NOT COMMITTED as code: `git stash pop` (stash 'job1') or
   `git apply reference/qa-reports/ENG-LINE31-m/job1-wip-NOT-RUN.patch`. Then, test-first: lureLay.test.ts with the NEW test on the OLD
   lureLay.ts must be RED, then GREEN with it; tsc; w3Lure.test.ts (src/game/gen2/worlds) alone; lureBots.test.ts alone on a frozen
   worktree: :104 and :118 green, the new 'luck clear' plant passing (a tier clears the luck toy with the skill off). NOTE :171 is NOT the
   call toy: it is BAIT AND CLIMB on Normal, the bait toy (k's log: "child: landed 227.77 cleared -1.00 by '' passed -1.00 hits 4", skill
   ON), a separate red: name it, do not fold it in. Then the lead's proof: tools/engine/listRules.ts on every listed stage unchanged and
   every seedlist --check that reads the verdict. If built() finds no roll with ROUND [0.5, 0.8] (patchFor may refuse a 300 px round),
   tell the lead before widening (the stone at 220 rings to 900 at most).
3. Job (2), the lead's RULING (b): plant stepOff on a hand-built way +1 wheel toy. Start:
   `npx tsx reference/qa-reports/ENG-LINE31-m/wheelToySearch.mts run sparse 1 20` (and edge; the tower 2-95 to confirm its way -1); if no
   row holds the shape, hand-build in onFrame as darkBots.test.ts aheadToy does (a way +1 wheel, a street short of the trailing-end hop).
   Assertions unchanged; the note says 2-6 lost the shape with the ruled 'no wood laid twice' (seed 39; 0 of 1-100 rescue off).

## (2) wheelStepOff.test.ts:70 (2-6, SHIPPED): CLASSIFIED, the lead RULED (b)
- Each file alone, frozen worktrees: main d64312fb2 `# tests 2 # pass 2 # fail 0`; head dbcffc6f2 `# tests 2 # pass 1 # fail 1`
  (:70 'seed 39: shrine 142.6 s, rescues 0, lives 0, refusals 0 ... no rescue with the skill off: the plant is not live');
  0cf2f2622: no such file (`Could not find 'tools/inspect/wheelStepOff.test.ts'`).
- Bisect main..head (probe: castRun adult Easy 2-6 seed 39, stepOff off): BOTH parents of the merge c806b8284 (main into the W3 line)
  rescue 5 (264.7 s); the merge rescues 0. Not a bot change: head's src with MAIN's tools/inspect gives the same 0 rescues.
- The stage, head vs main (seed 39 Easy, normalized to the first plank; the whole stage also sits 42 px lower): a branch 499+103 and
  599+260 merged into 499+360, a 62 px stub at x 1614 gone, the turn vine x 573 -> 599, 3 flowers moved. That is exactly ENG-LINE31-a's
  traced and RULED-KEEP (B) 'no wood laid twice' (STATE 10:46/10:55 AM ET 12-02: 'a turn vine x 573 -> 599').
- Re-pin BY SHAPE over 2-6's listed seeds 1-100, adult Easy (stepSearch.mts, the test's own watcher; step-1-100-dbcffc6f2.txt):
  0 HITS. OFF rescues on 0 of 100 seeds; ON refuses a way +1 hop on 46. 2-6 no longer carries the shape.
- RULING (b), the lead: plant stepOff on a hand-built WHEEL TOY whose way +1 step-off falls short from the bucket's trailing end (as
  wokeToy/aheadToy are built); ON refuses and reaches the shrine with no rescue; OFF a rescue after the bucket; assertions unchanged;
  the test names that 2-6 no longer carries the shape since the ruled 'no wood laid twice'. NOT DONE (NEXT STEP 1). Ready, not run:
  wheelToySearch.mts (the fixture's RUN toy 2-96, laid right, its wheel turned the other way: the likely way +1; rows sparse/edge).

## (1) THE CALL's rule: the toy obeys it; the verdict to the rule (the lead's YES)
- No new type: the enemy socket's ROUND SPAN already exists, `Socket.patch?: [number, number]` (types.ts), mirror-aware in pipeline.ts
  :3194 and used at :3962. The toy's prowler socket lays `patch: ROUND` = [0.5, 0.8] of its 1000 px floor (500-800): the spore patch at
  300 reaches 210-390, the stone at 220 rings (NOISE.bellHear 680) over the whole round.
- lureHarness.ts: `section` (ROUND) and `luckSection` (the plant: no round, the whole floor over the cloud); `built(luck)`;
  `toyOcelot(st, stone, patch, luck)` picks the ocelot on the stone's floor whose round holds no part of the patch's reach (luck: the one
  whose round does).
- lureLay.ts callFaults rewritten to ruling (a) (old rule 'both inside one animal's patrol' replaced): fair only where a stone rings
  within 680 px of the patch, an animal that fears it walks the patch's floor, NO such animal's round runs into the patch's reach
  (named 'a luck clear'), and a stone on that floor rings over the patch and the animal's whole round.
- Tests to (a)'s shape, each with its planted reds: lureLay.test.ts 'the call's verdict' (the luck clear = the old fair shape, the stone
  700 px off, short of the round's far end, on another floor, none, the patch on another floor); w3Lure :57 (the pick's call shape; the
  old any-floor pick's plant kept) and :139 (fair as laid; the stone 700 px off; the luck toy named a luck clear); lureBots new 'THE
  CALL's rule, PLANTED: the luck clear' (skill off on the luck toy, a tier still clears).
- level.md World 3 notes: the verdict's line added. PICKS-33-35.md and the design docs carry no old wording (git grep on the lead's
  branch: 'both inside', "one animal's patrol": none).
- Counts: NONE YET (not run: darkBots held the CPUs). Saved as job1-wip-NOT-RUN.patch; nothing here is claimed.

## (3) darkBots whole, frozen worktree of dbcffc6f2 (this branch's src), alone
- DONE after the stamp (the lead: let it finish, nothing else), alone, 39.0 min (duration_ms 2338847), logs/darkBots-dbcffc6f2.txt:
  `# tests 40 # pass 39 # fail 1`.
- The red: #27, darkBots.test.ts:756 'every ledge over him read as a step up (noLevelRead, the plant)... (RED; R-165.637: was roll 2 by
  x 458, roll 19 before)': 'a dip on the toy, child Normal rolls 1-40, where the planted child reads a double and stands, and the
  unplanted reads a single and does not' (actual undefined): its shape search finds no roll on dbcffc6f2. Its hand-built twin #28 is
  GREEN. Not traced (the lead's order: nothing else); for the successor or the lead.

## Gates run
- wheelStepOff alone on three trees (counts above); the bisect and stage probes; tsc clean on dbcffc6f2 (before the job (1) edits; they are NOT tsc'd).
  Not run: job (1)'s tests (NEXT STEP 2), the full suite, the perf gates (no drawing changed).

## Polish check
- No screen, art or drawing changed; nothing reaches Matt's link. Job (1) moves a test toy's round and a verdict no listed stage reads
  yet (no listed stage lays a call patch: to be proven by listRules, NEXT STEP 2).

## Learned
- A merge can move a shipped roll through a RULED change and still kill a plant: bisect with a 5 s probe, then swap the bot files
  across trees (main's tools/inspect on head's src) to split stage from bot in one run.
- Before asking for a new type, grep the type: the round span the ruling asked for (Socket.patch) was already there.
- A rule change reaches every judge that encodes the old rule: the verdict (callFaults), its unit test and the toy tests all held the
  old 'both on the round' shape; find them all (grep the old words) before laying the first new piece.

Lessons applied: D151 (re-pin by shape, never an x; no shape found -> a ruling, not a looser test), D167/D135 (every red named with
its base), law 22 (no test loosened: the old rule's assertions replaced only on the lead's ruling, each plant kept or added).
