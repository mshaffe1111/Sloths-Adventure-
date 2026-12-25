<!-- the first line is the pull request's title; the text starts under it -->
# 0.10.26: "Three stars at the top": he waits after a fall, 7-8's third star, faster loading

**0.10.26, "Three stars at the top".** Head: `t-eng-w6a-26`, frozen at `d19f04f2c11a4179a9777834a4b73b4758993401` (tree `e3a499a472529945862654a83e5dad4e9486c28c`). Its full run on GitHub: 51855490143: STILL RUNNING (started 5:10 PM ET); do not merge before it is 37 of 37. The last commit that changes play is `ece8cc786`; after it come only the picture lists and the version. Built on 0.10.25 (PR #102, main `f4ea3b3b5d093c174d96db1c55388dc966ad3fb5`, which is in it).
**Merging:** please use **"Create a merge commit"** (the other two buttons would stop the live site from publishing).

## What a player gets
- **After a fall he waits for a new push.** Put back with the thumb still down, he ran straight off the same edge again: in 4-4 one held thumb lost all three lives within 12 seconds. Now that old push does nothing; lift, turn, flick or push anew, and he goes at once. Who goes on holding is told by Dot within a second: "Lift your thumb. Then push again." Through doors nothing changes: there the held thumb walks him on.
- **7-8 can give its third star.** It ends by itself, and its stars were counted a step before its end was: a climb without a scratch gave two. "3 stars on every stage" could not be earned. Whoever has two there gets the third by climbing it once more; old results are not changed.
- **Stages open sooner on a slow line, once more:** 4 to 6 seconds of 32 to 34 (on a slowed line in a browser, three times each, from the tap to standing; REPORTED, DIRECT-63: 4-3 32.1 to 26.1, 26.7 and 26.7 s, timed on the frozen commit; the others two joins before it: 6-2 34.1 to 28.5, 7-1 32.3 to 25.9, a new player's first 1-1 34.3 to 29.8). A level no longer fetches the guardians' big sheets or a dressing sheet it draws nothing from, music he has left behind stops coming, and his own sounds come first, all others once he stands. **The price, on such a line only:** the level's music starts 15 to 18 seconds after he stands, before 6 to 9.
- **A forest that comes late** on a slow line fades in without a stop; three pictures were unpacked in one frame, 215 to 290 ms in which nothing moved.
- **2-2's breathing ponds wait for who keeps falling.** A child who stopped to look on every lily pad was too late at the last one, every time: 10 falls in 10 tries. Now, after the second fall at a pond its pads stay up half as long again, after the fourth twice as long, till the stage starts anew; and Dot says how: "Don't stop on the pads. Keep hopping!" Whoever crosses in one or two tries sees no change, and Easy is as it was.
- **World 2's lantern, round door and town crier** are whole: the forest and the river shone through them.
- **World 7:** 7-7's hanging creeper is there from the start; when 7-4's floor cracks and goes, the picture no longer stops for a moment.
- **What's New** (the lead's yes): "After a fall I wait till you push again. I don't run off the same edge twice!" / "7-8 can give all three stars now. Every heart kept, all the way to the top!" / "At 2-2's ponds the lily pads wait for me now, if I keep falling in!" / "When the internet is slow, stages open a bit sooner again."

## What changed, join by join (on 0.10.25)
| Commit | From | In one line |
|---|---|---|
| `5c6b8fd5a` | ENG-W6MUD | World 2's lantern, round door and crier whole; hand-made levels load no dressing sheet they lay nothing from; a new check in CI: a new picture on no level's list is red |
| `dfe3a0a37` | ENG-W6A | The chunk check no longer passes over a folder it is given (tools only) |
| `3514f02c7` | ENG-LIGHT | 7-7's creeper comes with the level; 7-4's ground without its cracking floor is painted ahead, a square a frame |
| `5aed15dff` | ENG-W6MUD | 7-8's third star |
| `f25f65009` | ENG-LIGHT | A forest that comes while he plays is cut to size a slice a frame, then fades in |
| `7ec1d2a29` | DIRECT-63 | The test page has the levels' lists too (tools only) |
| `0d890fc33` | DIRECT-63 | The everyday touches (dust, sparks, splashes, feathers, wind) on a small sheet of their own, 138 KB; the guardians' two sheets, 748 KB, only where a level draws them; music he has left stops |
| `6a601e71c` | ENG-BOTS2 | A test player's skill at the ponds is proved by what it does, no longer by seven picked layouts (a test; the lead's ruling) |
| `b0aaca573` | ENG-BOTS2 | 2-2's breathing ponds |
| `08cea78d8` | DIRECT-63 | His sound pack in two: what he does himself first, the rest once he stands and before the music; a sound that is not in is silent, never late |
| `ece8cc786` | DIRECT-59 | THE HELD THUMB, above; one commit, can be taken out alone |
| `0ed7a9fe8` | ENG-W6MUD | The picture lists of all 102 levels recorded afresh on the joined tree; a test that no list names a guardians' sheet its level does not draw |
| `d19f04f2c` | REL-52 | Version 0.10.26 and What's New |

## The checks
| Check | On | By | Result |
|---|---|---|---|
| Every join read a second time, line by line | all of it, `d19f04f2c` | REL-52 | no line lost, no test deleted or skipped, no known list grew; replaced sheet lists name fewer sheets, a new test holds the rule both ways; the river tests stand on other seeds at the same bounds, with new rows over seeds nobody picked, and the seeds that went out still cross (CHECKED) |
| Who draws from the guardians' sheets | `0d890fc33` | REL-52 | every drawing looked up: only what the loader knows (CHECKED) |
| Types, generality, known lists, picture sizes, times, chunk sizes, the new list check | `d19f04f2c` | REL-52 | pass (CHECKED) |
| The picture lists | `d19f04f2c` | REL-52 | 102 levels, none empty, all 792 files there; what went is the two guardians' sheets (93 and 76 levels) and the dressing sheets of Worlds 3 to 7; asked over 1,632 builds, no level draws a guardians' sheet that its list lacks (CHECKED) |
| 2-2's pond: its seven tests; the pads change on 2-2 alone, of 102 levels; a restart sets them back; the new proof of the test player's skill, broken on purpose | `0949a72e1` | REL-52 | 7 of 7; and red as it must be when broken (CHECKED) |
| 4-4 with a real thumb laid down for 12 s and never lifted, upright and sideways | live 0.10.25 against `d19f04f2c` | REL-52 | live: three lives, game over; now: one life, Dot's line after 0.8 to 0.9 s, a new push moves him (CHECKED) |
| The sound pack | `08cea78d8` | REL-52 | 278 takes are 160 and 118, byte for byte the same (CHECKED) |
| Everyone who sets him down says whether it is a loss or the way on | `ece8cc786` | REL-52 | each read at its place; a test holds the list (CHECKED) |
| 7-8 climbed whole on the built page, before and after, both ways up | `5aed15dff` | ENG-W6A | two stars live, three with the cure, all five hearts kept (REPORTED) |
| The whole suite and every gate, run 51855490143 | `d19f04f2c`, the frozen commit | GitHub | STILL RUNNING (started 5:10 PM ET); do not merge before it is 37 of 37 |
| The same before the lists, runs 51846036264 and 51851057777 | `0949a72e1`, `ece8cc786` | GitHub | 36 of 37 jobs green each; the one red both times is the new list check, which waited for the lists (CHECKED) |
| Paint check, three parts, 102 stages; tierBots, all 320 runs of the record; the engine tools' tests; the 1-1 seed check; padRide with the ponds' new proof | `ece8cc786`, before the lists and the version | REL-52 | PASS, no known breach left; 9 of 9; 66 of 66; 161 of 161 seeds clean on both settings; 27 of 27 (CHECKED) |
| The layout lock, 3,264 builds | `ece8cc786`, the last commit that changes play | ENG-W6A | all 102 stages the same as in 0.10.25, no error (REPORTED) |
| Draw gate, all its levels; clip, 46 known, none new | `e004d8098` | ENG-W6A | PASS (REPORTED) |
| Draw gate, clip, slots, green, keyboard, coverage | `d19f04f2c` | GitHub | STILL RUNNING in 51855490143; green on `ece8cc786` in run 51851057777 but for the lists (CHECKED) |
| The lists' check on the built page, 10 levels; types; 123 tests on the lists, the version and the words; the build and its chunk sizes; What's New looked at both ways up | `d19f04f2c` | ENG-W6A | PASS (REPORTED) |
| Every test file the held thumb can reach, 637 of them | `ece8cc786` | ENG-W6A | 636 green; the one red is `validate.test.ts`, with the same four old reds as before this release (R-165.139; in no CI job) (REPORTED) |
| Played on the built page of the frozen commit, a test player's thumbs, Normal, upright and sideways: 2-2, 4-3, 4-4 and 5-1 (a child's hand), 7-8 | `d19f04f2c` | the lead | the door reached in all ten, no heart and no life lost, page and recording never apart (REPORTED) |

## Play Store §6
| # | Item | Proof |
|---|---|---|
| 1, 2 | Insets; Back on a new screen | clipcheck PASS on `e004d8098`, 46 known, none new (REPORTED); on the frozen commit STILL RUNNING in 51855490143; no new screen |
| 3, 4 | Nothing sent, nothing loaded from the web | the store build of `d19f04f2c`: "Store build check passed", no tracking, ads, collector, service worker or outside addresses; both sound packs are in it (CHECKED) |
| 5 | Sound stops in the background | 1-2, 2-2, 4-4, 5-1, 7-7, 7-8 and 9-3 on the page of `d19f04f2c`: on while he plays, stopped while the app is away, on again after Resume (CHECKED) |
| 6 | Leaving, coming back and rotating keep the place | the same seven, turned sideways and back, sent away, brought back: place, flag, lives, hearts, score and petals stay, no page error (CHECKED) |
| 7 | No dead ends | the level check with "is there a way back?" on `d19f04f2c`: 4-4, 4-9, 7-1, 7-2, 7-4, 7-6, 7-7, 7-8, both settings, pass (CHECKED); the lock on `ece8cc786`: no layout moved (REPORTED) |
| 8 | Saves survive | a finished 0.10.25 save (100 stages, 47 finds, 100 trophies) opened on the store build of `d19f04f2c`: 126 keys, none lost, none changed, every find and medal there, no page error (CHECKED) |

## Not checked, and known
- **The bots' record passes on a larger sample than before, and exactly on its bound.** The expert on Normal in 1-1 is put back 80 times on layouts 1 to 160: 0.50 a run, and 0.50 is the most allowed. The old sample was layouts 1 to 40; there he has 25, 0.63 a run (18 before this change), which would be over. The lead ruled for 160 before they were run, because forty say more about luck than about him; on layouts 41 to 160 nothing rose (57 before, REPORTED; 55 now, CHECKED). The bound itself is untouched.
- **2-2 with two other hands** could not be replayed: the replay goes apart from its recording at a lily pad (32 px, frame 480). The same tape goes apart at the same frame on live 0.10.25, so it is the tool, not this release (REPORTED, the lead). **7-9** cannot be played by this tool, because of its halls. None of it was a real phone.
- **7-8's third star** on its end card was seen on `5aed15dff`, not on the frozen commit.
- **The lists' own tool** (`recordfiles --check`): run by ENG-W6MUD on all 102 levels of the frozen commit: 101 hold all they ask for, one does not (REPORTED). 10-9's list lacks the mushroom's sheet (`props/bounce.webp`), which only some of its rolled layouts have; 10-7 can miss it too, in 2 of 16 layouts by count. Such a layout still gets the picture, it asks for it as it opens; it is only not fetched ahead. GitHub's check walks ten fixed levels, these two not among them. The cure, a recorder that names what any layout can have, is for the next release.
- **For later:** whoever opens the world map still fetches one of the guardians' sheets (507 KB) for one small picture of World 10.
- **No phone;** the slow line is a slowed line in a browser.
- **A slow line is still slow:** 26 to 30 seconds from the tap, and a brand-new player waits about 31 seconds for the title before that.
- **Still open from before:** 7-4's slide costs an ordinary thumb hearts, two of them about a second apart; 7-4's thin dark line sideways; "four minutes" against 7-9's card; 5-3's small flag upright; the end-of-world card over some stars.

---
_Generated by [Claude Code](https://claude.ai/code)_
