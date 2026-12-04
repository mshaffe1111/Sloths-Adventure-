# READY-31-a: 3-1 through the release's registration and suite (IN PROGRESS)

Base 0721eec5e (release-0.10.6). Branch t-ready-31. Logs: logs/ (each run's file ends EXIT n; no EXIT line = still running, not a result).

## EXACT NEXT STEP (kept current; a successor starts here)
1. Job A (the 6 CI shards + the CI tool line on 0721eec5e, clean worktree, `scratchpad/jobA.sh`, nohup): shard 1 DONE
   (`# tests 810 # pass 796 # fail 13 # todo 1`, logs/jobA/shard1-0721eec5e.txt); shards 2-6 + the tool line were running. If the
   container restarted, re-run jobA.sh's loop from the first shard with no EXIT line.
2. When job A ends: classify every red (alone on 0721eec5e and on main d64312fb2; file absent on main = NEW-ON-THE-KIT-LINE) into the
   lead's table: file:line, message, both counts lines, class OLD-FACT / REAL / UNKNOWN (the lead's message 12-03). No edits to reds
   beyond job B's draft-throw root (ruled).
3. Then drawcheck ALONE on t-ready-31 (limits.json has "3-1" and "3-1-sky", limits unchanged): `node tools/perf/drawcheck.mjs` in a frozen
   worktree with nothing else running; send the four 3-1 lines + EXIT to the lead.
4. Stills (the lead's ask): the two worst spots on a fresh load of a DEVELOPMENT build (NODE_ENV=development vite build --mode development,
   precedent reference/qa-reports/KIT-W3a/boxat/shots31at.mjs; player.y is the FEET): upright the sky's first footing under the lip at
   zoom 0.70 (spot 1, x 770 y 10231), sideways spot 1; branch draws (w3.webp sy 892 sh 164) boxed; plus 3-1's start up/side on the
   SHIPPING build for the polish check.
5. darkHarness.test.ts (the lead's ruling 12-03): if dark.test.ts and darkBots.test.ts are green alone on the head, delete ONLY the 12-hash
   table and its loop (commit message: "the lead's ruling 12-03: a roll-hash snapshot of a left-behind base is not a check; the lock gate
   owns roll movement"); else stop with two traced cases.

## Done so far (each with its counts line; details in the lead messages and logs/)
- Job C: R-165.649 was MIS-MEASURED: ENG-W3LOOK-e/skydraw.mjs:16 used deviceScaleFactor 1 (engine.ts:1354-1357 renderDpr gives a 1x-CSS
  canvas, q2's size); drawcheck measures q0 at deviceScaleFactor 3 (tools/perf/run.mjs:68, canvas 2x CSS). At drawcheck's measure 3-1's
  worst spot is 5.0 / 10.0 (asleep, up/side) and 18.0 / 11.2 (sky awake), limit 32: logs/probe-table.txt. Lead ruling (A): no resize.
- Job C: registrycheck --stage 3-1: base 0721eec5e 'drawcheck' + 'flown'; 36a7f1dff 'flown' only (logs/jobC/). artcheck PASS EXIT 0.
- Job B: darkBots.test.ts and towerBeds.test.ts and lureBots.test.ts lay the listed 3-1 by rollByNumber (d0ea9a648, 72031d89d).
  lureBots `# tests 7 # pass 7 # fail 0`; towerBeds `# tests 2 # pass 1 # fail 1` (now an assertion: OLD-FACT, logs/traces/towerBeds-*);
  darkBots running.
- Traces sent: rollGuard (the route model reads the tower as a 5,955 px hop: 7 s; the expert bot 269.1 s), rootBots (he reaches the root
  18.6 s later than on 0060fbd26; older than e826648c, the clone's shallow root).

## For the design side (the lead's ask, from logs already taken; not mine to change)
- World 3 pacing: on the root row (3-97 toy on World 3's real kit, Normal from 1, head 72031d89d = 0721eec5e's src) the first-timer
  STANDS STILL 43.1 s of his 99.9 s to the root = **43%** (19 stands of 2.1-2.3 s, each at a glowworm dark with sleeping lights ahead:
  the bot's glowWait). On 0060fbd26: 0 stands, root at 81.3 s. logs/traces/rootlog-head-72031d89d.txt, rootlog-0060fbd26.txt.

## Found, not mine
- tools/perf/run.mjs pins p.y = spot.y - height, but a gen2 player's y is his FEET (shots31at.mjs:3-5): every drawcheck scenario stands
  Pokey a body's height over his spot. Harmless to the counts; the sky scenario sets his feet on the lip itself.
