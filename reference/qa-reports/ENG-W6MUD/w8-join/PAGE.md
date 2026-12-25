# World 8's nine levels in one tree: a trial (ENG-W6MUD, Fri 12-25)

**They fit.** All nine are in one tree on the release 9cb9895cc: `0d8f7a6cb7cb2874d075248a91b8139bcc39dfbf` (trial, never ships). It builds, every toy opens (`nine-in-one-tree.webp`, first picture only), and no shipped level moves (100 levels, both settings, 4 layouts each). The nine merges took about ten minutes; no clash is a quarrel between two designs. **The work still to do is not the join. It is turning nine toys into nine stages** (section 3).

## 1. Decide or mend before the real join
| | What | Who gives way |
|---|---|---|
| 1 | **8-6 paints over World 8's own sky** (`backdrops/w8-sky.webp`): no moon, hardly a cloud (`w8-sky-before-above-after-below.webp`). Live 8-4, 8-6 and 8-10 show that sky. 8-6 has a sky of its own by now (`w8glide`) | ENG-SWIM: put the old file back |
| 2 | **Two different sheets, both called `w8/sleepers`** (8-6: mother and child; 8-7: the seven). One would have wiped out the other | ENG-SWIM renames (8-7's is the one in the art catalog). In the trial: `w8/flight-sleepers` |
| 3 | **8-9 and 8-2 both add to the same touch listener.** 8-9's part returns early; if 8-2's comes after it, 8-2's rule for a forgotten finger is dead, and nothing goes red | DIRECT-65's line goes first |
| 4 | **8-9's new piece field `flicks`** is a name 8-2 and 8-3 use for something of their own: does not compile | ENG-W6BASKET renames (trial: `wantsFlicks`) |
| 5 | **8-8's thumb fix is in the release already,** in its later form | ENG-W6LIGHTS drops theirs (told) |
| 6 | **8-5's branch carries World 5's old history** (554 commits for 26 game files): clashes inside clashes | ENG-W5F hands over one commit on main |
| 7 | **Toys that share a number.** 8-70 is 8-7 and the boss: five of 8-7's tests played the boss and went red. 8-60 is 8-2 and 8-6; 8-95 is 8-5 and 8-9; 8-96 is 8-3 and 8-9 (so 8-9's gray sky is asked for under 8-3 and 8-5) | goes away with the toys' numbers; until then nobody trusts a toy played in a joined tree by number |
| 8 | **Five ways to switch off the world's haze, glow and edge shade,** one a builder: `swoop`, `evenLight` + `noStrands` (8-7), `ownAir` (8-1), `bareAir` (8-4), beside the older `ownLight`. They live together; the next change to that line has to know all of them | me, one row for all, if you want it. After the join, not before |

Also shared, no harm seen: 8-9 mended World 8's ground sheet (0.1% of it), under every level there. 8-1 repainted the sunset set, which live 8-5 shows too. 8-5 lets "CHECKPOINT!" wait till no piece speaks, in every world.

## 2. Files that several change
All nine: `engine.ts` (14 to 1 lines each way, small), `direct/lay.ts`, `stageGenerator.ts`, `stagePiece.types.ts`, `pieces/index.ts`, `ToyPage.tsx`, the toy builder's config. Eight: `pieceSounds.test.ts`. Seven: `threadFixtureStage.ts`. Six: `freshThumb.ts` and its test. Five: `stageBackdrops.ts`. Four: `audio.ts`, `stripInkData.ts` (run `tools/perf/stripink.mjs` after each join, never merge it). Three: `scenery.ts` (8-1, 8-6, 8-7), `sfx.ts`, `types.ts`. Two: `touchGestures.ts` (8-6, 8-8), `inputEngine.ts` (8-2, 8-9), `terrain.ts`, `envKit.ts`, `grows.ts` (8-6, 8-9: the same change), `woodVoice.ts` (8-2 carries an older copy of 8-9's), the art catalog (8-4, 8-7: join the rows, then `catalog_master.py --emit`).
Nearly all of it is "one more line in the same list". **For the list of levels itself I made `direct/world8.ts` (9720453e459fb5ccfbdd81ac25c6e6398e07e398, on main): a place for each builder; nine filled at once, no clash.**
Tip lines: only 8-8 lays one in its level. The others' line at the foot of the screen belongs to the toy page and is gone in the game. Room for 8-8's music hook: nobody else touches the tune but 8-2 (`conductor.ts` sinkMusic, dims it as his eyes shut).

## 3. What each toy still lacks to be a stage
**Nobody has any of these in its place yet:** goal line, journal line, clue, album hint, wayside and hurt lines, its find, its first loads (`recordfiles.mjs --only 8-N`). The words are written: SCOUT-W7's `w8-words.md` on t-w7-scout; four level pages have later ones. None names its own music: each gets the tune the game composes for its number and mission.
| | In paint | Mission today, and why it matters | Sky by its number | Its own to do |
|---|---|---|---|---|
| 8-1 | the toy page is gray, the paint only in the workshop | sprint, fits | sunset, right (`w8first` for later has no place yet) | **no wayside or hurt line at all** (Dot's voice gives it away) |
| 8-2 | yes | **harvest: 49 petals asked, none laid. The door never opens** | night, right | has its file (`level82.ts`), not registered; the note |
| 8-3 | yes, first take | vine_runner | dawn, wrong: night | the snail; its jar is 8-4's old art (section 4) |
| 8-4 | yes | sprint, fits | none, so World 8's own; needs `w8deep` | name Lantern Run stays? Clue "A Dark Jar" |
| 8-5 | **gray**; way in, quiet place, way out not built | vine_runner | sunset, wrong: night | the keepsake, in the quiet place |
| 8-6 | yes | sprint, fits | none; needs `w8glide` | Dot's map; wayside line "cousins" |
| 8-7 | yes | ascent | night, right | Dot's line from "near the end" to the start |
| 8-8 | yes; the last hash follows | **purge: 22 animals asked, none laid. The door never opens** | dawn, wrong: night | the album, under the tree; Dot's line to the start |
| 8-9 | **gray in the toy**, some paint made | **gauntlet: 28 asked, none laid. The door never opens** | night; needs `w8gray` | **no hurt line** (Dot sleeps), no lesson cards |
**The three doors, a decision for you:** the mission in `stagePlan.ts` has to change with the level. `sprint` opens the door, but it is timed: the third star then asks for a run of about 4 minutes or less (60% of 395 to 400 s), and `vine_runner` (8-3, 8-5) is timed too. That is wrong for a level about being quiet. My proposal: a small `untimed` mark on the stage's row, for 8-2, 8-8 and 8-9 at least; the third star is then for hearts and lives alone. (8-7 is an `ascent`, untimed already.) The mission also picks the music's pace: today 8-8 and 8-9 would get a fight's.
 Map node: names stand, unless you want 8-4's or 8-9's changed; World 7 asked Matt for three. Normal and Easy are the same layout in 8-4, 8-5, 8-7 and 8-8 (easier inside the piece or not at all: I did not look). Rests: flags in 8-3, 8-5 and 8-9 only.

## 4. The old 8-1 to 8-10
**Who loses their only place** (`what-hangs-on-the-old-levels.txt`: every stage built, 8 rolls each for World 8)
- **The Night Harpy:** first in World 9 then (`first: 9` in `journal.ts`, with the second of 8-7 and 8-8). She is the only creature. No other card and no road card hangs on World 8.
- **All five finds of World 8:** note 8-2, snail 8-3, keepsake 8-5, Dot's map 8-6, album 8-8. **No toy lays one.** Without them World 8's find medal, and Platinum with it, cannot be won.
- **Medals:** none hangs on an old level by name; 10 animals in one stage (Pest Control) stays possible in Worlds 1, 9 and 10.
- **Petals:** 840 of the game's 5,634 go. Only 8-8 lays any that count (10); 8-1 and 8-5 hand out their own, and I did not check that they reach the total.
- The magnet is first met in 9-1. The stars need no petals or animals once the mission counts none.
**What is deleted, and when:** each old stage goes with its new one. With the last of 8-1, 8-2, 8-3, 8-5, 8-6, 8-8, 8-9 the generator's World 8 goes whole (`gen2/worlds/w8*.ts`, `w8Harness`, the 8-x seeds). With 8-4 goes the lantern run (`w8Lantern.ts`, `w8LanternRun.ts`), **but 8-3 draws the jar and him holding it from there: those two pictures move first.** Bats, the fungus steps and World 8's set dressing then have no user I know of: check, then delete.
**8-10 stays as it is** until the boss toy (gray, three rounds, on DIRECT-65's branch) is ready.

## 5. The order I would join in for real
0. The release on main, then `world8.ts`. Every builder merges both, mends their row of section 1, and hands over **one commit that makes their level whole** (section 3), old stage out in the same commit.
1. **8-6, 8-9, 8-2, in this order:** they share code with each other (what grows, the touch listener, 8-9's piece).
2. **8-7, 8-1, 8-3, 8-4, 8-8, 8-5** as they get ready: they share only lists, so nobody waits for anybody. 8-3 before 8-4, or the jar is lost.
3. Then the five finds and the harpy checked by test, the full lists recorded, the lock (only World 8 may move), the draw check of all nine.
With whole commits I expect about 10 minutes a level for the merge and its types, and the tests on top.

## Checked, and not
**Checked:** types after every join; the build; chunk, art and generality checks; the lock; 680 tests of the toys, touch, sounds, sheets and art: 675 passed, the 5 red were row 7 and are green with the boss toy on another number (135 of 135 in the files it touches). Each toy's first 9 seconds, both ways up, no page error.
**Not:** the full test list (865 files are touched), draw and clip checks, playing any toy through in the joined tree, a phone. Of the nine toy pages the new "every picture is in it" check from 8-8's branch refuses six (8-1, 8-2, 8-3, 8-5, 8-8, 8-9): pictures the page asks for that are not packed in it. It says nothing about the game.
