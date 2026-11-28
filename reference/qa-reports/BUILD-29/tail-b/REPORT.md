# TAIL-29b: seed lists and tierBots on frozen a2d3a384b (gates only, no code)

Branch t-build-29-tail-b from ffed6234f. Start 12:09 PM ET.

Frozen tree: `git worktree add --detach /home/user/wt-tailb a2d3a384b`; `npm ci --legacy-peer-deps` there (tracked background, EXIT 0;
package.json and package-lock.json identical between ffed6234f and a2d3a384b); art branches fetched as deploy.yml:37 does;
`chattr -R +i src tools; chattr -i src/game/gen2/proven`. Proof: `echo x > src/zz` and `echo x > tools/zz` both "Operation not
permitted"; a write in src/game/gen2/proven succeeded and was removed.
Lists (`npx tsx tools/engine/registrycheck.ts --lists` on the frozen tree, lists.txt): 1-1..1-9, 2-1..2-7, 2-9 (17).

## Scope changes (the lead, by message)

1. Once 1-1 was running: run 1-1..1-9 then tierBots; TAIL-29d took 2-1..2-7 and 2-9. No 2-x list had started here.
2. During 1-6: run 1-1..1-4 then tierBots; TAIL-29g took 1-5..1-9. 1-5 had already finished here (kept, below). 1-6 was stopped
   after about 2 minutes with no result (its partial log removed; progress.txt records the stop).

## Results (one at a time; each log in this folder; progress.txt has every start and end)

| gate | verdict | counts | time |
|---|---|---|---|
| seedlist 1-1 --check | PASS, exit 0 | 161 seeds, 0 of 161 refused, each clean on both settings | 4.5 min |
| seedlist 1-2 --check | PASS, exit 0 | 100 seeds, 0 of 100 refused | 1.4 min |
| seedlist 1-3 --check | PASS, exit 0 | 100 seeds, 0 of 100 refused | 0.7 min |
| seedlist 1-4 --check | PASS, exit 0 | 100 seeds, 0 of 100 refused | 3.0 min |
| seedlist 1-5 --check | PASS, exit 0 | 150 seeds, 0 of 150 refused | 2.5 min |
| tierBots.test.ts | TIERBOTS_VERDICT | TIERBOTS_COUNTS | TIERBOTS_TIME |

No red, so nothing was run alone on main 49fdc8cb6.

## Notes

- gates.md row 8 says "about 2 min a list here"; on this 4-core container the lists took 0.7 to 4.5 min (mean 2.4 min over five),
  so 17 lists one at a time is about 40 minutes, more than one 28-minute box. That is why the lead split the lists.
- gates.md row 8 also says a list "under 300" fails; the code's floor is `SEED_LIST_MIN = 100` (src/game/gen2/seedList.ts:29,
  checked by seedlist.ts --check, line 8), and 300 is only the default `--count` when writing a list (seedlist.ts:7). So the
  100-seed lists pass correctly. gates.md row 8 is stale on the floor and on the time. I'm reporting this, not editing it (this task changes no docs).

## EXACT NEXT STEP

NEXT_STEP
