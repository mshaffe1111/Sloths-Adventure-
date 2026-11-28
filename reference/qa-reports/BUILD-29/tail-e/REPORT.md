# TAIL-29e: 2-9's seed lists 2-4 and 2-5 on the frozen candidate (stamped Sat 11/28 12:39 PM ET)

**Verdict: GREEN. 2-4 PASS, 2-5 PASS. No code was written, nothing landed.**

## Tree
- Frozen detached worktree at a2d3a384b1bbf5f126fbcdf9244b4b602b06e9be (`/home/user/frz-e`), node_modules linked from the main checkout
  (package.json and package-lock.json are identical between ffed6234f and a2d3a384b).
- `chattr -R +i src tools`, then `chattr -R -i src/game/gen2/proven`. Proof: writing `src/game/x.ts` and `tools/x.mjs` was refused with
  "Operation not permitted", and a touch/rm in `src/game/gen2/proven` worked. `git status` was clean after both runs.
- Art branches fetched the way deploy.yml:37 does (art-director, art-raw-2026-11-07).

## Runs (one at a time, `npx tsx tools/engine/seedlist.ts <stage> --check`; logs in this folder as .txt, since .gitignore drops *.log)
| list | start-end (ET) | verdict | counts line |
|---|---|---|---|
| 2-4 | 12:29:01-12:38:35 (cold tsx compile) | PASS | the verdicts refuse 0 of 100 listed seeds; PASS (100 seeds, each clean on both settings) |
| 2-5 | 12:38:35-12:39:00 | PASS | the verdicts refuse 0 of 100 listed seeds; PASS (100 seeds, each clean on both settings) |

**2-3 was not run here:** the lead said by message that it already passed in TAIL-29d (0 of 100 refused) on the same frozen code. The run I had started
was stopped at the cold compile before it gave a verdict.

No red, so no list was re-run on main 49fdc8cb6.

## Method update
- What worked: the lead's pace note held. The first list paid the cold compile (about 9.5 min), and the next took 25 s. Packing the lists
  into one background loop that logs each start, exit code and end time to runs.log gives a timestamped record without any typed times.
- What failed: the wait loop I first wrote ran `tail` on a log that did not exist yet, so a check exited 1 while the run was healthy.
  Fix: in wait loops, tail only the files that exist (`ls` first, or `tail ... 2>/dev/null; true`).

## Lessons applied
D30 (every time pasted from `date`, never typed), D52/D119 (no heredoc in a commit chain; this file was written with the file tool),
D111 (the 28-minute box: finished inside it), D113 (no foreground wait: every wait a background `until` capped at 2 min), D115 (runs only on a
chattr-frozen tree, proven/ thawed), law 3 (counts copied from the logs), law 5 (no check skipped: 2-3 was dropped on the lead's word only, because
it had already passed).

## EXACT NEXT STEP
None for tail-e. The lead merges these counts into BUILD-29's record.
