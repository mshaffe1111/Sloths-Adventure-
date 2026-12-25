**DRAFT (REL-52, 12-25). The lead opens the pull request. OPEN means: not proved yet. More joins may come this evening.**

**0.10.26, "Three stars at the top"**. Candidate: `t-eng-w6a-26`, read up to `0949a72e1c3b1ff1dc173b2a881f72affe79604f`; the frozen commit and its GitHub run: OPEN. Built on 0.10.25 (PR #102, main `f4ea3b3b5d093c174d96db1c55388dc966ad3fb5`, which is in it).
**Merging:** please use **"Create a merge commit"** (the other two buttons would stop the live site from publishing).

## What a player gets
- **7-8 can give its third star.** It ends by itself, and its stars were counted a step before its end was: a climb without a scratch gave two. "3 stars on every stage" could not be earned. Whoever has two there gets the third by climbing it once more; old results are not changed.
- **Stages open sooner on a slow line, once more:** 1 to 4 seconds of about 32 (measured on a slowed line in a browser: 4-3 32.1 to 31.0 s, 6-2 34.1 to 32.7, 7-1 32.3 to 28.5, a new player's first 1-1 34.3 to 32.8). A level no longer fetches the guardians' big sheets or a dressing sheet it draws nothing from, and music he has left behind stops coming.
- **A forest that comes late** on a slow line fades in without a stop; three pictures were unpacked in one frame, 215 to 290 ms in which nothing moved.
- **2-2's breathing ponds wait for who keeps falling.** A child who stopped to look on every lily pad was too late at the last one, every time: 10 falls in 10 tries. Now, after the second fall at a pond its pads stay up half as long again, after the fourth twice as long, till the stage starts anew; and Dot says how: "Don't stop on the pads. Keep hopping!" Whoever crosses in one or two tries sees no change, and Easy is as it was.
- **World 2's lantern, round door and town crier** are whole: the forest and the river shone through them.
- **World 7:** 7-7's hanging creeper is there from the start; when 7-4's floor cracks and goes, the picture no longer stops for a moment.
- **What's New** (the lead's yes): "7-8 can give all three stars now. Every heart kept, all the way to the top!" / "At 2-2's ponds the lily pads wait for me now, if I keep falling in!" / "When the internet is slow, stages open a bit sooner again." / "World 2's lantern, the round door and the town crier are whole again." (With the held thumb: "After a fall I wait till you push again. I don't run off the same edge twice!" goes first and World 2's line goes out.)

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
| OPEN | ENG-W6MUD | The picture lists recorded again on the last tree. Until then every level's list still names the guardians' sheets, and the new check is red (CHECKED on `e004d8098`) |

## The checks
| Check | On | By | Result |
|---|---|---|---|
| Every join read a second time, line by line | up to `0949a72e1` | REL-52 | no line lost, no test deleted or skipped, no known list grew; three replaced sheet lists name fewer sheets, a new test holds the rule both ways (CHECKED) |
| Who draws from the guardians' sheets | `0d890fc33` | REL-52 | every drawing looked up: only what the loader knows (CHECKED) |
| Types, generality, known lists, picture sizes, times, chunk sizes; every test file in one of the twelve parts, once | `e004d8098` | REL-52 | pass; 1,322 files (CHECKED) |
| 2-2's pond: its seven tests; the pads change on 2-2 alone, of 102 levels; a restart sets them back; the new proof of the test player's skill, broken on purpose | `0949a72e1` | REL-52 | 7 of 7; and red as it must be when broken (CHECKED) |
| 7-8 climbed whole on the built page, before and after, both ways up | OPEN: the hash | ENG-W6A | two stars live, three with the cure, all five hearts kept (REPORTED) |
| The whole suite and every gate | OPEN | GitHub | OPEN |
| Lock, draw gate, seeds, paint, bots, clip, slots, green, coverage | OPEN | OPEN | OPEN |
| Played by touch | OPEN | the lead | OPEN |

## Play Store §6
OPEN, all eight, on the frozen commit: store build, a finished 0.10.25 save, sound, turning, no dead ends.

## Not checked, and known
- **No phone;** the slow line is a slowed line in a browser.
- **A slow line is still slow:** about 30 seconds from the tap, and a brand-new player waits about as long for the title before that. His sound pack, 1.1 MB, is fetched first of all; cutting it in two would win most of 4 seconds more (DIRECT-63's proposal, not built).
- **Still open from before:** 7-4's slide costs an ordinary thumb hearts, two of them about a second apart; 7-4's thin dark line sideways; "four minutes" against 7-9's card; 5-3's small flag upright; the end-of-world card over some stars.
