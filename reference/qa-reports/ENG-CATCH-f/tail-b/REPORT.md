# TAIL-CATCH-b: frozen gates on 1b289d86f (shards 4-6, the CI tool line, tierBots)

Started 11:55 AM ET Sat 11-28 (`TZ=America/New_York date`); branch t-eng-catch-tail-b off d8b8a1073. Gates only: no code written, nothing landed.

## Frozen tree
`git worktree add --detach /home/user/frozen-1b289 1b289d86f` (HEAD 1b289d86f890ed3699ec532fa2bd4f3d1c4c71a9), node_modules linked from
`npm ci --legacy-peer-deps` (exit 0; package.json/package-lock.json identical d8b8a1073 vs 1b289d86f), then
`chattr -R +i src tools && chattr -i src/game/gen2/proven`. Write refused: `src/zz_probe.txt: Operation not permitted`,
`tools/README.md: Operation not permitted`; `src/game/gen2/proven` writable (touch + rm ok).

## Results (one at a time, on the frozen tree)
1. Suite shards (deploy.yml:38 word for word, `--test-shard=i/6`):
   - **4/6 GREEN**: tests 685, pass 685, fail 0, cancelled 0 (260.6 s). shard-4-of-6.txt
   - **5/6 GREEN**: tests 725, pass 725, fail 0, cancelled 0 (238.7 s). shard-5-of-6.txt
   - **6/6 GREEN**: tests 621, pass 619, fail 0, cancelled 0, todo 2 (792.5 s). shard-6-of-6.txt. The two `not ok` are marked `# TODO`
     (R-165.312 w1Arc19.test.ts:191, the flag placer; 4-3 real-engine pickup). src/game/w1Overhang.test.ts alone ran about 8 min of it.
2. CI tool line (gates.yml:157 word for word): started 12:20 PM ET inside the box, ended 12:25 PM ET. **GREEN**: tests 355, pass 354,
   fail 0, cancelled 0, todo 1 (296.9 s). The one `not ok` is marked `# TODO` (chase bots, OPEN: the CHILD bot on Normal reaches the fork
   on 2 or more of 3 seeds, measured 1 of 3, ENG-B4). ci-tool-line.txt
3. tierBots: started 12:25 PM ET on the lead's word (past the box); result below / tierBots.txt.

## EXACT NEXT STEP
(written 12:21 PM ET Sat 11-28, by `TZ=America/New_York date`)
- The CI tool line is running on the frozen tree; when it ends, record its counts line here and in ci-tool-line.txt, push, and message the lead.
- Then tierBots (`npx tsx --test tools/inspect/tierBots.test.ts`, about 4 min) on the same frozen tree /home/user/frozen-1b289 at
  1b289d86f, if the lead says to run it past the box; else the next box runs it there first.
- Remove the tree only after `chattr -R -i /home/user/frozen-1b289/src /home/user/frozen-1b289/tools`.
- UPDATE (12:21 PM ET): the lead's word: run tierBots right after the tool line on the same frozen tree, past the box; then push, message, stop.
