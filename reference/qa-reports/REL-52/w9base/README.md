# The base of 0.10.30: World 9's one tree (12-28, 1:51 PM ET)

**It is this branch, release-0.10.20.** In it: main 4b212821e69bde67614bc859b47349aa5072edbd (0.10.29), the rock's edge (ENG-BOTS2), 9-4 and 9-8 in their real places, 9-1 and 9-3 as toys till they are handed over. A lane that wants to try itself on it: `git fetch origin release-0.10.20 && git merge -m "World 9's one tree [skip ci]" FETCH_HEAD`; nobody has to, REL-52 joins.

| Level | Lane | Inside | State |
|---|---|---|---|
| 9-1 | t-eng-w6leaf | 5054edd07c3ef5495d664df9b6bede0067ef0c89 | toy; what it owes is below |
| 9-3 | t-eng-w9fire | 3594f9e271ec278eae117f978fc694d95fb8a5a8 | toy; what it owes is below |
| 9-4 | t-eng-w9fire | the same, with their join patch | in its place; its newest comes with 9-3's last hash |
| 9-8 | t-eng-w5d | 54336bcc9cc922f70073945b969f3237205aefa4 | in its place; its layout is being changed, taken again at the lead's hash |

**The vine change is IN since 12-28, 2:29 PM ET** (ENG-W5D's 3d1076148: between two vines the nearer one, or the one he faces; for the whole game; the lead's yes). Played by touch in 1-4, 1-10, 3-7 and 10-2, before and now, 80 flicks (t-eng-w5d dc26a42756675efae347eab136ac1950f652e1be, REPORT.md 12-28): only 1-4 takes another vine, the one he faces. On this base, with it: 1-1's recorded plays 9 of 9 (all replay), vineFeel, vineField, vinePair, vineSnake, ropeCatch, camRepick, w5Lips, levels, mossSlide and the tower and picture tests, no red. READ-2's find on 9-8 is closed with it.

## What met, and the cure

| # | Where | What met | The cure, in the tree |
|---|---|---|---|
| 1 | pieces/index.ts | 9-1 and 9-4 each enter HEAT_PIECE, in two places: git keeps both, the heat ran twice and slowed him twice (heatGround and stick tests red; green on each lane alone) | entered once, before the ember branch; w5Joined.test.ts asks it of every piece |
| 2 | stickInsectPiece.ts, stickPiece.ts | both were `kind = 'stick'`: realReach.ts, asked about 9-1, takes 9-1's stick for 9-3's insects | the insects are `'stickInsect'` (8 files of 9-3); the test asks that no two have one name |
| 3 | direct/lay.ts | two functions `stickFaults` (stick.ts, stickInsect.ts) | the insects' comes in as `insectFaults` |
| 4 | direct/lay.ts | the check of the hot ground: 9-1's newer one (with a stick the next shade may be out of sight), the old one on 9-4 and 9-8 | 9-1's |
| 5 | heatArt.ts, heatPiece.ts, w9Paint.ts | 9-1's newer drawing, older copies on 9-4 and 9-8 | 9-1's |
| 6 | engine.ts, the leaf | 9-1: no leaf while his hands are full (`handsFull`); 9-8: none where a piece says so (`noLeaf`) | both asked |
| 7 | stagePiece.types.ts, engine.ts, twoHandsPiece.ts | `host.flick`: 0.10.29's flick and 9-8's "thumb still up" | 9-8's is `host.upHeld` |
| 8 | stageFiles.json, stripInkData.ts | numbers and rows written by tools | joined by name; written anew |
| 9 | stageBackdrops.ts, threadFixtureStage.ts, ToyPage.tsx, the toys' list | lines side by side; w9heat stood twice; w91p lacks dust, splash, faces, flowers | all kept, once; w91p's list filled |

**My fault, cured 12-28:** from the first join till this commit no toy page could be built on this base. My script that takes a double toy out cut one row in the middle (vite.testlink.config.ts); tsc does not read that file, and I had not run tools/testlink/build.test.ts on the joined tree, which goes red on it. Found by ENG-W6LEAF. Now: that test is in w9done.sh, no join is committed without it; the script is gone; rows.mts compares every toy's row with every lane's (all the same but w91p, filled on purpose); a page is built on the base after each join.

## The next joins, done dry (12-28, 4:07 PM ET)

`w9next.bundle`, name w9next3, d8ac39b0f7bf6efa7abbf39e4b66c98ef5091079: this base with 9-2 in its place (72cf36ba89), 9-4's quick duck and 9-3's quicker branch (9edd1be42b), 9-8's newest (1a3af17041). None of the three is final; each final hash then brings only what is new since. To look at it:

    git fetch -q origin release-0.10.20 t-eng-w5g t-eng-w9fire t-eng-w5d && git show origin/release-0.10.20:reference/qa-reports/REL-52/w9base/w9next.bundle > /tmp/w9next && git fetch /tmp/w9next w9next3

- **Hot ground has two feels, on purpose** (the lead, 12-28): 9-2 keeps the numbers it was played with (riseHeat.ts RISE_HEAT), 9-1's gentler ones stay everybody else's. riseHeat.test.ts 49 caught it.
- 9-2's toy is 9-52 (9-92 is 9-1's). HEAT_PIECE had come in twice again.
- **World 6's claw levels to the pixel:** 9-3 and 9-4 changed clawRoot.ts, engine.ts and the touch layer. `samePlay.mts` plays a level with thumbs from a seed and writes every step's place, speed and hearts; the same thumbs on both trees: 4-1, 6-1, 6-2, 6-6, 6-7, 6-8, 6-9, 112 runs, 10,080 s of play, not one step different; he hung on a root in all six of World 6's (39 to 3,204 of 10,800 steps a level). It drives the engine, not the glass: the touch layer itself has its own tests.
- Red, known, cured with the levels' last join: dressLoad 3 (9-4's recorded file list is still the old 9-4's: record 9-4, 9-2, 9-1 and 9-3 anew with recordfiles.mjs), dressUse 2 (9-1's and 9-3's skies are nobody's till they stand).

## What each level owes before it can stand in its place

Asked on trial copies with the levels in their places: 80 test files with all four, 13 again with only 9-4 and 9-8 (a red 9-1 hides what stands behind it).

| Level | Owes |
|---|---|
| 9-1 | the level check does not know the stick's bounce, so no way to the door (levels, zones, flowerReach); flag gaps 3,260 and 2,310 px; petals in rows and clumps, two stretches without; a played hand and a pace row (stageQuality); its words |
| 9-3 | layout 2 has no way to the door for the level check; three branches hang on air; the ground ends at 610; hides no find; 12,128 px without a petal; its words |
| 9-4 | nothing |
| 9-8 | the vines beside their ledges (handMade 5) and a played hand (handMadePace, stageQuality), ENG-W5D has both; and two finds of the lead's: one more hash |
| REL-52 | w9leaf and w9rose are no level's sky till 9-1 and 9-3 stand (dressUse), and then w9dawn is nobody's till 9-2 comes; the rolled swing levels are five without old 9-3, their test asks for more than five; World 9's kinds in zones.test.ts |

**Ruled by the lead (12-28), and where it goes:** World 9's kinds are the hot ground (9-1), the burning branch (9-3), the lamp road (9-4), who follows him (9-8), the rising heat (9-2, when it comes): zones.test.ts, FIRE_ROWS and OWN; 9-3's and 9-2's rows go in with the level. Map words: 9-1 "Pepper Air", 9-3 "Over or under", 9-8 "Loose thread" (in), an icon each, none twice in World 9 (taken: sparkle, liana). Goal lines: 9-1 "The ground burns. Bounce from shade to shade."; 9-3 "The branches glow from inside. Tap over the fire, or under it." 9-3 keeps the 1,300 px rule and lays one find on the fork's lower way; it comes later than the others, and its swing touches clawRoot.ts and the touch layer: at that join World 6's claw levels are asked to the pixel.

The old computer-made versions of the four have no code of their own: a level's row in direct/world9.ts replaces its old version outright. What still speaks of the old ones are words (clue, journal, wayside, plan) and lists in tests, all above.

## The rock's edge

ENG-BOTS2's patch (68f004b68f6cd289b28630294b0a38c0661e21b5), alone on main as f96c84a30: draw check PASS (58 of 58 scenes, 1:03 PM), clip check PASS (46 known, none new, 1:23 PM), its 7 tests green. On the page, by finger, six rocks (3-1, 4-1, 4-6, 5-1, 5-3, 6-1), both ways up: he comes down fast a few px over the end and presses in. Live version: inside the rock 30 of 312. Cured: 0 of 312. Counter-test, he comes down on or close to the end and does not press: on the top 162 of 168 on both. Scripts and picture: `../rock-edge/`.
STILL TO RUN: the 18 slow gen2 files, in GitHub's full run on the joined head.

Tools here (kept for the next join): w9tree.sh with ground.py (joins a lane on a plain common ground, each file on the newest version both lanes share), w9lost.sh, w9done.sh, w9lane.sh (a lane's tip with main, word by word), both.sh (is the result exactly both sides' changes?), sfmerge.py, toycheck.py, duimp.py, w9lock.sh.
