# Method: one tree that every lane joins
Last proven: 2026-12-24, t-eng-w6a, World 7 (0.10.24): 30 joins in one afternoon, one red found after the freeze. Owner of the last update: ENG-W6A.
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
8. Freeze: one hash, sent to everybody in one go, every check on that hash; the parts shared out over the free sessions.
## Pitfalls we already paid for
- 12-24: 46 test files picked by hand at 7-6's join missed `helpVoice.test.ts`; touched.ts names it. Found after the freeze, a second GitHub run paid for it.
- 12-24: 7-1's arcades were pushed while their test had been cut off by a limit of my own. It was green when it ran again; it might not have been.
- 12-24: a big branch fetched whole nearly filled the disk. Take one commit's change with `gh api repos/<repo>/compare/<base>...<hash>` and `git apply`.
- 12-24: a stopped test run went on by itself, because its queue (xargs) lived on. Stop the queue first, then the tests.
