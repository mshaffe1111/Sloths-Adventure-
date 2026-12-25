**0.10.25, "Up and over, in one stroke".** Candidate: `t-eng-w6a`, frozen at `9cb9895ccb57ebea320607f19efc3b72e9c5fdcc` (tree `33ff2422d6566d29886b495cc3d4bcfe42a923d0`). Its full run on GitHub: 51830632276, 37 of 37 jobs green. Built on 0.10.24 (PR #101, main `3de665660b4a00b3aa6b3e8981693a67f6aa3e8f`, which is in it).
**Merging:** please use **"Create a merge commit"** (the other two buttons would stop the live site from publishing).

## What a player gets
- **The thumbs.** One stroke up and over steers him from anywhere, and a quick flick is never lost, even when the other thumb lands at the same moment. The curl at a flick's end turns nobody round.
- **Stages open sooner on a slow line.** The next level's files are fetched before he needs them, and in the order of what they are worth: the ground and Pokey first, the far forest last. On the website the offline store, which on a first visit brings the whole game, steps aside meanwhile and goes on by itself; the Android app has no such store.
- **7-4** no longer stutters in his first steps, and its slide is lighter to draw.
- **World 4's monkeys, World 1's coati and white hibiscus, and Meeca on the title** are whole again: one saw the forest through them. 34 painted plants and flowers are whole too.
- **The story pictures, all worlds:** nothing flat drawn over the paintings any more, each at its right size held upright. The ending stands where it says it stands: home at home, the collars and the reunion in World 10, tea at four at the Queen's table with the General in the chair.
- **What's New** (the lead's yes): "One stroke up and over steers me from anywhere. And a quick flick is never lost!" / "7-4 sets off smoothly now. No more stutter in my first steps!" / "World 4's monkeys, and Meeca on the title, are whole again. No forest shines through!" / "When the internet is slow, stages open sooner. The floor first, the forest after!"

## What changed, join by join (on `281897ead`, 0.10.24's head)
| # | From | In one line |
|---|---|---|
| 1 | DIRECT-64 | 4-9: nobody gets on to a door's walls any more, and so not into the shaft between them (open on Easy, live); 7-1's last gate runs up out of the picture |
| 2 | ENG-W6MUD | 34 painted plants and flowers whole; in World 7 none stands half in the air at the end of its ground (7-6) |
| 3 | DIRECT-62 | Story pictures in our own paint: no drawn webs, bands, cones or second moons; the ending's home at home |
| 4 | ENG-W7DIG | 7-6: a fresh push up under his own roof does what a held one does |
| 5 | DIRECT-62 | World 7's words: five start cards and 7-5's end card say what the level is; the eleventh chair is named and in view |
| 6 | DIRECT-62 | Story pictures 1 to 4: the collars and the reunion in World 10's light, Meeca at her desk and window |
| 7 | ENG-LIGHT | 7-9's stones are kept ready in squares, not laid anew each frame |
| 8 | ENG-W6MUD | Plant 24 grows where the torn plant 20 did, in Worlds 3, 5, 8 and 10 |
| 9 | DIRECT-62 | Story pictures 5, 6 and 10: the snail, the squirrels and their sign, Dot white with flour |
| 10 | ENG-W7DIG | World 7's last doors say their whole sentence |
| 11 | DIRECT-62 | Tea at four, the scarf, the carving; the old tea painting is out of the game |
| 12 | ENG-W6MUD | 7-2: one stone 60 px nearer the wall; a child no longer flies over it and falls a whole storey |
| 13 | ART-W6 | One stray row of paint out of World 8's middle sky; no live level shows it |
| 14 | ENG-LIGHT | 7-4's slide: its dark scene at three quarters of the size while it rushes, whole when it stands |
| 15 | ENG-STEPFOOT | THE CONTROLS, above; one commit, can be taken out alone |
| 16 | ENG-BOTS2 | 7-2's scripted child begins the wall again after a lost life (a test) |
| 17 | DIRECT-63 | The next level's files before he needs them; one commit, can be taken out (with 27) |
| 18 | ENG-LIGHT | 7-6 and 7-2: nothing is drawn under the falling carving; a square of ground takes only its own part of a bank's underside |
| 19 | ENG-LIGHT | The stone sentry's edge and spear are smooth in 7-8 and 7-9 |
| 20, 21 | DIRECT-52 | World 7's short slabs and long ledges have pictures of their own length, nothing pressed or pulled |
| 22 | REL-52 | GitHub's tests in twelve parts, the two longest test files cut into five (no game code): this full run took 35 minutes, 52 before |
| 23, 25 | ENG-W6MUD | World 4's monkeys: bellies, hands, feet, ears and tongues, all thirteen poses |
| 24 | ENG-LIGHT | 7-4 makes its slide's pictures ready under the title card, not in his first second |
| 26 | ENG-W6MUD | World 1's coati and hibiscus whole; two mushrooms and a butterfly without another tree's corner |
| 27 | DIRECT-63 | The floor before the forest; three of Pokey's clips after the opening, painted poses stand in |
| 28 | ENG-W6MUD | Meeca on the title: eyes, headband, bib and shoes whole |
| 29 | ENG-W89 | Worlds 6 and 7: trunks sawn off flat at the ground strip's edge are stumps with a top |
| 30 | ENG-LIGHT | 7-4's title card: those eight pictures are made one at a time, so the card does not stand still for all of them |
| last | DIRECT-63, REL-52 | The picture lists of all 102 levels recorded again on the joined tree; version 0.10.25 and What's New |

## The checks
| Check | On | By | Result |
|---|---|---|---|
| The whole suite and every gate, run 51830632276 | `9cb9895cc`, the frozen commit | GitHub | 37 of 37 jobs green, 1:39 to 2:14 PM ET, 12-25 (CHECKED) |
| The same before it, run 51823065716 | `36f09cb7b` (joins 1 to 28) | GitHub | 37 of 37 jobs green (CHECKED) |
| The open suite on two machines: every file that the joins can reach | joins 22 to 25 | ENG-W6A, REL-52 | REL-52: 567 files, no red (CHECKED); ENG-W6A: 446 less the 133 answered here, all green (REPORTED) |
| The tree rebuilt from 0.10.24's head with the lead's page alone, by a second pair of hands | joins 1 to 22 | REL-52 | the same tree to the last byte, `d6592bd96d95263bceca028b3b7c03700c8fceba` (CHECKED) |
| Every join read a second time | all of it, `9cb9895cc` | REL-52 | no line of either side lost; no test file deleted, none skipped, no known list grew; every replaced test line read, none looser (CHECKED) |
| Types, generality, known lists, picture sizes, times | `9cb9895cc` | REL-52 | pass (CHECKED) |
| The picture lists | `9cb9895cc` | REL-52 | 102 levels, none empty, all 793 files there, the new pictures in the lists of the worlds that draw them (CHECKED) |
| The layout lock, 3,264 builds | `9cb9895cc` | ENG-W6A | no error; outside World 7 only 4-9's platforms differ from 0.10.23, as meant (REPORTED) |
| Paint check, three parts, 102 stages | `36f09cb7b` | REL-52 | PASS, no known breach left (CHECKED) |
| tierBots; the engine tools' tests; the 1-1 seed check | `36f09cb7b` | REL-52 | 9 of 9; 66 of 66; 161 of 161 seeds clean on both settings (CHECKED) |
| Draw gate, all its levels; green, 1,292 pictures; keyboard; clip, 46 known, none new | `36f09cb7b` | ENG-W6A | PASS (REPORTED); all asked again on the frozen commit by run 51830632276 |
| Slots, 3,264 builds, no slot | `0fd4e665b` (joins 1 to 26) | ENG-W6A | PASS (REPORTED); asked again by run 51830632276 |
| Build and chunk sizes; the hang tool names nothing in World 7 | `9cb9895cc` | ENG-W6A | PASS (REPORTED) |
| Coverage | `9cb9895cc` | ENG-W6A | PASS, 5 known gaps, none new (REPORTED); green on `36f09cb7b` in run 51823065716 (CHECKED) |
| Played on the built page, start to door, upright and sideways: 4-8, 4-9, 6-1, 7-2 (a grown hand and a child's), 7-6 | `ddb8e5473` with main | the lead | all reach the door; nothing wrong seen that is not named below. In 4-8, 7-2 and 7-6 the taped hand passes over the puzzle rooms (4, 27 and 3 of them): those were played by their builders and readers, not by the lead (REPORTED) |
| 7-4 in the real game, from the hall to the door, real touches with an ordinary late thumb, Normal, upright and sideways | `9cb9895cc` | the lead | the door both times, 217 and 205 s; 4 and 2 hearts lost, all of them on the slide, no life lost, no page error, nothing wrong seen; on the level's test page a grown hand and a child's, both ways up, 4 of 4 through (REPORTED) |
| 1-2 on the built page, start to door: Normal upright and sideways, Easy upright | `9cb9895cc` | REL-52 | the door three times out of three, 123 and 127 s, no heart and no life lost, no page error; every still looked at (CHECKED). A test player's thumbs, given to the page's own controls frame by frame; no finger on glass |

## Play Store §6
| # | Item | Proof |
|---|---|---|
| 1, 2 | Insets; Back on a new screen | clipcheck PASS on `36f09cb7b`, 46 known, none new (REPORTED); again in run 51830632276; no new screen |
| 3, 4 | Nothing sent, nothing loaded from the web | the store build of `9cb9895cc`: "Store build check passed", no tracking, ads, collector, service worker or outside addresses, and neither the picture lists nor the offline store's helper is in it (CHECKED) |
| 5 | Sound stops in the background | 1-2, 4-8, 4-9, 6-1, 7-2, 7-4 and 7-6 on the page of `9cb9895cc`: on while he plays, stopped while the app is away, on again after Resume (CHECKED) |
| 6 | Leaving, coming back and rotating keep the place | the same seven, turned sideways and back, sent away, brought back: place, flag, lives, hearts, score and petals stay, no page error (CHECKED) |
| 7 | No dead ends | the lock: no layout outside World 7 moved but 4-9's, which closes a dead end; the level check with "is there a way back?" on `9cb9895cc`: 4-9 and all ten of World 7, both settings, pass (CHECKED) |
| 8 | Saves survive | a finished 0.10.24 save (100 stages, 47 finds, 100 trophies) opened on the store build of `9cb9895cc`: 126 keys, none lost, none changed, every find and medal there, no page error (CHECKED) |

## Not checked, and known
- **7-4's slide is still the place that costs hearts:** an ordinary late thumb lost 4 of 5 there upright and 2 sideways; nobody lost a life.
- **No phone.** Frame times were read on a machine with no graphics chip; the slow line is a slowed line in a browser here, not a real one.
- **Not looked at by REL-52:** the story pictures, Meeca on the title and most of the repaired animals on the running page (the coati and the white hibiscus were, in 1-2); the lanes and the lead saw them (REPORTED).
- **Left for later:** the held thumb (DIRECT-59); World 8; World 7's old generator, about 2,650 lines, goes out after this release; of 0.10.24's list these four are still open: 7-4's thin dark line in the back wall sideways (x 5,275) and two faint specks upright; "four minutes" in the opening against 7-9's card; 5-3's small flag and petals upright; the map's end-of-world card over some stars on very small screens.

---
_Generated by [Claude Code](https://claude.ai/code)_
