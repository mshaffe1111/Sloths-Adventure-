3-1-sky drawcheck bisect on t-w3's code steps (list 91128d24 on all); started Fri Dec  4 16:39:10 EST 2026
Fri Dec  4 16:49:05 EST 2026: restarted. For 36c138bd9 only, tools/perf/drawcheck.mjs is 37ec4d761's (uncommitted in the scratch tree): CHECKED git diff 36c138bd9 3cd147ebc -- tools/perf/ = drawcheck.mjs's DRAWCHECK_SCENARIOS filter only (3+, 1-); run.mjs, instrument.js and limits.json identical.
Fri Dec  4 16:59:24 EST 2026: STOPPED. 36c138bd9, 37ec4d761 and 49e81fbf2 come before ENG-THORN's fix: 3-1 Normal has no clean seed there (step 4), so drawcheck cannot reach the sky. Moving to: 3cd147ebc with ONE piece taken out at a time (thorn's fix kept, the stage builds).
Fri Dec  4 17:00:20 EST 2026: out-one runs on 3cd147ebc (list 91128d24, seed 7): wt-bis = -stump fix (git revert 49e81fbf2), wt-bis2 = -direct-32 (revert -m 1 37ec4d761), wt-bis3 = -t-ready-31 (revert -m 1 36c138bd9); each revert 0 conflicts, none touches the list
/tmp/drawcheck-OYaQYt exit None nPlatforms 204
/tmp/drawcheck-C1heAt exit None nPlatforms 196
minus-stump-49e81fbf2: PASS (124 s; raw results in /tmp/drawcheck-RPgYlI) EXIT 0  | layout: exit None nPlatforms 204
minus-stump-49e81fbf2 verbose re-judge: 3-1-sky land 7.46, port 7.18 (3cd147ebc: land 7.54, port 7.27); same 4 spots, 204 platforms. Sites (per frame over 4 spots): protoArt.ts:1034 drawPerchArt +0.087 (new), protoArt.ts:617 blit -0.045, scenery.ts:2085 drawFitted -0.068
minus-direct32-37ec4d761: CUT (ran the whole gate: the revert took out the scenario filter; killed by me, EXIT 2 is the kill, NOT a result)
Fri Dec  4 17:10:13 EST 2026: minus-direct32 re-run with 3cd147ebc's drawcheck.mjs restored in the scratch tree (tools/perf then = 3cd147ebc's, CHECKED by git diff)
minus-ready31-36c138bd9: NOT A RESULT: 0 scenarios played (the revert took out the harness sky scenario); drawcheck printed PASS on an empty run
done Fri Dec  4 17:10:20 EST 2026
minus-direct32-37ec4d761 (re-run):   ✗ drawImageScreens 7.54 at spot 3 (x 640) > limit 7.5 FAIL: 1 breach(es) (134 s; raw results in /tmp/drawcheck-plOdtj) EXIT 1 
  verbose: ✓ 3-1-sky port     drawImageScreens 7.26 (limit 7.5) ✗ 3-1-sky land     drawImageScreens 7.54 (limit 7.5)   ✗ drawImageScreens 7.54 at spot 3 (x 640) > limit 7.5   layout: nPlatforms 204 spots [(400, 10052), (770, 10117), (891, 10559), (640, 11080)]
RESULT (Fri Dec  4 17:12:53 EST 2026): the stump fix (49e81fbf2: protoArt.ts:1034 drawPerchArt) is the one step over 7.5 on seed 7 (7.46 -> 7.54); direct-32 adds nothing (7.54); t-ready-31 cannot be taken out (it brought the sky scenario). The new list's seed 9: 7.74.
