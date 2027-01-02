# ENG-W6MUD, the joiner: turnover, Fri 1-1-2027, evening

**0.10.36 = b01f144c9428c105e680f1b3b0fd4850fcc9aaaa**, on main 85371ac5ba (23a436a817, chosen by the lead, + three pictures, the walkers' cure, the lists, the cure of the stand-in Pokey). On release-0.10.20 as 26ed777c62. REL-52 lays the version commit on it. It waits for Matt: the new front page yes or no, and "push". No PR from me.
What was checked, by whom, on which hash: join-0.10.36/WALK.md. Who did what: PLAN.md there. How the pieces met: join-next/ROWS.md.

**If Matt says no to the front page:** tree A, 6b4f9ca49c9b477a42012cd2363b15815e0c995c, is the same without FRONT. Still to be laid on it: bf4ef873a0 (one test's stand), ART-W6's pages (c0d12a3def, then 8e68817aca pages-next: seven files). Then the whole list runs on it once; draw and paint look at levels, which are the same in both.

**Mine in this release**
- 9-5 and 9-7 with the pad and the keys: src/game/padGlass.ts, ThumbReader.keys (thumbs.ts); held by src/game/padOwners.test.ts on every level. A new piece that takes the thumbs is red there until it says how it is played.
- The pause leaf, Skip tips and 1-1's offer hear the finger: src/components/tapLift.ts. Inside menus and stories MENUS' menuTaps.ts does it: never both on one button.
- tools/testlink/padreal.mjs plays a level on the shipping build with the pad (--keys, --switch, --taps).

**Left over, none of it holds the release**
- No list knows hero-standard, plants-atlas, flowers-atlas (and Dot on four only): recordfiles.mjs leaves out what was in before the tap. It should also enter a level through a story, which stops them. Until then src/game/everyLevelAsks.ts asks for them: a new sheet that every level draws and the page asks for first belongs there.
- recordfiles.mjs --check is red on 1-1 for four pictures that are the map's (WALK.md, last part): the tool should leave out what the map asks for after the tap, or enter 1-1 by the page's Start.
- nextcheck.mjs gives no figure for a level with a talk before it (1-10): it should tap Next, as its `a>b` way does.
- Tools run by hand that still take the page's first canvas for the game's, and find the home page's: riseplay, fallTwice, golemshoot, level74play, level76play, w5hcost, mistFoot, stackseamShoot, stepfootShoot, swoopCost, pokeyanim/rec. The cure is in recordfiles.mjs: ask every canvas.
- padreal.mjs sometimes lifts a finger that is up already; the browser says "Must send a TouchStart first" and the tool ends with 1 though he is at the exit.
- tools/menus/testsfor.mjs (t-menus 30c6cef4a9): names the tests a changed component reaches; to come after 0.10.36, with the rule that tests which read the source as text always run.
- wholeLevel.ts --write leaves a picture's name in stageFiles.json when no level asks for it any more.
- The stamp carries Dot's words: a changed line in dotLinesData.ts writes the 18 kept lists of Worlds 1 to 3 anew (about 10 minutes, letter for letter the same but for the stamp).
- To-dos inside green tests, both on main: chaseBots.test.ts (passes now), w1Arc19.test.ts (R-165.312).
- Checked by nobody: a real phone, iPhone's Safari, sound by ear.

**My miss of the evening, and what follows from it:** "picture lists walked: PASS" on 7cd17cae3d was no pass (WALK.md). A gate's result is its exit code; piped into `tail` the code is lost, so: `set -o pipefail`, or the code printed beside it. And recordfiles.mjs --check must not say "hold all they ask for" when a level was not recorded.

**My second miss of the evening:** I wrote GREEN at 10:15 PM before the lead's second question (the new player's way on a slow line, beside 0.10.35) was measured. The measurement found the fault 20 minutes later. So: a new player's first level on a slow line, looked at beside the last release, belongs to the joiner's list before the word GREEN, and a picture at 12 s, not only the moment he stands.
