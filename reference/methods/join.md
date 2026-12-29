# Method: one tree that every lane joins
Last proven: 2026-12-25, t-eng-w6a, 0.10.25: 30 joins, the whole suite on two machines, one last full run, no red after the freeze. Owner of the last update: ENG-W6A.
## When to use it
Many lanes build one release at once, and one session holds the tree that ships.
## Steps
1. Take exact hashes, never a branch's tip. Read the change before the join: `git diff --stat HEAD...<hash>`, then the source lines.
2. `git merge-tree --write-tree HEAD <hash> | grep CONFLICT` says beforehand where it will clash.
3. Merge with your own message and `[skip ci]` in it (git's own words start a run). A clash: keep what both sides ask; where both wrote the same cure, the later one.
4. **Run the tests that `npx tsx tools/team/touched.ts <the head before the join>` names, not a list from memory.** Its last line names tests it cannot see: run those too.
5. Painted things: `tools/perf/thingsee.mjs` and the draw check on every level the join touched.
6. Push when the tests have ANSWERED. A run that a time limit cut off is no answer: long tests go in the background.
7. Tell the lead the hash, what ran on it, and what did not.
8. **Rehearse the next joins on a throwaway copy before their yes comes** (`git merge --no-commit`, or the patch with `git apply`): a clash is then found hours early, and the join itself takes minutes.
9. After every join write down the hash of the tree (`git rev-parse HEAD^{tree}`). With the list of steps anybody can build the same tree again and prove it.
10. What may have to come out again goes in as ONE commit (`git merge --squash`), and the tree without it is built and tested beside the other while the question is open.
11. Freeze: one hash, sent to everybody in one go, every check on that hash; the parts shared out over the free sessions.
## Pitfalls we already paid for
- 12-24: 46 test files picked by hand at 7-6's join missed `helpVoice.test.ts`; touched.ts names it. Found after the freeze, a second GitHub run paid for it.
- 12-24: 7-1's arcades were pushed while their test had been cut off by a limit of my own. It was green when it ran again; it might not have been.
- 12-24: a big branch fetched whole nearly filled the disk. Take one commit's change with `gh api repos/<repo>/compare/<base>...<hash>` and `git apply`.
- 12-24: a stopped test run went on by itself, because its queue (xargs) lived on. Stop the queue first, then the tests.
- 12-25: a long run started loose (setsid, nohup) does not keep the container awake, and died with it. Start it as a tracked background task.
- 12-25: "chunkcheck green" was sent to the lead in the same breath as the check, and the check had failed. A message goes out after the answer, never beside it.
- 12-25: a picture made by many hands is looked at over a bright colour nobody painted with: holes in it show at once (the monkeys' hands, the coati's legs).
- 12-25: two lanes had cured one fault in two ways, in different lines of one file; git joined both without a word, and one cure forbade what the other allowed. Where two changes meet in ONE file, read the joined file, not only the conflicts.
- 12-25: the lists of files were to be recorded "by adding only", so that nothing got lost. It would have kept for good what a join had just taken out. Record afresh, and name what went, one by one.
- 12-25: what may have to come out alone gets its own full run after the run of everything else: a red in it is its own, and nobody guesses.
- 12-26: 0.10.27: help for who has just failed (one lane) and "a tip goes when he is set down elsewhere" (another) were each green, and so was every test of the joined tree; on the page her help stood for 0.0 s. When a join touches the same queue, clock or list as an earlier one of the same release, take the PROMISE of each in a sentence and see it on the page of the joined tree (`tools/testlink/fallTwice.mjs` for this one). REL-52 found it, by trying the line What's New was about to say.
- 12-26: two working trees on one branch name: my commits moved the branch, the other folder kept its old files and looked like 1,109 changes. Work detached and push `HEAD:refs/heads/<branch>`; never commit a "change" before knowing whose it is.
- 12-26: 0.10.27's first full run was red on one old list (a rolled level made by hand still named in `w8Game.test.ts`): 45 minutes. touched.ts had named that file; I had stopped that long run "since GitHub answers it anyway" and run 115 files of my own choice. When a level changes from rolled to hand-made: `git grep -l "<level>" -- '*.test.*'` and run every file it names (5 files, 5 minutes) before the freeze. And a test that lists levels asks the registry (`DIRECT_LEVELS`), never a list kept by hand.
- 12-26: 0.10.28's first full run was red four times, each known in minutes once somebody asked: (1) a cure in the engine for every level (`git diff --stat <last release> <tree> -- src/game/engine.ts src/game/lift.ts src/game/physics.ts` is not empty) moves 1-1's recorded test players: replay the record (`tools/inspect/tierBots.test.ts`, 9 minutes) BEFORE the freeze; a run that moved is proven by taking the one change out, then the record is taken again; (2) `timecheck` and `roadmapcheck` need the whole history: whoever has a full clone runs them on the tree, pushed with `[skip ci]`, before the push that starts a run; (3) when levels turn hand-made, the first level still rolled is another one, and tests that read "the first" read a new one; (4) `node tools/perf/filelist.mjs <dist> --walk` (6 minutes) on the frozen tree, every time: a new picture in a folder every level loads (`pickups/`) belongs on every level's list. So the order before a push that starts a run: build, chunkcheck, walk, tierBots if the engine moved, the full clone's quick gates; then push.
