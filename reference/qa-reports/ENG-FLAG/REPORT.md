# ENG-FLAG-c: lane B box 3, the glow marker FROZEN (then R-165.609 on t-eng-flag-609). Branch t-eng-flag-b, cut from t-eng-w3 47b7953e. Opus 5.5 xhigh

## EXACT NEXT STEP (written Sat 11/28 5:51 PM ET, at the box line by `TZ=America/New_York date`)
NOT YET FROZEN, ONLY FOR WANT OF THE SUITE: no red seen. Box 2's session (still running) pushed its late counts at 942813cf
(below); the one D168 tail still open is the full unit suite on frozen 1958d6e6 (box 2's run, and mine on ENG-FLAG-c's machine: at the
line 425 + 454 + 375 ok, 0 not ok, still running). Also RUNNING here: the FULL CI tool line (gates.yml:157, wider than box 2's 5 files)
and an independent lock record of the tip and of 1958d6e6 (cross-check of box 2's). NEXT: (1) suite ends 0 fail (R-165.576's
mixer/support.test.ts:27 the one named inherited red) and the tool line 0 fail -> counts below, commit = THE FREEZE HASH -> '@parent'.
(2) If t-eng-w3 has moved by then (R-165.603 by LANDER-d), merge the LANDED hash by hash first and re-run the D168 set vs it.
(3) the lead starts the tails; on their green, land on the relay: merge the then-tip by hash, re-check, fast-forward t-eng-w3,
`git ls-remote` equal. FOR THE LEAD: the lock is NOT byte-identical on 8 World 3 stages (3-1..3-3, 3-5..3-9): their `zones` part
gains `glow: true`; stripped of that key all 256 builds are equal (box 2, probe/zonesNoGlow.mts). Rule whether that meets the bar.

## The lead's rulings (11-28) and where each stands
1. The marker frozen and landed now; the n11 residue ('flags: none before the hard node n11') waits for the kit's combine brick
   (KIT-W3a-p, D40). When the lead says it is on t-kit-w3a: re-roll 3-1's real row (probe/r1count.mts here, or the kit's r1n.mts);
   if 'none before n11' persists with n11 filled, run box 2's probe: a print at pipeline.ts flagInZone naming each flag taken down
   near n11 and the zone kind that took it; fix it general in this lane.
2. Box 2's gates re-run here on frozen worktrees (box 2's scratch was in its own container, gone): code 1958d6e6 (the marker), tip
   t-eng-w3 47b7953e (unmoved at the start of this box: `git ls-remote` = 47b7953e; R-165.603 not yet landed).
3. R-165.609 (a soft dip reads 'hurt'): t-eng-flag-609, its own REPORT (reference/qa-reports/ENG-FLAG-609/REPORT.md on that branch).

## What the marker is (1958d6e6, unchanged since box 2; full text in box 2's REPORT, 900dd8ed)
zones.ts `glow?: true` on Zone; keepsClear = !(dark && glow); set in gen2/dark.ts glowZone, protoStage.ts glowDark + roomDark,
kitStage.ts's light room. Every other dark keeps clear exactly as before. Toy: dark.test.ts:130/:144 red on 47b7953e, green on
1958d6e6 (pass 3); plants 3/3 CAUGHT; tsc 0; generality PASS (26/26).

## Counts on the frozen 1958d6e6 (files: the scratch outputs copied into gates-1958d6e6/)
- Box 2, 942813cf (lock-vs-47b7953e.txt): lockall --layouts 16 on the tip and 1958d6e6: 3264 builds, keys equal; 94 of 102 stages
  unchanged; 3-1, 3-2, 3-3, 3-5..3-9 move in `zones` ONLY, equal with `glow` stripped on 256 of 256 builds; glow zones tip 0, branch 584.
- Box 2: CI tools (CLAUDE.md's 5 files: library, seedlist, yield, travelBots, paintFall) pass 50 fail 0; seedlist 1-1 --check PASS
  (161 seeds, both settings). tsc 0; generality PASS (26/26); toy pass 3 (red 1/2 on 47b7953e: dark.test.ts:130, :144); plants 3/3.
- Here: the suite (3 shards) RUNNING, 0 not ok at the line; gates.yml:157's full tool line RUNNING; the lock cross-check RUNNING.

## Polish check
No stills: the marker changes which zones keep clear; no registered stage's build moves (lock above), and 3-1 is a draft.

## Learned
- A box's background gates die with its container (D59): box 2's lock/suite/CI counts were lost and re-run here from zero. A gate
  that must survive the box line writes its output INTO the branch's report folder and is committed, or it is named UNRUN.
- Four CPUs: three suite shards + three 16-layout locks + the toys at once put the load at 22; the locks are the long pole.

## Suggestions
1. (carried from box 2) KIT-W3a/probe/r1.mts:54 counts every error by family (the kit's r1n.mts now does, KIT-W3a-o).
2. (carried) pipeline.ts flagInZone takes a flag down with no re-placement: a late keep-clear zone on any tower refuses the roll.
Lessons applied: D15, D19, D40 (n11 waits for its brick), D59 (no gate left running unnamed), D168 (whole suite, frozen, 3 shards),
D170 (lock vs the tip), rule 22 (no rule or test loosened).
