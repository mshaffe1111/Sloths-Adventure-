0.10.35: Quick feet (the title whole on short screens; levels open faster; the talk after a guardian is there at once)

**0.10.35, "Quick feet".** Head: `release-0.10.20`, frozen at `9d060b8a122ee49fff16690cf195022a79f26937` (tree `34f9bdfacc8807a38913fb68a836690074944df7`): ENG-W6MUD's frozen tree `e7d5b5691230684289c48678651edbd061bd6c6f`, ENG-W5G's cure at 320 px `5035b0497f6a4b43889478c9e11367e309680108` (two CSS rules for 340 px and under), and on them only REL-52's papers. Its full run on GitHub, [53192008644](https://github.com/mshaffe1111/sloths-adventure-/actions/runs/53192008644): green, 45 of 45 jobs (1-1, 3:46 PM ET). From its logs: 1,510 test files, each run once, 12,481 tests, none red (CHECKED). A first run, [53186273858](https://github.com/mshaffe1111/sloths-adventure-/actions/runs/53186273858) on `1bc844bb2f`, was red in one step, the clip check, at 320 px wide: "How to Play" stood 3 px wider than its box, and "Night-Wing Monarch", which only the check puts there, was cut on the boss's bar of 10-10 (43 of 45 jobs green, one cut off by the second push). The cause: GitHub's browser gives every letter whole px and ours does not. Cured where the words stand, no check touched. Built on 0.10.34 (PR #110, main `a2c8b5552796431290641facf03cdfe481b24135`, which is in it): merged on that main in a trial: no conflict, and the tree is the tested one to the byte (CHECKED).
**Merging:** please use **"Create a merge commit"** (the other two buttons would stop the live site from publishing).

**Changed in how the game is checked, please read:** the clip check asks the title at fourteen sizes now, with a notch and without (it asked one), 3 px clear of the sides, and all guardians' names on the bar at seven widths. The ten world tests put their walker together once for a file and take a third of the time; every guardian is fought to his end there by a hand that wins, and a world is red where the hand does not win. No limit and no check got weaker.

## What a player gets
- **The title is whole on small phones,** upright and sideways, with a notch and in a phone's browser: World Map, Story, Satchel and How to Play hung off the bottom on short screens, words and all, and sideways "Refresh game" lay over World Map. And from 361 to 370 px wide "How to Play" ran off the side (REL-52's find, as old). 412 x 915 and 915 x 412 are as they were (REPORTED, ENG-W5G).
- **A level opens faster.** The frames that are drawn under the title card, and that nobody sees, no longer unpack the whole forest. Measured beside 0.10.34, a level comes 0.4 to 0.9 s sooner from Continue to play (seven pairs on each of three levels, sooner in 19 of 21; REPORTED, ENG-W9HEAT), and sooner from the map too (REPORTED, ENG-W6A). The title's two figures are unpacked beside the game, not in its way.
- **The talk after a fight is there at once.** After 7-10, 9-10 and S-1 its figures came only when the talk had begun, and on a poor line the Drake sat there alone. Now they are fetched while he plays, the painting first.
- **The General's name is whole on his bar** in 10-10; at 390 px it read "GENERAL IRON-CLA...". (His is the only bar with a name; the check asks all ten names on it.)
- **6-10, last course:** who stands still hears Flicker's help every 11 s, no more every 4.
- **9-2:** black rock over his head answers a butt with a puff of dust and a knock. No crumbs: those are what gives.
- **What's New:** "The front page fits short screens now." / "Stages open a little faster. My feet hardly cool off." / "After a guardian, everybody is on time for the talk. Even me."

## What changed
| From | In one line |
|---|---|
| ENG-W6MUD | the one join; the version |
| ENG-W5G | the title on small phones, in two parts; the General's name on his bar; 9-2's dust |
| ENG-W6A | no forest unpacked for a frame nobody sees |
| ENG-STEPFOOT | the talk fetched while he plays; every guardian fought to his end in the tests; the ten world tests |
| ENG-W6BASKET | 6-10's help |
| ENG-W6LEAF | the old builders of Worlds 1, 3 and 4 out of the game's script, for tests alone: 173 KB less (58 KB zipped) |
| REL-52 | second reader; the store build, the save, the title at every width |

## What was checked
| What | On | Who | Result |
|---|---|---|---|
| The changed lines of the game's code since 0.10.34, all of them | `72eb865c0e`, and what differs from there to `e7d5b56912` | REL-52 | no fault but the title at 361 to 370 px, cured since (CHECKED by reading and by measure) |
| The old builders' file against the one it came from, line by line | `72eb865c0e` | REL-52 | moved; only comments and imports differ (CHECKED) |
| Every level without that file: 1-1 to 10-10 and S-1, both settings, four layouts | `72eb865c0e` | REL-52 | 808 builds, none fails, none empty (CHECKED) |
| The title, every px from 320 to 430 wide at twelve heights, the store's and the website's, with our letters and with GitHub's | the head's tree | REL-52 | 1,266 sizes each: nothing off the screen, nothing over another (CHECKED). At 341 to 345 wide "How to Play" stands 1 to 4 px from the side, whole |
| The title sideways, 15 sizes | `72eb865c0e` (nothing for sideways has changed since) | REL-52 | clean (CHECKED) |
| Every guardian's name on 10-10's bar, at every width a phone gives it | `72eb865c0e` | REL-52 | 6,314 cases, none cut, none smaller than it must be; 71 were cut before (CHECKED) |
| A finished save of 0.10.34, opened by this version | the head's tree | REL-52 | 120 keys, none lost, none changed, no page error (CHECKED) |
| Store build with its test | the head's tree | REL-52 | pass, 5 of 5 (CHECKED) |
| All quick gates and the keyboard check | `1bc844bb2f`; and in GitHub's run on the head | REL-52 | pass (CHECKED) |
| A kept start is the slow way's level, 18 lists, 432 starts | `1bc844bb2f` | REL-52 | alike in every part (CHECKED) |
| The full test list in seven shares | `72eb865c0e` | DIRECT-61, DIRECT-63, ENG-W5F, ENG-W6LIGHTS, ENG-W6HERD, ENG-W5D, ENG-W5T | 1,575 of 1,575 files, no red at any time (REPORTED) |
| The lock against 0.10.34: 103 levels, both settings, 3,296 builds | `72eb865c0e` | ENG-W6MUD | 103 of 103 the same (REPORTED) |
| The clip check, whole, with GitHub's letters | `5035b0497f` | REL-52 | pass, nothing new (CHECKED) |
| The clip check, whole, with our letters, on each of three trees | `72eb865c0e`, `e7d5b56912`; and `5035b0497f` | W8-PITCH-2; ENG-W5G | pass, nothing new (REPORTED) |
| The clip check, whole, with our letters, once more | `5035b0497f` | REL-52 | pass, nothing new (CHECKED) |
| The drawing check, all three parts | `72eb865c0e` | ENG-W9HEAT, DIRECT-62, ENG-W6LEAF | 80 of 80 plays pass (REPORTED) |
| The paint check, all three parts | `72eb865c0e` | ENG-W5H | pass, 103 levels (REPORTED) |
| The start beside 0.10.34's, filmed, 16 pairs | `72eb865c0e` | ENG-W9HEAT | the same picture (REPORTED) |
| How long a start takes beside 0.10.34's | the join | ENG-W9HEAT, ENG-W6A | sooner in 19 of 21 pairs, by 0.4 to 0.9 s (REPORTED) |
| 9-10's scenes beside 0.10.34's on a poor line | `72eb865c0e` | ENG-STEPFOOT | better in two, the same in two, worse in none (REPORTED) |
| Played by touch | `72eb865c0e` | ENG-W6BASKET, ENG-STEPFOOT, ENG-W5G, the lead | 6-10 twice, 9-10 three times; 9-2; 4-10; the title and the names (REPORTED) |

What was asked on `72eb865c0e`, `e7d5b56912` or `1bc844bb2f` (the first head) holds for the head: from the first of them on only two lines of What's New, two style sheets (`index.css`, `hud.css`) and the clip check itself differ.

## Play Store §6
| # | Item | Proof |
|---|---|---|
| 1, 2 | Insets; Back | the title, with a notch and without: the clip check, whole: pass, nothing new (CHECKED) |
| 3, 4 | Nothing sent, nothing loaded from the web | "Store build check passed" on the head's tree, its test 5 of 5 (CHECKED). 219.3 MB unpacked, 0.2 MB less than 0.10.34 |
| 5, 6 | Sound in the background; leaving and rotating | all eight guardians on the frame (6-10, 1-10, 2-10, 3-10, 4-10, 5-10, 9-10, S-1), in round two: turned both ways, sent away, brought back; the round, hearts and lives stay, silent while away, sound back with Resume (CHECKED on `1bc844bb2f`, REL-52). Not asked this way: 7-10, 8-10, 10-10 |
| 7 | No dead ends | no level has moved (the lock: 103 of 103, REPORTED) |
| 8 | Saves survive | above (CHECKED) |

## Not checked, and known
- **No phone, and nobody has heard the sounds by ear:** all of it in Chromium, at a phone's size. Not in an iPhone's Safari either.
- 7-10 in the tests that ask the talk after a fight: there the win was given, not fought; 9-10 was really fought.
- 10-10's fight says that the glow must be hit, not that it takes a jump.
- 3-3 on Easy: its frogs may come a moment late on a slow line; the reason has not been found (REPORTED, ENG-STEPFOOT).
- Still open from before: downloads without a limit in `candidate.yml` and `build-apk.yml`; 8-10's leftover door.

---
_Generated by [Claude Code](https://claude.ai/code)_
