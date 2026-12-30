# When two lanes have merged each other: joining without git's garbled middle

`git merge-base --all HEAD <hash>` prints more than one commit when two lanes have taken each other's work both ways. Git then makes its own middle version, with conflict
marks inside it, and the clashes it shows cannot be read. What worked for ENG-W6LIGHTS' 6e2203ac2 on 12-23:

1. `git merge --abort`.
2. Make the middle by hand: `git merge-tree --write-tree <base 1> <base 2>`, settle its few files with `wordmerge.py`, write the tree back with a second index (`GIT_INDEX_FILE`).
3. `git commit-tree <that tree> -p HEAD`, then `git commit-tree <hash>^{tree} -p <the first>`, and `git cherry-pick -n` the second. Only what the lane really added is left to settle.
4. Write the lane's hash into MERGE_HEAD (`git rev-parse --git-path MERGE_HEAD`) and commit with `jc.sh`, so git knows the lane is in.
5. Check line by line that every line of (hash minus the middle) is in the result.

Also learned that night: a file merge cannot see a hook that is missing on the engine's side. DIRECT-59's halls had `holdsHim()`, the base's engine never asked for it, and types and
tests were green. After taking a piece by hand, compare its class with StagePiece's members.
