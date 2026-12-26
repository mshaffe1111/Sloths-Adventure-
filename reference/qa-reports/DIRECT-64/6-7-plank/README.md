# 6-7: he stood between two walls for good (DIRECT-64, 12-24)

Main 406ed7d66. The mill, above the first raft: he walks off the right end of the board (x 5,416 to 5,498, y 1,230), the channel begins 70 px on; he fell 270 px on to dry ground between the lock's post and the channel's wall and never came out. Normal and Easy, upright and sideways, by key presses, all wheels turned (before.jpg). No life lost.

THE CURE, 1d175cce94af331a1c225e4eec78f2d29f5a590f, one commit straight on main 406ed7d663e88ba3d04d0516be646e91fecf8f25: one plank, x 5,498 to 5,568, 90 px under the board: one hop back up, to either side (after.jpg). To take it:

    git fetch -q origin t-direct-64 && git show FETCH_HEAD:reference/qa-reports/DIRECT-64/6-7-plank/6-7.bundle > /tmp/6-7.bundle && git fetch -q /tmp/6-7.bundle d64-6-7 && git cherry-pick FETCH_HEAD    (or git merge)

- CHECKED: directLevel67.test.ts 15 of 15; its new test (24 minutes of wild play from down there, out every time, both settings) is red on main's 6-7 and green here; tsc; paintcheck 6-7; lockall: 101 of 102 stages as they were, only 6-7 moved; in 6-7 one platform more on each setting, nothing else; stuckcheck 6-7; the page, 4 of 4: back up by himself.
- NOT RUN: the wide tests, drawcheck, clipcheck; by thumbs on glass.
- Tried first and dropped: the board right up to the channel. Without the hop he is through faster, and "The sealed note" was read whole in 6 of 8 plays (it wants 7).
- The second channel (x 10,572 to 10,646) has the same gap and is no trap: there are 220 px of room under it, he walks out to the gray and is put back at a flag.
