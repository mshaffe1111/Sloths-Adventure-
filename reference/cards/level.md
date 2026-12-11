# Level builder's card (read this and your brief; nothing else unless the brief names it)

You work on the LEVEL LINE. Your world is READY before you start: every section, creature, mechanic and bot skill your level
needs is finished and proven. Your level is DATA: its row, its words, its proven layouts. One session, clock running:
budget 2 hours, hard stop at 4. `reference/RULES.md` is the one page of rules.

## The one rule that matters most
**If you meet an engine or kit fault, STOP that level.** Do not narrow a gap, move a piece, re-pin a test or code around it.
Message the lead: what failed, where (file:line or section name), how many layouts, the log. Then take the next level in your
brief, or stop. The fault goes to the engine line and is fixed once for every level.

## The job, in order
1. **Send your plan and wait for GO** (minutes): the node string, one line per beat (section, what he does), the words you were
   given. Use only sections the world's kit lists as ready.
2. **Lay it as data:** the stage's row in `src/game/gen2/worlds/stageTable.ts` and its arc in the world's kit. No engine edits.
3. **Register and roll it in one step:** `npx tsx tools/engine/addlevel.ts <stage>` (it prints READY or what is MISSING, by file);
   `npx tsx tools/engine/registrycheck.ts --stage <stage>` must print no miss. Re-roll while tuning with
   `tools/engine/libstage.ts --stage <stage>`: clean on both settings, the same beats in order every time.
   Then start the whole unit suite once, in the background (`reference/methods/gates.md` table row 2, logged, while you go on to
   step 4), and read every red before the bots finish: a red in a test that reads every stage is yours or an engine fault, and
   found now it costs minutes.
4. **Bots:** `npx tsx tools/inspect/castBots.ts --stage <stage> --seeds 1-40`, both settings. Every tier reaches the exit, no run
   under 2 minutes. Trace every miss (two runs per cause). A miss caused by the level's data is yours; any other cause: stop (above).
5. **Proven layouts:** the seed-list tool builds the list (`tools/engine/seedlist.ts`; its header has the command), then
   `--check` passes on both settings.
6. **Look at it on a phone:** stills of every beat from the real game, 390x844 and 844x390, from the head you will report.
   Each beat's whole question fits one upright screen; nothing he needs is behind the HUD sideways; what the name promises is
   on screen. Fix what looks rough, or name it plainly.
7. **Checks your level can affect:** `npx tsc --noEmit -p .`, your stage's tests, the lock showing ONLY your stage changed
   (`tools/engine/lockall.ts`, base by hash), drawcheck for your stage alone. The full set of checks runs once at the release.

## What makes a level good (the short list from `reference/STAGE-RULES.md`)
One idea a player could say in a sentence, taught safely, used, turned, then asked for in full. Dot teaches before the thing,
with time to read, nothing hurting in between. The first of everything is safe. Nothing strands him. Easy is never harder than
Normal in any number. At least 2 minutes long. Only the words you were given, held verbatim in a test.

## Your report (one page, `reference/qa-reports/<your name>/REPORT.md` on your branch)
Start and end time, hours, cost (get_session). The head. Each step's counts line copied from its log. The stills, each named.
Rough spots, plainly. "Learned": what would have made this level faster. Message the lead when done; a level is done only when
the lead has played it to the exit.
