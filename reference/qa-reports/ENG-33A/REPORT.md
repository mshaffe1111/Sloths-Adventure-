# ENG-33A: the glowworm thread (K3) and the amber eye pair (K4). Written 10:06 AM ET, Sat 12-05 (from `date`).

**EXACT NEXT STEP (the lead):** merge `t-eng-33a` (code final at d5e744460; head 1f0b5ec88 adds only the gate list, stills and this page) beside
ENG-33B. Expect small hunks in engine.ts (my ONE line, the `'glow'` draw after the dark veil), pieces/index.ts (put 33B's `gait` BEFORE
`THREAD_PIECE`), direct/lay.ts, stageGenerator.ts, App.tsx, firsttimer.ts. Then ART-33 paints the thread (a 24 px strip that tiles, a 12 px
knot; dark / lit / gold) and the eyes' half and shut frames with the cut's dark rim cleaned.
The 149-file importer batch on d97172f06 ended after this page was first written: tests 1533, pass 1518, fail 12, todo 3. All 12 fails
are inherited (below: the same on the base). The 47 files that import what changed after d97172f06, on the final code: 412 tests, 411
pass, 0 fail, 1 todo.

## What 3-3's builder writes (data only, in a direct level's beat: src/game/direct/lay.ts)
- `threads: [{ x, top, bottom, look: 'dark'|'lit'|'gold', knots?, climb?, beat?: { foot: '<name>' } | { clock: '<id>' }, fuse?, to?, needsLight?, hang? }]`
- `fuses: [{ id, x, y, speed, easy?, on: 'start' | 'cue' | { near, still? } }]`; another piece lights a 'cue' fuse with `lightFuse(stage, id)` (thread.ts).
- `eyes: [{ x, y, pose?, every?, offset?, appear?, leave?: { near, dx, dy?, secs? }, depth?, w? }]`, and `clocks: [ClockDef]` on the layout.
- Lay rules it will meet (each refused in words): a thread on a fuse or clock the stage lacks; `needsLight` on anything but a dark, climbed, fused thread.
- Place the eyes over OPEN, DARK backdrop: the cut carries a dark patch whose rim shows on a lit wall (ART-33 cleans it), and the pair
  drifts up to (1 - depth) x half a screen either side of its x.

## What changed (file:line), all on the piece hook
- **K3** src/game/thread.ts (model: looks, swing, fuse, the lay's checks), threadArt.ts (code-drawn, 22 px wide with its glow = a quarter
  of Pokey), pieces/threadPiece.ts, pieces/darkLights.ts (a lit thread's own light in the dark), **footBeat.ts** (the handed beat, the
  lead's 8 fields; 33B writes it, the thread and frogs read it, nobody imports the other).
- **K4** src/game/eyes.ts, pieces/eyesPiece.ts: picture on 'under' (behind every floor), the two amber eyes alone on the new **'glow'**
  layer, over the dark, lighting nothing. Far back: 24 px wide (a third of the catalog's near size), scrolls at half his ground's speed.
- Shared files, one small hunk each: engine.ts:8309 (the 'glow' draw, 2 lines), stagePiece.types.ts:29 ('glow'), pieces/index.ts:26,
  direct/lay.ts (threads, fuses, eyes, clocks), stageGenerator.ts:132 and :2934, types.ts (Vine.wakes), levelCheck.ts:625, App.tsx (the dev
  fixture), tools/inspect/firsttimer.ts (THREAD_SKILL.fuseWait, 28 lines), tools/engine/generalitycheck.ts (my 7 files under the gate).
- Toy row: src/game/threadFixtureStage.ts, dev stage **3-96** (`window.__play('3-96')`, `?fixture=thread`). Stills tool: tools/engine/threadshoot.mjs.

## The proof (CHECKED by me; logs in reference/qa-reports/ENG-33A/logs/)
| Bar item | Counts line, copied from the log | Log |
|---|---|---|
| Swing on a handed CLOCK, both settings | walk frames moving 156/156, stop frames dead still 203/203, peak 0.072 rad | thread-eyes-pieceHook.txt |
| Swing on FOOTFALLS (stops 1.4 / 3.0 / 2.0 s), both settings | walk frames moving 120/120, stop frames dead still 165/165 | same |
| The beat's weight and stop | half-step 0.036 / step 0.072 / stamp 0.144 rad; dead still 0.37 s after the walker said it stopped (0.90 s at most with no word) | same |
| Climbed through the InputEngine, Easy and Normal | 260 px in 1.33 s, on the ledge true (both) | same |
| Fuse at its set speed | Normal 150 px/s: lit whole at 1.57 / 2.37 / 3.40 s (dist/speed 1.56 / 2.36 / 3.38); Easy 187.5 px/s: 1.27 / 1.90 / 2.73 s | same |
| Bots climb it, both settings | KID and ADULT x Normal, Easy: shrine, rescues 0, stuck 0 | same |
| Bots WAIT behind the front (slow fuse) | waited 11.1 s (332 frames, 0 in the air), rescues 0, stuck 0; PLANT skill off: 269 frames in the air, stuck 1 | same |
| Eyes open / half / shut, blink | frames open 325 / half 20 / shut 15; blinks 5 of 5 | same |
| Eyes appear, slide away, gone | frames hidden 78 / there 68 / leaving 33 / gone 181 | same |
| Eyes: no hit box | adult bot: 527 frames (Normal), 507 (Easy) compared with the pairs and with none: the same run | same |
| Tests, final code | thread.test.ts + eyes.test.ts + pieceHook.test.ts: tests 33, pass 33, fail 0 | same |
| Red on base eeab43867 | both new files: tests 2, pass 0 (the modules are not there) | red-on-base.txt |
| Importers, final code d5e744460 (47 files) | tests 412, pass 411, fail 0, todo 1 | tests-final-47-files.txt |
| Importers, d97172f06 (149 files: firsttimer, levelCheck, zones, lay, pieces, the bot harnesses) | tests 1533, pass 1518, fail 12 (all inherited), todo 3 | tests-batch-149-files-d97172f06.txt |
| generalitycheck | 82 engine files, 26 literals, 26 known: PASS (PLANT: a stage id in thread.ts: 27 literals, FAIL) | generality.txt |
| Lock run 1, base eeab43867 | lock: wrote 3264 builds of 102 stages | lock-run1-base.txt |
| Lock run 2, final code d5e744460 | lock: 102/102 stages unchanged (CHANGED 0) | lock-run2-final.txt |
| drawcheck on 3-96, d5e744460, clean worktree | played 2 of 2 asked (scenario x orientation): PASS. Worst: fillStrokeCalls 739 of 1800, drawImageCalls 101 of 400, gradients 0, clips 0 | drawcheck-3-96.txt |
| tsc | `npx tsc --noEmit -p .`: no output, exit 0 | (run at each commit) |
Planted once each: the bot's wait (skill off), the level check (`wakes` removed: "not reachable"), the 'glow' layer (moved before the veil),
the lay's refusals (each in words), the generality gate (a stage id in thread.ts).

## Pictures (phone size, the real page, a fake clock stepped frame by frame): reference/qa-reports/ENG-33A/pics/
Upright and sideways of each: 1 threads still (dark, lit, gold), 2 swinging, 2b flash (FORCED: the toy's clock never rumbles),
3 eyes half, 4 eyes shut, 5-6 the climb, 7-10 the fuse before / front / lit (and Easy upright), 11 eyes open, 12 eyes sliding away.
pics/eyes-before/ = the eyes as the lead sent them back (on his plane, head-sized).

## Polish check (I looked at every still at phone size)
- Thread: reads as a glowing strand of glowworms; its top fades in out of the dark, never a cut line. Held, it hangs straight to his paws.
- Eyes: two small amber eyes far back, lighting nothing. ROUGH, named: where the backdrop behind is lit, the cut's dark patch shows as a
  dark smudge (4-eyes-shut-upright). In the dark it is unseen. ART-33's job, by the lead's ruling; not painted over in code.
- The toy's threads hang from no roof (the toy has none): a level ties them under a root or cap.

## Found, not mine
- INHERITED reds, the same on base eeab43867 (inherited-reds-on-base.txt: tests 46, pass 36, fail 9, todo 1; darkBots-on-base.txt: tests 40,
  pass 37, fail 3): gen2/darkBots.test.ts 3, gen2/lureBots.test.ts 6, gen2/worlds/w1Chain.test.ts 1, stageQuality.test.ts 2;
  w4RealReach.test.ts 1 is a TODO. darkBots.test.ts took 25.6 min on the base (machine busy with my other runs).
- engine.ts:4926 reads `p.climbingVineId`, which nothing ever sets (types.ts:133): moss cover on a CLIMB can never apply. Not touched.
- The catalog row w3-props#catEyes says "ready (packed, never drawn)": it was already drawn at engine.ts:8872, and now by K4.

## Learned
- Read the lead's queue between every step. Five notes sat 55 minutes while I worked; 33B waited on one. A long foreground wait hides them.
- Never edit a source file while a dev-server run (stills, drawcheck) is going in that tree: the hot reload killed one stills run.
- A piece cannot draw over the dark without the 'glow' layer; a hole in the veil lights the wall behind and drifts 8 px (zoneArt.ts:730).

## Hours and cost
Clock 8:34 AM to 10:06 AM ET, Sat 12-05: about 1.5 h of the 3.5 h budget. get_session gives no cost figure; at the lead's 6-20 an hour that is about
$24-30 (a GUESS, not read from anything).
