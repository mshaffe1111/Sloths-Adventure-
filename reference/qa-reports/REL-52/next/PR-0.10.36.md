0.10.36: Say cheese! (a home page that fills up with friends; every menu new; 24 new How to Play pages)

**0.10.36, "Say cheese!".** Head: `release-0.10.20`, frozen at `26ed777c6275b6913790306d0ad0f539a0f919e0` (tree `41c31a6dacd3bd072e5f9afaa6439e61b30a7bfc`): ENG-W6MUD's final tree `b01f144c9428c105e680f1b3b0fd4850fcc9aaaa`, the version and What's New, and REL-52's papers, nothing else (CHECKED). Its full run on GitHub, [53247207722](https://github.com/mshaffe1111/sloths-adventure-/actions/runs/53247207722): green, 45 of 45 jobs (1-1, 11:59 PM ET). From its logs: 1,520 test files, each run once, 12,550 tests, none red, none skipped (CHECKED). Two heads came before it. [53226836526](https://github.com/mshaffe1111/sloths-adventure-/actions/runs/53226836526) on `b0dbc99639`: 44 of 45, red was the walk of the picture lists: its tool asked the first canvas of the page which level it was in, and that is the new home page's. Cured so that it asks them all and is red when it gets into no level (two faults planted, both red), it found one picture on no level's list, the falling leaves, which the old title had fetched before. [53239697939](https://github.com/mshaffe1111/sloths-adventure-/actions/runs/53239697939) on `0e0cb25b68`: 45 of 45, but on a slow line our own walks found what no check asks: **a story's opening stopped Pokey's own picture, the plants', the flowers' and Dot's on their way**, and nobody asked again in time. A new player could begin 1-1 as the plain Pokey drawn by code (ours: 1 walk of 12), and the plants at his feet were drawn by code for 12 s and more, in every walk we looked at. Now all four are asked for at the tap, before the level's own files; its test is red for each of six planted faults (REPORTED)
**Merging:** please use **"Create a merge commit"** (the other two buttons would stop the live site from publishing).

**Changed in how the game is built, checked and published, please read:**
- The home page lies in `index.html` itself, script, style and first pictures (`tools/perf/frontplugin.ts`): it stands before any of the game's own code is there.
- The website's offline store is asked for by the game once it stands, no longer by the page at once: it brings the whole game with it and would share the line with the home page. A player who has the website with that store gets the new home page at the next opening: nothing asked for that is not there, no error, the save kept (CHECKED on `7cd17cae3d`, REL-52).
- GitHub asks three things more: the home page (`frontcheck.mjs`), every line of the 24 new How to Play pages done on the running stage by thumb, pad and keys (`tools/menus/*.test.ts`), and the tests of `src/front`. The clip check walks the new menus; its list of thirteen known faults is empty now.
- No limit and no check got weaker. Gone with what they tested: `heroStudies.test.ts` (the old action pictures of Pokey are out), `newLookSoon.test.ts` (its tag is out).

## What a player gets
**The home page**
- Who opens the game for the first time sees Pokey hanging from the name with Meeca on his foot. Who has played sees them on a log, and **after every guardian one more friend is in the picture**. Whoever has not been met is not there; who comes at the very end is told nowhere.
- It is there long before the game: on a slow line (1.6 Mbit/s, a phone four times slower than our machine) its name after 1.7 s, for 5.5, and a tap on Start or Continue is taken after 2.7 s, for 36.5; the game itself is in after 23 to 24 s. What was tapped early is done the moment it can be (REPORTED, FRONT).
- Nothing the old page had is lost: every button has its place, held by a check.

**The menus**
- **All of them are one family now:** the same painted page, a log with its name, the X on its corner, a leaf that says there is more below. Settings is the same from the home page, the map and the pause; what makes no sense in a stage is gray there, with a line why.
- **Creatures** has everybody that can be met, 63 cards for 51, friends first. **Games we love** ("Inspired by" before) names every old game that is in this one, and the stages where.
- **How to Play: 64 pages for 40.** The 24 new ones teach what Worlds 4 to 9 do, each with a picture of the move in the running stage.
- **Cured:** "Start a new game?" stood squeezed in the Settings card, its "Yes, start over" half under the edge; 16 pages of How to Play stayed locked for ever after a save was loaded on a new phone; a keepsake's page told before the end what is said about it at the end; "Refresh game" is in About for everybody.
- **Buttons answer at once,** also while another finger lies on the glass or right after a flick: pause, every menu, a story's Skip, Back and Next. Before, Resume answered 0 of 30 times with the other thumb down, now every time (REPORTED, MENUS).

**In the stages**
- **9-5 and 9-7 can be played with the drawn pad and with the keys.** From their first day (0.10.31) neither reached the steps and the trees: who had chosen the pad was stuck there.
- **The stage's board never stands over Pokey at the start** (78 of 99 levels on a small phone before, 0 now; REPORTED, ENG-W9HEAT). 4-4: one line about the rope.
- **The medal Friends Freed** asks for 10, 30 and 60 freed friends; it asked up to 300. Who has it keeps it.

**The stories**
- **On a slow line whoever is in a picture is there when it opens:** a story asks only for its own people, in the order they come on (the opening's first picture 18.5 s before, 5.4 now; the talk after 9-10 33.6 and 14.0; REPORTED, ENG-W6LEAF). The scene after a level, and those after a guardian, are fetched while he plays.
- Nobody lies under SKIP or the scene's name; Dot and Flicker fly clear of every face; who stands on the ground has a shadow there.
- **Faces:** on twenty pages of close-ups and figures Pokey, Meeca and others look as they feel: scared, sad, tired; three claws, whole edges (ART-W6). On some forty grave pages they still talk with a smile: the release after this one.

**What's New:** "The home page is our picture now. After every guardian, one more friend hops in!" / "Stories: scared looks scared, sad looks sad, and slow internet gets whole pictures." / "All the menus are new, big and clear, with a card for everybody. Friends first!" / "Games we love: all the old games we learned from, and the stages to find them in." / "How to Play has 24 new pages for the moves of Worlds 4 to 9, each with a picture." / "Pause and every button answer at once, even when my other thumb is still down." / "Playing with the pad or the keys? Now 9-5 and 9-7 listen to them too." / "A loaded save opens all its How to Play pages. 'Yes, start over' is whole again."

## What changed
| From | In one line |
|---|---|
| ENG-W6MUD | the one join; the pad and the keys on 9-5 and 9-7; the pause leaf |
| FRONT, ART-W6 (paintings) | the home page |
| MENUS, ART-W6 (pictures) | the menus, How to Play, their checks |
| ENG-W6LEAF, ENG-STEPFOOT, ENG-W6BASKET | the stories on a slow line; the guardians' talks |
| ART-W6 | the stories' pictures |
| ENG-W6A | no picture unpacked that nobody sees; How to Play asks page by page; the older Pokey is out |
| ENG-W9HEAT | the board at a stage's start |
| W8-PITCH-1, W8-PITCH-2 | the words |
| REL-52 | second reader; the version |

## What was checked
| What | On | Who | Result |
|---|---|---|---|
| All seven shares of the test list, 1,586 files | `7cd17cae3d` | ENG-W5H, ENG-W5T, ENG-W6HERD, ENG-W5G, ENG-STEPFOOT, ENG-W6LEAF, ENG-W6A | 1,585 green; one red, the stand of `dotAway.test.ts` (a find's card stands in the menus' page now), cured, no assertion touched, both planted faults red (REPORTED) |
| The 45 test files that can see the mended story pages and the cure | `6733617fef`, `23a436a817` | ENG-W6MUD | 45 of 45, twice (REPORTED) |
| The lock against 0.10.35: 103 levels, 3,296 builds | `7cd17cae3d` | ENG-W6MUD | 102 the same; 4-4 in its one new line alone (REPORTED) |
| The clip check, whole, with our letters and with GitHub's | `7cd17cae3d` | ENG-W6LEAF; ENG-STEPFOOT, REL-52 | pass (REPORTED); pass, no fault on its list any more (CHECKED). On `6733617fef`, both letterings: pass (REPORTED, ENG-W6LEAF, ENG-STEPFOOT). On `23a436a817`, GitHub's letters: pass (CHECKED, REL-52) |
| The drawing check, all three parts | `7cd17cae3d` | ENG-W5T, ENG-W6HERD, ENG-W5G | 80 of 80 plays pass (REPORTED) |
| The paint check, whole | `7cd17cae3d` | ENG-W5H | pass, 103 levels, 6,546 builds (REPORTED) |
| The home page's own check, 33 walks with its faults planted | `7cd17cae3d`; `6733617fef` | REL-52; ENG-W6MUD | pass (CHECKED; REPORTED) |
| Every line of the 24 new How to Play pages, done by thumb, pad and keys on the running stage | `7cd17cae3d` | REL-52, MENUS | 53 of 53 (CHECKED) |
| Every menu, three saves, nine sizes, with a notch and without | `0f307b5e90` | MENUS | nothing cut, covered or too small; 4,566 buttons of the old menus all found again (REPORTED) |
| 9-5, 9-7, 8-6 and 1-2 to the exit by real touches with the pad, both ways up; 9-5 and 9-7 by the keys | `7cd17cae3d` | ENG-W6MUD | 8 of 8; 2 of 2 (REPORTED) |
| The pause leaf, the walking thumb still down | `7cd17cae3d` | ENG-W6MUD | none of 72 taps lost (REPORTED) |
| Keyboard check; build check of the 18 rolled stages | `7cd17cae3d` | ENG-STEPFOOT; ENG-W6MUD | pass (REPORTED) |
| A finished save of 0.10.35, opened by this version; and the way back, a save of this one in 0.10.35 | `7cd17cae3d` | REL-52 | 120 keys, none lost, none changed, both ways; 63 creatures of 63, 100 medals, 58 scenes (CHECKED) |
| The home page for five saves (new, after 1-10, 5-4, 9-10, finished), both ways up; the menus; "Start a new game?" beside 0.10.35's | `7cd17cae3d` | REL-52 | as said above (CHECKED by eye) |
| The picture lists of all 103 levels, recorded anew, old against new by name | `4ae70c199a` | ENG-W6MUD (recorded); REL-52 (read) | the leaves on every one, the X of the card on eight guardians', one painting each on 3-10's and S-1's; nothing went, no order changed (CHECKED). The walk of all 103 is red on 1-1 alone, and there by the walker, which comes from the map and taps while the map still fetches: with 3 s on the map 1-1 holds (CHECKED). Its wait comes with the next release; GitHub's walk does not ask 1-1 |
| The stories walked in the built game by eye: 46 scenes, 262 pictures each way up; then 163 on the next tree, all 21 sad pages among them | `6733617fef`; `23a436a817` | ENG-W6BASKET | good (REPORTED) |
| The prologue as a new player; 9-3 to its exit sideways | `6733617fef` | the lead | good (REPORTED) |
| A new player into 1-1 at full speed; 9-3 to its exit upright, 5 hearts | the head | the lead | good (CHECKED, the lead) |
| 150 test files (all that name the app's main file, the lists, the loader, a story's opening, the card's wait, the four pictures' modules); types, build, chunks, art, lists walked, home page, rolled builds, known lists | `b01f144c94` | ENG-W6MUD | each by its exit code, pass (REPORTED). Drawing, paint and clip check were not run again here on it: GitHub's run asks them |
| On a slow line (1.6 Mbit/s): a new player into 1-1, and Continue at 2-1 after its story; then at full speed; every picture followed, the stills looked at | `b01f144c94` | REL-52 | 24 of 24 and 6 of 6 with the painted Pokey, plants and flowers; on the slow line each is in 9.8 s or more before he stands, Dot 2.3 s, and he stands about a second later than without the cure (CHECKED) |
| Store build with its test; the finished save both ways again; the website with its offline store moving from 0.10.35; the home page for five saves by eye and by its own check | the head | REL-52 | pass, 5 of 5; 120 keys, none lost or changed; the page opens itself anew once and is 0.10.36, nothing missing, the save kept; good, 33 walks pass; the picture lists walked, builds, chunks, types, known lists: each by its exit code, pass (CHECKED) |

From `23a436a817` to the final tree differ three pictures of the home page, the picture lists, three tools, and the cure for the slow line (one small file, its test, four lines of `src/App.tsx`); what was asked on the trees before holds for the rest.

## Play Store §6
| # | Item | Proof |
|---|---|---|
| 1, 2 | Insets; Back | home page and all menus at nine sizes, with a notch and without, in both letterings: MENUS' judge, the clip check, the home page's own check: pass (CHECKED on `23a436a817`) |
| 3, 4 | Nothing sent, nothing loaded from the web | "Store build check passed" on the head, its test 5 of 5 (CHECKED). 222 MB unpacked, 3 MB more than 0.10.35 |
| 5, 6 | Sound in the background; leaving and rotating | eight guardians in round two, turned both ways, sent away, brought back over the new pause page: 8 of 8, round, hearts and lives kept, silent while away (CHECKED on `23a436a817`, REL-52). Not asked this way: 7-10, 8-10, 10-10 |
| 7 | No dead ends | the lock: no level has moved but 4-4's line; 9-5 and 9-7 played to the exit with the pad and with the keys |
| 8 | Saves survive | above (CHECKED) |

"Games we love" names other makers' games by their titles alone: no logo, no picture, no character's name.

## Not checked, and known
- **No phone, and nobody has heard the sounds by ear:** all of it in Chromium at a phone's size; not in an iPhone's Safari either. The home page and the menus are the biggest change of the look since the game has a version: a look at them on a real phone is worth more than any row above.
- A player who runs the instant a stage starts: the board can still brush him for a moment (5-1, 6-4 upright; 3-1 sideways). 6-10 upright: the small board covers a corner of the lives' number for four seconds (REPORTED, ENG-W9HEAT).
- The General's own fight (10-10: when to jump at the glow) is not in this one: it waits for Matt.
- On a very slow line (1.6 Mbit/s), at 2-1 entered by Continue after a story not yet seen, the sheet of the river pieces comes 25 s and more after he stands (its times CHECKED; what shows until then was not looked at, and 0.10.35 not compared).
- Still open from before: 3-3 on Easy, its frogs on a slow line; downloads without a limit in `candidate.yml` and `build-apk.yml`; 8-10's leftover door.

---
_Generated by [Claude Code](https://claude.ai/code)_
