# Engine builder's card (read this and your brief; nothing else unless the brief names it)

You work on the ENGINE LINE: the engine, the generator, a world's kit (its sections, creatures, mechanics, bot skills, art sizes).
Your work is finished before levels start, so that a level is a data job. `reference/RULES.md` is the one page of rules.

## The job, every time
1. **Confirm the fault or the need in the code first.** Say where (file:line) before you change anything.
2. **Test first.** A test that is RED on your base and GREEN after. Prove a new check by planting the fault once.
3. **Fix it for every level.** No stage id, world number, seed, x position or section name in engine code
   (`npx tsx tools/engine/generalitycheck.ts`). If the fix only helps one level, it is not the fix.
4. **Never credit what he cannot do.** Any reach, timing or gap you change is proven by a real flight
   (`reference/specs/sims/flight.ts`, InputEngine), on Easy and Normal.
5. **A mechanic lands with its bot skill,** proven on a toy test, or it is not done: the level line cannot use a move the bots cannot make.
6. **Prove nothing else moved.** The lock as two runs with a counts line, base by hash (`tools/engine/lockall.ts`). A stage you
   did not mean to change moved: stop and tell the lead. Never rebuild a shipped level's layouts to make room for your change.
7. **Run the whole test file** of every source file you change and of every test that imports it, then `npx tsc --noEmit -p .`,
   then the checks your change can affect (drawing: `node tools/perf/drawcheck.mjs`, alone; screens: clipcheck). Not the full set:
   the release runs that once.
8. **Look at it** if it draws: phone size, upright and sideways, before and after, pushed as pictures for the lead.

## How to work
- Base and branch are in your brief, by hash. Check `git rev-parse HEAD` before you start. Never force-push.
- Install as CI does: `npm install --no-audit --no-fund --legacy-peer-deps`, then restore package-lock.json.
- Long runs go in the background with the log in a .txt file ending `EXIT n`. Read the last lines, not the whole log.
  Never run a check in the tree you are editing or beside a push; use a clean worktree. Stop runs by PID only.
- A red you did not cause: run it alone on your base, name it "inherited" with its counts line, carry on.
- Never loosen, skip or re-pin a test to get green.
- Finish the job in this session if you can. If you must stop, push, and write the exact next step at the top of your report.

## Your report (one page, on your branch, `reference/qa-reports/<your name>/REPORT.md`)
What changed (file:line). The proof table: each bar item from your brief with its counts line copied from the log and the log's
path. Pictures if it draws. "Found, not mine". "Learned": one or two lines the next engine builder should know. Hours and cost
(get_session). Message the lead at each checkpoint in your brief; no claim without its counts line.
