# How REL-52 asks a release's head whether anything that is out has moved (12-30, on 0.10.31)

They name this container's scratch folder (`SP`): change it first. `.txt` files are run without the `.txt`.

| Tool | Asks | Learned with it |
|---|---|---|
| `split8.py` | GitHub's whole candidate run cut into 8 parts of equal time for 8 machines, and part 0 for the release lane. It names no hash: the tree it is started in says what there is, and a new line in gates.yml that no part has stops it by name. `plan`, `run N OUT` (goes on where it stopped), `add OUT...` | 1,542 answers in 33 to 50 minutes, while GitHub stood still for four hours |
| `onhash.sh <hash>` | everything below on one hash, one after another, one line each in `sum.txt`; 12 minutes | |
| `camAB.mts` + `camdiff.py` | the camera of a level step by step, played by hands or by thumbs from a seed, both ways up, on two trees | one term in engine.ts had moved the picture of 9-2 by 43 px and of 8-1 by 89, sideways; his own way did not differ, so the same-thumbs test was green |
| `samepics.mjs` + `picdiff.py` | the same picture from two trees: the page's clock is held, the dice are fixed, the game is stepped by hand. The same tree twice: 0.00 of 100 | the straight cut on 9-1's first screen. Take the old tree TWICE: 1-9, 8-10 and 4-4 throw dice before the level begins (a mushroom's color, a leaf) |
| `samePlay.mts` + `samecmp.py` | the same thumbs on two trees | one row of dice for all levels of a run: a new level before a guardian shifts his dice, and he "differs". Ask him alone |
| `goals.mts` | what each level asks for, both settings | 1-9 on Easy asked for 12 petals, not 21: it is a fight by its kind and counts petals. The lock had shown only "size" |
| `cpu11.mts` | the processor's own time to build 1-1 | buildcheck wavers on one machine by 100 ms; this does not |
| `lockall.ts` (tools/engine) | every stage built, part by part | when it names a level that should not move, print WHAT moved before calling it right |

**Learned on 0.10.31**
- A cap, a rule or a list written for one kind of level is asked of every level of that kind: print the number for all of them, before and after.
- A list of what a test spares is read against the words that allowed it, one by one, and the lead is asked for each.
- A background command here ends after 2 hours: every long list must go on where it stopped, slowest files first.
- When a time I gave no longer holds, look at once why, and say the new one with how it was reckoned (files counted, not their minutes: two hours wrong).
- The same commit on a second branch gets its own full run beside the first: a patch with `git am --committer-date-is-author-date` gives the same hash on another machine. So the next release was green before the one before it was merged.
