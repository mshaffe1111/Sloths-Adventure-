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

## JOB A: the red list on 0721eec5e (6 CI shards + the CI tool line; logs/jobA/; alone runs logs/jobA/alone/)
Shards (each ends EXIT 1): 1 `# tests 810 # pass 796 # fail 13 # todo 1`; 2 `805/802/3/0`; 3 `752/708/44/0`; 4 `724/722/2/0`;
5 `852/849/2/1` (relaunched after two container restarts: the session sat idle ~20 min and the container was reclaimed; CUT logs kept);
6 `724/722/1/1`. CI tool line: `# tests 478 # pass 473 # fail 4 # todo 1` EXIT 1. Not on main = the test file does not exist on d64312fb2 (NEW-ON-THE-KIT-LINE).

| # | test file:line | message (short) | alone 0721eec5e | alone d64312fb2 | origin | class | state |
|---|---|---|---|---|---|---|---|
| 1 | darkBots.test.ts (39 of 40) | 'draft: 3-1 has no draft row' | shard 3: 39 fail | not on main | KIT LINE | OLD-FACT (draft row gone; 3-1 listed) | FIXED d0ea9a648: 40/40 |
| 2 | darkHarness.test.ts:36 | toy roll hash adbcc1e7.. vs pinned 2fd3ad18.. | 3/2/1 | not on main | KIT LINE | OLD-FACT (snapshot of 0060fbd26) | FIXED (ruling) 81dddf4a5: 3/3 |
| 3 | towerBeds.test.ts:35 | draft throw, then lip finder counts ledges 1,553/5,443 px up | 2/1/1 | not on main | KIT LINE | OLD-FACT (finder unbounded) | FIXED (ruling) 03220c48a: 2/2 |
| 4 | lureBots.test.ts (file) | draft throw (readyDraft('3-1')) | shard 2 file fail | not on main | KIT LINE | OLD-FACT | FIXED 72031d89d: 7/7 |
| 5 | rootBots.test.ts:78 | 'took true crossed false' (120 s cap mid-root) | 3/2/1 | not on main | KIT LINE | OLD-FACT (ruled: the cap) | FIXED (ruling) 484e5e86a: 3/3 |
| 6 | sporeBots.test.ts:71-157 (7) | "the draft's roll 1 has its dark drop at (846, 927)" | 7/0/7 | not on main | KIT LINE | OLD-FACT (ruled): the rim is now (764, 927, -1), traces/sporeBots-rims | waits: read the rim from the roll (lead's fix) |
| 7 | rollGuard.test.ts:42 | 3-1 '7 s for a quick player (needs 100)' | 36/35/1 | 36/36/0 | KIT LINE | REAL in a TOOL (route model reads the tower as a 5,955 px hop; expert 269.1 s) | waits on ENG-ROUTE-a |
| 8 | stageModes.test.ts:73 | 3-1 reads 'down', the data expects only 4-7 | 9/8/1 | 9/9/0 | KIT LINE | OLD-FACT (3-1 laid DOWN on purpose: stageTable.ts:95, 3-1.md) | waits on the table ruling |
| 9 | w3Thorns.test.ts:121, :150 | planted shelf not refused; 'bed floats' | 7/5/2 | not on main | KIT LINE | REAL (look): 600/600 listed beds float; born at 4bd21a48a (one-sided bank -> walled branch, pipeline.ts:3128-3146) | not mine (pipeline.ts) |
| 10 | w3HurtShelf.test.ts:10 | "the toy's hurt shelf was laid with no bed or no zone at its top" | 3/2/1 | not on main | KIT LINE | UNKNOWN: one run tells: the toy's shelf on normal 1 (is it laid; pit 'hurt'; its zone), likely the w3Thorns lay root | open |
| 11 | w3Tower.test.ts:109, :123 | 'w3-root-down is laid by no roll of 3-1's trimmed code' | 13/11/2 | not on main | KIT LINE | UNKNOWN: one look tells: is w3-root-down still in 3-1's graph/pool on purpose (3-1.md beat list) or dropped | open |
| 12 | w3Sig31t.test.ts:138 and w3Sig31.test.ts:133 | PLANTED: dropping box t's / box s's two bricks makes the signature LESS short (4 vs 5), not 2 more | w3Sig31t 5/4/1; w3Sig31 4/3/1 | not on main | KIT LINE | UNKNOWN: one run tells: the signature node's slot count with vs without the bricks (normal 1: own 9 vs 7, not-own 10 vs 8) | open |
| 13 | stageQuality.test.ts:82 | 'World 4 is shorter than World 3 (old-builder stages)' | 24/22/2 (with :177) | 24/24/0 | KIT LINE | OLD-FACT (likely): World 3 is now 'mix'; 3-1 left the old-builder set, so World 3's old median rose | waits on the table ruling |
| 14 | stageQuality.test.ts:177 | 'most forks are the ordinary way round' | (above) | (above) | KIT LINE | UNKNOWN (likely OLD-FACT): one run tells: ordinary/reversed fork counts on main vs base and 3-1's share | open |
| 15 | stageSheets.test.ts:24, :48 (:29, :60) | 3-3 gets an extra 'w3-caps'; '3-1 with hand off' gets 'w3-props' not 'foe:goldsnake' | 8/6/2 | 8/8/0 | KIT LINE | OLD-FACT: World 3's sheets now carry the kit's caps; 3-1 is no longer an old generated stage | waits on the table ruling |
| 16 | w3.test.ts:250 | "normal: World 3's finish changed the roll (World 1's?)": the finished roll gains `w3decor: [{ n: 'grottoMouth', x: 160, b: 588, w: 320 }]` | 13/12/1 | not on main | RELEASE LINE: green on bea1966b's parent 304e5ab0 (`# tests 1 # pass 1 # fail 0`, logs/jobA/alone/w3.test-250-304e5ab0.txt) | OLD-FACT: bea1966b put 3-1's grotto mouth on its row as DATA, filled into proto.w3decor AFTER the world's finish (listed.ts withStartDecor; the lead's ruling 12-03, REL-0106 ruling 3); this assertion says the finish adds nothing | waits on the table ruling |
| 17 | tools/engine/paintcheck.test.ts:25 'a stage with 0 builds fails (an unlisted stage on 0 layouts)' | 'paintcheck: 200 builds of 1 stages ... PASS ... 3-1 ... 0 !== 1' | 3/2/1 in 121 s (the red test itself 0.8 s: NOT the 120 s child timeout REL-0106 named) | 3/3/0 EXIT 0 | KIT LINE | OLD-FACT: the test names 3-1 as 'an unlisted stage'; the kit LISTED 3-1, so `--stages 3-1 --layouts 0` builds its 100 listed seeds x 2 settings and passes instead of 'EMPTY: 3-1 had 0 builds' | waits on the table ruling (fix by property: an unlisted stage picked from the table, no id) |
| 18 | tools/engine/registrycheck.test.ts:15 'the shipped table passes the gate' | 3-1 'drawcheck' (limits.json lacks 3-1) + 3-1 'flown' (its row not judged) | 11/10/1 | MAIN_REG | KIT LINE | OLD-FACT for 'drawcheck' (FIXED on t-ready-31: 3-1 + 3-1-sky in limits.json; registrycheck --stage 3-1 on 36a7f1dff shows only 'flown'); 'flown' is ENG-DROP-a's (t-eng-dropair) + t-rel-0106-w3scope | drawcheck part FIXED; flown: not mine |
| 19 | tools/engine/libstage.test.ts:20 and :34 (the 'listed seeds clean' pair) | '3-1 seed 1: the beats its list replays' differ (the build now lays e.g. w3-31-sig-thorn-drop the list's plan does not) | 4/2/2 | MAIN_LIB | KIT LINE (known) | OLD-FACT: 3-1's proven list (seeds-3-1.ts) was recorded before the kit's 12-03 batch; the list REBUILD fixes it (REL-0106, the brief) | not mine (the list rebuild) |
TOOLLINE_ROWS

## Found, not mine
- tools/perf/run.mjs pins p.y = spot.y - height, but a gen2 player's y is his FEET (shots31at.mjs:3-5): every drawcheck scenario stands
  Pokey a body's height over his spot. Harmless to the counts; the sky scenario sets his feet on the lip itself.
