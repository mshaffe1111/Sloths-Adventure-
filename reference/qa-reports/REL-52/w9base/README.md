# The base of 0.10.30: World 9's one tree (12-29, 1:07 PM ET)

**It is this branch, release-0.10.20.** In it: main 4b212821e69bde67614bc859b47349aa5072edbd (0.10.29), the rock's edge (ENG-BOTS2), 9-4 and 9-8 in their real places, 9-1 and 9-3 as toys till they are handed over. A lane that wants to try itself on it: `git fetch origin release-0.10.20 && git merge -m "World 9's one tree [skip ci]" FETCH_HEAD`; nobody has to, REL-52 joins.

**State, 12-29, 1:07 PM.** In the base, played by the lead: 9-1, 9-2, 9-3. On the CANDIDATE (`w9cand2.bundle`, 1db8ecec669bb6580a419a8d91a2e66e54c5c3f4): the base + 9-8 + 9-4's last commit, all five in their places. It goes into the base on the lead's GO.

| Level | Lane | Inside | State |
|---|---|---|---|
| 9-1 | t-eng-w6leaf | 5f5e9ef73b2e4ee77447b47bbcac7deb5d4114c6 | IN THE BASE, played |
| 9-2 | t-eng-w5g | 78528b7a22 + c413d8ff20 + b93b5bb0739ebbf3933afc76725dcd222c20d188 (two commits, not the branch: it carries 4-10) | IN THE BASE, played |
| 9-3 | t-eng-w9fire | e58e2858983b8071005dc1a18c767fddf707e1a0 | IN THE BASE, played |
| 9-4 | t-eng-w9fire | base: what came with 9-3; candidate: b73fdb4b3c3158c3d7acf986aa5d04960de5382d + Dot's third line | waits for READ-1's word |
| 9-8 | t-eng-w5d | base: the old one (can freeze); candidate: eb4f67f03034fb64fcf42a57652d8162512e7e0c, its twelve files the lane's byte for byte | one more commit about 1:30 PM. NEVER the branch's tip (the whole game's touch change) |

**To stand on the candidate** (no branch of its own: this session pushes to release-0.10.20 only):

    git fetch origin release-0.10.20 t-eng-w5d t-eng-w9fire
    git show origin/release-0.10.20:reference/qa-reports/REL-52/w9base/w9cand2.bundle > /tmp/c.bundle
    git fetch /tmp/c.bundle w9cand2 && git worktree add --detach /tmp/cand FETCH_HEAD

**Checked on the candidates today:** the lock (only the five differ from 0.10.29); draw check of all five both ways up; the same thumbs over the 97 other levels, 388 runs, 23,128 s, 0 differ; nothing hidden behind a comment; picture lists; every sheet a level draws is asked for before its title card goes. The whole list, 1,501 files, runs on the first candidate at DIRECT-61, DIRECT-63 and ENG-W5JOIN (`whole/cand-1..3.txt`). Below this line: how it was on 12-28.

**The vine change is IN since 12-28, 2:29 PM ET** (ENG-W5D's 3d1076148: between two vines the nearer one, or the one he faces; for the whole game; the lead's yes). Played by touch in 1-4, 1-10, 3-7 and 10-2, before and now, 80 flicks (t-eng-w5d dc26a42756675efae347eab136ac1950f652e1be, REPORT.md 12-28): only 1-4 takes another vine, the one he faces. On this base, with it: 1-1's recorded plays 9 of 9 (all replay), vineFeel, vineField, vinePair, vineSnake, ropeCatch, camRepick, w5Lips, levels, mossSlide and the tower and picture tests, no red. READ-2's find on 9-8 is closed with it.

**THE LEAD'S RULE since 12-28, afternoon: a level's final hash goes into the base only after the lead's own word "played", not on the lane's word alone. One at a time.**

| Level | In the trial tree (11:05 AM, 12-29) | Word |
|---|---|---|
| 9-2 | 78528b7a22 | 6212df71ea is IN THE BASE since 10:38 AM (b136f5561a); a balcony held a clumsy hand up to 90 s, the cure comes on top at the lead's word |
| 9-1 | b9f7f52063 | not final: its last flag is too far from the door (levels.test 11), a new hash about 11:45 AM |
| 9-3, 9-4 | be142dd069 | not yet |
| 9-8 | 7bd9e99880 | not final: two more cures from READ-1's read, about 12:30 PM. **Before it is joined: `git merge-base --is-ancestor c660bb5d2f <hash>` must say no** (never the branch's tip). What is in the base now can freeze for good at the third room's gate: it MUST be replaced |

**Cured in the base 12-28, 4:57 PM (812cf2c4a9dff395cef8de65d80bfbf845394dfd):** Dot's "Lift your thumb. Then push again." is no longer taken down when he is only thrown up where he stands. liftAgain.test.ts was red on 9-4: at its first flag a coal that only bumps him hit him every 1.4 s, and the line blinked. It is in the engine, so it holds for every level: more often up, never less.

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

## All five on one tree, dry (12-28, 6:10 PM ET)

`w9next15.bundle`, name w9next15, f108298cbe23be09cf7b612f2bbf49df88a00dc1: the base with the hashes above, every level in its real place, types clean. On w9next8, a step before (9-8 at ab142facf1, 9-2 at 5147b91345, 9-1 at ac3cefe145): 186 test files, all answered; red were 9-4's goal line, which is the lane's, one test of 9-2's, cured by its lane, and lists of mine, settled since and green. Drawing limits on the five, both ways up: PASS. Shipped build, chunkcheck, artcheck, knowncheck, generality, roadmap, filelist: PASS. The five lists of files are recorded in it. (A tree before it held the touch change: its results are of another game and were thrown away.) It is a trial, never merged: a final hash joins the base by the same steps, one at a time. To look at it:

    git fetch -q origin release-0.10.20 t-eng-w5g t-eng-w9fire t-eng-w5d t-eng-w6leaf && git show origin/release-0.10.20:reference/qa-reports/REL-52/w9base/w9next15.bundle > /tmp/w9next && git fetch /tmp/w9next w9next15

**My joining script had put a line of 9-3's behind a comment (found and cured 7:41 PM).** 9-1 and 9-3 each add one line at the same place of engine.ts; woven word by word they became one line, and 9-3's `this.input.branchHot = ...` stood after 9-1's `// (ENG-W6LEAF)`: dead. So on the trial trees from w9next4 to w9next11 the touch layer was never told that an ember comes, and what was asked of 9-3's touch there was not asked of 9-3 as built. Types and 186 test files were green on it; I saw it only when I read the join. **The base never had it** (asked with the new check against main and all it holds). Cured three times over: wordmerge.py leaves such a line as a clash and names it (tried on the same join); `w9mute.py <tree> <lane>...` finds any code of a lane that stands behind a comment in the tree, and runs after every join; w5Joined.test.ts asks 9-3 through the real engine (red with the line dead, it goes in with 9-3).

On w9next12, one step before it, 48 test files that concern the five levels: all green (8:10 PM). The hook tests in it are whole since 12-29: 23 of 23.

**The hooks:** `hooks/README.md`: all 102 asked; none is left that no test notices. **Looked back** over the base and main 0.10.29: no code of a lane stands behind a comment (w9mute.py against the lanes, deadtail.py without asking any; its two hits in tools are live code, a `//` inside a search pattern).

The scripts that settle what clashes, each run after `w9join.sh <hash>`: place93.py (9-3, 9-4), place91.py and plan91.py (9-1: world9.ts, the toys' list, its map word with the icon of a stick, its zone, its sky; and two new functions that git wove into one in heatArt.ts), fix98.py (9-8: zones, wayside, helpVoice; and, for the release after, the second thumb's flick in touchGestures.ts, which 9-4 changed too).
- **Three of w9dawn's four strips go to `backdrops/waiting`** once 9-1 stands: it wears w9rose, which has its own far, middle and sky since ac3cefe145 and borrows only w9dawn's near bank. dressUse.test.ts knows what is borrowed. (place91.py still says it the older way: take stageBackdrops.test.ts, artCutin.test.ts and dressUse.test.ts from w9next15.)
- **The live levels against main's:** 97 of 102 unchanged, 4 layouts each, both settings; the five others are 9-1, 9-2, 9-3, 9-4 and 9-8, as meant (6:10 PM).
- **The touch change for the WHOLE GAME (ENG-W5D's Touch 1 to 4: c660bb5d2f, 7e0f66fd21, 0b57af46ba, 8a56887096) is NOT in 0.10.30** (the lead, 12-28, 6:07 PM): it comes in the release after. None of the four is in w9next15, by ancestry and by name. My count that decided it, 200 strokes each, before and with it: he climbs with short quick strokes (20 to 45 px, 80 to 160 ms) that lean 20 to 25 degrees: 21 let go, then 38; 25 to 30 degrees: 18, then 44; together 39 and 82 of 400. The lead does not accept that; ENG-W5D brings it to 39 or under first.
- **The same thumbs on w9next10 and on the base (7:08 PM):** the 97 other levels, both settings, 388 runs, 23,128 s of play: not one step different. 4-1 and World 6's six claw levels once more with more runs: 112 runs, 10,080 s, the same. (8-10's four runs end early on both trees, after 11 and 31 s: the tool sets him down where its fight does not expect him.)
- **9-3 and 9-4 change the touch layer too** (a tap turns him over a branch, a pull down ducks): of 6,200 strokes of 31 kinds on an ordinary level (ENG-W5D's table), the base and this tree answer every kind alike, in number and in time.

## The first dry joins (12-28, 4:07 PM ET; replaced by the tree above)

Name w9next3: this base with 9-2 in its place (72cf36ba89), 9-4's quick duck and 9-3's quicker branch (9edd1be42b), 9-8's newest (1a3af17041). None of the three is final; each final hash then brings only what is new since.

- **Hot ground has two feels, on purpose** (the lead, 12-28): 9-2 keeps the numbers it was played with (riseHeat.ts RISE_HEAT), 9-1's gentler ones stay everybody else's. riseHeat.test.ts 49 caught it.
- 9-2's toy is 9-52 (9-92 is 9-1's). HEAT_PIECE had come in twice again.
- **World 6's claw levels to the pixel:** 9-3 and 9-4 changed clawRoot.ts, engine.ts and the touch layer. `samePlay.mts` plays a level with thumbs from a seed and writes every step's place, speed and hearts; the same thumbs on both trees: 4-1, 6-1, 6-2, 6-6, 6-7, 6-8, 6-9, 112 runs, 10,080 s of play, not one step different; he hung on a root in all six of World 6's (39 to 3,204 of 10,800 steps a level). It drives the engine, not the glass: the touch layer itself has its own tests.
- Red, known, cured with the levels' last join: dressLoad 3 (9-4's recorded file list is still the old 9-4's: record 9-4, 9-2, 9-1 and 9-3 anew with recordfiles.mjs), dressUse 2 (9-1's and 9-3's skies are nobody's till they stand).

### 9-3 and 9-4 dry in their places (5:08 PM)

Name w9next4: w9next2 with 29f0e7bcc6 and the lane's own `reference/qa-reports/ENG-W9FIRE/w9-join.patch` on it. How it is made again with their last hash: `w9tree.sh <hash>`, `w9done.sh`, `git apply -3` that patch, `place93.py` (it settles the eight files that clash), then two lists of mine: levels.test.ts names the vine levels past World 4 one by one (4-4, 6-7, 8-3, 8-5, 10-6: old 9-3 and 9-4 were two of them), stageBackdrops.test.ts has 'w9leaf' among the far strips. Green on it: zones, helpVoice, mapWord, wayside, directLevel94, stageClue, levels, stageBackdrops, liftAgain; types clean. Red and the lane's: storyStyle (9-4's goal line has "!").
For 9-8 the same: `fix98.py` settles wayside, zones and helpVoice.
After 9-8's and 9-4's joins their file lists are recorded anew (`RECORD=1 BASE_PATH=/Sloths-Adventure-/ npx vite build --outDir /tmp/dist-rec --emptyOutDir; node tools/perf/recordfiles.mjs /tmp/dist-rec --only 9-4,9-8`): dressLoad 3 and fxLoad 1 went green with it.

**The same thumbs on 100 other live levels, this base and the release (samePlay.mts):** only 1-4 differs, by the vine change, as meant.
**Every test file on the base (1,248, at 6b4b74ee80), all answered at 6:31 PM, 9 files red:** 9-8's old state (handMade 5, handMadePace 2, stageQuality), 9-4's old file list (dressLoad 3, fxLoad 1), skies that are nobody's yet (dressUse 2), 9-4's goal line (storyStyle), and two cured since (clearNight, liftAgain). Nothing else.

### Does a level wait for every picture it draws? (the lead, 12-28 5:36 PM; answered 6:01 PM)

ENG-W9FIRE saw two black squares of ground in the first half second of 9-3's TEST PAGE (t-eng-w9fire 939e872487, 93-black-at-start.jpg). A toy page waits for nothing; the real game's title card waits for every picture asked for by its opening frame.
- **New test, `src/game/waitedFor.test.ts` with `tools/inspect/waitedFor.ts`:** opens a level as the game does, closes the list where the card goes, stands him on every floor of it both ways up, plays a minute of thumbs and the level's own played hand, and names every picture that is asked for, or drawn, only after that. It asks every hand-made level of World 9, both settings, by itself: a new one is asked the moment it stands.
- **All five, on the trial copy with all of them in their places: nothing late.** 9-1 42 pictures waited for, 9-2 40, 9-3 40, 9-4 38, 9-8 39. Seen red: with the coals' sheet asked for only when first drawn, 9-3 names it at 440,760.
- **On the page, on a slow line** (each picture 0.2 to 3 s late, cold cache, both ways up, `blackstart.mjs`): the first 1.6 s of 9-1, 9-2, 9-3, 9-4 and 9-8 hold no black block; the same judge finds 39 in ENG-W9FIRE's picture. (9-1 and 9-2 were asked with the first, coarser judge.)
- **For later, live levels, seen with the same tool, none of it new:** a picture asked for only on the way: 3-9 (the fruit bat's flight), 5-2 (w5-tabletop), 7-2 (post), 7-8 (ways-sun, ways-room), 8-2 (dot-atlas, idle-yawn), 8-3 (pokey-jar), 8-8 (dot-atlas, and its end picture). Whether each is on purpose (asked for in good time before he is there) is not yet looked at.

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

Tools here (kept for the next join): w9tree.sh with ground.py (joins a lane on a plain common ground, each file on the newest version both lanes share), w9lost.sh, w9done.sh, w9lane.sh (a lane's tip with main, word by word), both.sh (is the result exactly both sides' changes?), sfmerge.py, toycheck.py, duimp.py, w9lock2.sh (the live levels against main's), place93.py and fix98.py (the clashes of 9-3 and 9-8), see.mjs (pictures of a level in the real app).
