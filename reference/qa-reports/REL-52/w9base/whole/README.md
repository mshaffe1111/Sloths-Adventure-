# The whole test list in four parts (the lead, 12-29)

1,499 test files (CI's own list; tools/validate's two, which CI does not run, are left out). Part 4 is REL-52's; parts 1 to 3 may be run by anybody on the exact tree REL-52 names. Nothing in the tree is changed, nothing cured: the reds go to REL-52.

    git fetch origin release-0.10.20 t-eng-w9fire t-eng-w5g t-eng-w5d t-eng-w6leaf
    git show FETCH_HEAD:reference/qa-reports/REL-52/w9base/w9next14.bundle > /tmp/tree.bundle   # (FETCH_HEAD: the first one named, release-0.10.20)
    git fetch /tmp/tree.bundle w9next14 && git worktree add --detach /tmp/whole FETCH_HEAD       # it says a commit is missing? then first: git bundle verify /tmp/tree.bundle (names what it stands on), git fetch --depth=1 origin <those> (3 seconds; ENG-W5JOIN)
    git -C /tmp/whole rev-parse HEAD                                                            # must be the hash REL-52 named
    ln -s "$(git rev-parse --show-toplevel)/node_modules" /tmp/whole/node_modules
    for f in wholepart.sh part-N.txt; do git show origin/release-0.10.20:reference/qa-reports/REL-52/w9base/whole/$f > /tmp/$f; done; chmod +x /tmp/wholepart.sh
    cd /tmp/whole && /tmp/wholepart.sh /tmp/part-N.txt /tmp/whole-out 4

It runs about 1.6 hours on four cores, longest files first, and goes on where it stopped when it is started again (a background command has a limit of 2 hours). The last line counts files asked, answered and red; under it every red with its first lines.
What is known red on w9next14: `src/game/w9Hooks.test.ts` (4 of 10 there, REL-52's own unfinished tests; since cured, 12 of 12, on w9next14b).
