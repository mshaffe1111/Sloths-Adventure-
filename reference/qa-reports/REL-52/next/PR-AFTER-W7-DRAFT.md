**DRAFT (REL-52, 12-25). The lead opens the pull request, not I. OPEN: the version number and What's New (the lead's), the frozen commit, GitHub's run, every row marked "open". More joins may come today.**

**Candidate:** `t-eng-w6a`, OPEN. Built on 0.10.24 (PR #101, main `3de665660b4a00b3aa6b3e8981693a67f6aa3e8f`).
**Merging:** please use **"Create a merge commit"** (the other two buttons would stop the live site from publishing).

## What a player gets
- **The thumbs.** A lazy flick is a jump even when the other thumb lands before it is decided, and that thumb's push is not forgotten when the first one lifts. (ENG-STEPFOOT; one commit, so it can be taken out alone.)
- **The next level's files are fetched before he needs them,** so a level starts sooner on a slow line. On the website the offline store, which on a first visit brings the whole game, steps aside meanwhile and goes on by itself; the Android app has no such store. (DIRECT-63. HELD until its own suite and draw check are through: the lead's word.)
- **The story pictures, all worlds:** no flat drawn pieces over the paintings any more (webs, a blue band, a cone, leaf strands, a second moon); held upright each painting is at its right size. The ending: the collars and the reunion in World 10's own light, home stands at home, tea at four at the Queen's table with the General in the chair, Meeca with her scarf, the snail, the squirrels and their sign, Dot white with flour.
- **World 7, what 0.10.24 left open:**
  - 7-1: the last gate's stone runs up out of the picture, no end of it in the open sky.
  - 7-2: on the second wall one stone stands 60 px nearer the wall; a child no longer flies over it and falls a whole storey.
  - 7-4: the slide's stutter: its dark scene is drawn smaller while it rushes, whole at its start, under a pause and at its end; and its pictures are made ready under the title card, not in his first second.
  - 7-6: a fresh push up under a roof he dug himself takes him along it; the two plants at x 4,167 and 13,795 stand on their ground; the fall of the hall is lighter to draw.
  - 7-9: its halls and the great face's walls are kept ready in squares, so the picture stutters less.
  - Words: the last doors say their whole sentence; five start cards and 7-5's end card say what the level is; the eleventh chair is named.
  - Short carved slabs and long carved ledges have pictures of their own length, no carving pressed or pulled. The stone sentry's edge and spear are smooth.
- **Painted plants and flowers whole again,** in every world that has them: no scraps of a neighbour, no leaf cut straight at the top.
- **World 4's monkeys** have whole bellies, hands, feet, ears and tongues in all thirteen poses; one saw the forest through them.
- **4-9 on Easy:** nobody can get on to a door's walls any more, and so not into the shaft nobody could leave. (Live since before 0.10.24.)

## For us
- CI runs the tests in twelve parts, and the two longest test files are cut into five by whole tests: names and count the same (42 and 13); every one of the 1,315 files runs once (CHECKED, `tools/team/shardproof.sh`). A run should take about 37 minutes, not 52.
- One stray row of paint out of World 8's middle sky; no level that is live shows it.

## Known, and left for later
OPEN: to be filled from the last read. Not in this release: the held thumb (DIRECT-59; the lead's word, 12-25); World 8; World 7's old generator (about 2,650 lines) goes out after this release.

## The checks
| Check | On | By | Result |
|---|---|---|---|
| The tree rebuilt from 0.10.24's head with the lead's page alone, by a second pair of hands | tree `d6592bd96d95263bceca028b3b7c03700c8fceba` (joins 1 to 22) | REL-52 | every proof on the page the same, the end tree the same to the last byte (CHECKED) |
| Every join read a second time | `2e7166076` (joins 1 to 25; later ones OPEN) | REL-52 | no line of either side lost, no test file deleted, none skipped, no known list grew; six test lines were replaced, each read, none looser (CHECKED) |
| Types, generality, known lists, picture sizes, times | `2e7166076` | REL-52 | pass (CHECKED) |
| The whole test suite, on two machines | OPEN | ENG-W6A, REL-52 | OPEN |
| GitHub's run of the frozen commit | OPEN | GitHub | OPEN |
| The layout lock against 0.10.24 | OPEN | OPEN | OPEN |
| Draw, paint, green, slot, clip and keyboard checks | OPEN | OPEN | OPEN |
| Played by touch | OPEN | the lead | OPEN |

## Play Store §6
| # | Item | Proof |
|---|---|---|
| 1, 2 | Insets; Back on a new screen | OPEN |
| 3, 4 | Nothing sent, nothing loaded from the web | OPEN: the store build again; the offline store's new helper file (`src/sw-line.js`) must be in the web build only |
| 5 | Sound stops in the background | OPEN |
| 6 | Leaving, coming back and rotating keep the place | OPEN |
| 7 | No dead ends | OPEN |
| 8 | Saves survive | OPEN: a finished 0.10.24 save |
