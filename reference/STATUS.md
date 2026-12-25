# Status (one page; rewritten, never appended). Lead: session_01FhBbYN8wYBCXvN3ZxMVwY8. Fri 12-25, 2:45 PM ET. RUNNING.

Rules: `reference/RULES.md`. CHECKED = the lead saw it; REPORTED = a helper said so. Every time comes from `date`.
The lead's branch: `claude/practical-hopper-ddpvwh` (the only one this session may push). Helpers read RULES.md, cards and methods from `ccr-30301e37-pzupmq`.
Everything before, with every hash and ruling: `reference/archive/status/2026-12-25-0012am.md`, and the pages it names.

## MATT'S WORDS THAT STEER
- 12-24, 10:55 PM: "After the merge lets start ahutting down for tonight". Done that night. 12-25, 11:38 AM: "Merry Christmas, Claude. Let's start up the project." Lane look 60 at 3:16 PM.
- 12-25, 12:51 PM, on finishing World 9: "You go through the list, and games we haven't played or used yet in this. Give me 3 options, and then you can design the levels." So: he taps one of three old games per level, 9-1 to 9-9; then stories, designs and gray sketches are the lead's, no more questions. He was told honestly: World 9 finished today about 0, all in gray sketches tonight about 60% if he picks by 2 PM.
- 12-23, 9:53 PM: "Let's push everything we can to GitHub." Finished work goes out as release PRs; he merges each ("Create a merge commit").
- 12-24, 1:26 PM: "You can make these decisions. You don't have to ask me for this stuff." Names, wording, design: the lead's. Releases, first pictures, spending: his.
- 12-24, 3:32 PM: "let's actually start working on World 8 and getting the prototypes down ... I will let you pick the best of all of them. And go from there."
- His bar: 4-9 "dont ever half ass a level like this again"; 7-2's flat faces "Never allow this quality ever". No level goes out before the lead has played it whole at phone size, both shapes, and Matt has seen pictures.

## WHAT IS OUT: 0.10.24, WORLD 7 (CHECKED)
PR 101 merged 10:56 PM, main 3de665660b4a00b3aa6b3e8981693a67f6aa3e8f. Website LIVE 12:08 AM (32 of 32 jobs, gh-pages e6cb19ca6, deployment success). APK v0.10.24-69, sent to him in the chat. Test link renewed, version 1798171379-3bf2.
Known faults in it, all told to Matt: 7-4 stutters about 1.3 s at each start; 4-8's monkeys see-through belly in five poses. Both cured for the next release.

## TODAY, IN THIS ORDER
1. RELEASE 0.10.25: MERGED by Matt 2:39 PM (PR 102), main f4ea3b3b5d093c174d96db1c55388dc966ad3fb5, tree the tested one (CHECKED). Publishing: APK run 51837865755, website run 51837865783 (about 45 minutes). REL-52 watches. THEN: APK into the chat as sloths-adventure-0.10.25.apk, and the TEST LINK (artifact 6f9a6a43-ac66-4d58-a876-d14b7a84d968, live version 1798171379-3bf2 = 0.10.24): its build lacks stage-files.json, smoke FAILS; DIRECT-63 mends the tool by 3:10 PM, then build, smoke, update.
2. WORLD 9: MATT PICKED at 2:38 PM: `reference/design/v2/w9-choice/matt-picks.txt`. DuckTales, Ice Climber, Ninja Gaiden Shadow, Super Mario Bros., Q*bert, Ghosts 'n Goblins, Angry Birds, Super Mario Galaxy, Montezuma's Revenge. Four writers since 2:39 PM, due 3:40: READ-1 (game), W8-PITCH-2 (player), W8-PITCH-1 (story), SCOUT-W6 (surprise): `w9-pitch-<n>.md` on their branches. The lead chooses; SCOUT-W7 reads hard; gray sketches tonight, no question to Matt.
   - Engine pieces and sizes: t-w7-scout e302a5c77d9645b8628902f9a5edce697962dd4d, reference/design/v2/w9-pieces.md. RULED: 9-5 from the side; no drawn flight line in 9-7; with the pogo stick in hand the leaf and the big punch are away.
   - ENG-W7DIG builds hot ground with shade as a piece of its own, and direct/world9.ts, by 4:15 PM.
3. WORLD 8 (0.11.0): ENG-W6MUD is the joiner. The trial join fits (page: t-eng-w6mud 8087d46f588ee8a8c9c040cbd4e77b3e1fbb7ed1, reference/qa-reports/ENG-W6MUD/w8-join/PAGE.md). Order: direct/world8.ts, 8-7 as the pattern, 8-6, 8-9, 8-2, the rest as they get ready, 8-3 before 8-4. RULED: `untimed` on a stage's row; third star never a run there; every level lays its find; no door asks for what is not laid; World 8's old sky file comes back.
   - "Ready for Matt" means looked at on the BUILT page (two levels stumbled over that today). The lead's page.sh takes four pictures of it.
4. NEXT RELEASE 0.10.26, joiner ENG-W6A on t-eng-w6a-26: ENG-W6MUD 5b8d71781974a8dac6e543d45aa00fe17f65ada0 in; ENG-LIGHT c2550c4d368ce4d7e07cedd80ba7c34f4d8138ac YES; ENG-BOTS2's pond (2-2) this evening; DIRECT-63's slow line; DIRECT-59's held thumb about 6:30 PM as one commit.
5. NOTHING IS BOUGHT: all of World 8 is made from our own paint.

## WAITING FOR MATT
Nothing blocks. Welcome: his words on the ten sketches, 8-6's parachute, 8-6 in paint (sent 11:16 PM), whether 8-5 is hard enough. Only he can open the lock, the seeds and the draw check for ENG-LIGHT's session (told once).

## WORLD 8: the plan is `reference/design/v2/w8-picks.md` (rulings at the bottom win). All nine are whole and playable in gray.
From every place he can stand or hang there is a way on or back. A toy's heart 80 to 110 s for a hand that knows it, the LEVEL 2:00 or more, never stretched for the clock. Each page stays as it is until Matt has played it. freshThumb.ts in every toy that puts him back.
| Level | Old game he picked | Builder | Where it is |
|---|---|---|---|
| 8-1 | Super Mario Bros. 3 | ENG-W5T | Phone: gray 4a48d7833 (page 031b2980-bed8-476f-b62c-3f27631df615, version 1798152170-4f22). PAINTED page `--toy w81p` 878d92b74ed2366a8b27f96be115ca6ee62fbb5e built and LOOKED AT (folder w81q); goes up, all files with mode replace, at DIRECT-58's yes about 3:05 PM |
| 8-2 | A Link to the Past | DIRECT-65 | PAINTED ON HIS PHONE 2:38 PM, told: aaa6f381d76fb539f85e1003795c235db358ae12 (page 86c4f584-227f-4857-bec2-f6ca03f3a333, version 1798227486-a2b1, folder w82x, `--toy w82`). Next hash (lashes, strip, door line off) only after both touch plays won. Then number commit, words |
| 8-3 | Donkey Kong Country | ENG-W5E | Phone: gray (page 6dea1718-f37a-4295-ae6a-162bcf6160a9, version 1798166203-1bcb, folder w83q). a335f4eb8 painted, the lead's play 113 s: monkeys wonderful; five orders (no yellow rings, night door, trunks and eyes back, 2:00, the tug at the end); whole at 5 PM, `--toy w83p` |
| 8-4 | Adventure Island | DIRECT-68 | Phone: gray (page 7aea96a2-c4be-45d1-b2ba-8ac8e528aa0d, version 1798165766-049a, folder w84s). Cured and painted 43a26794433979839138834e7502d425a78a6276, page built and LOOKED AT (folder w84t, `--toy w84level`); goes up at READ-2's yes |
| 8-5 | Klonoa | ENG-W5F | ON HIS PHONE: 526f71e1646543b806995dd5266cc4d45c7fe83d (page dde480d6-950a-4536-920b-eceb00d92473, version 1798173509-ac04, `--toy w85`). 36801ed6a: DIRECT-55 cold sideways: a big pleasure, but the moth grabs him back after a let-go; five orders, then DIRECT-55 again, then the page |
| 8-6 | Super Mario World | ENG-SWIM | PAINTED ON HIS PHONE, renewed 1:36 PM: f5aa51f64db90ed8601a9685e85ae9761286a6d8 (page 0a7b3e10-8e06-4d6f-ae70-0913ce227640, version 1798223780-edd9, `--toy w86`). GO to lay it as the level; words come to the lead |
| 8-7 | Lemmings | ENG-W6HERD | PAINTED ON HIS PHONE since 1:34 PM: 2497f202b4ba0f732b5caad74fa648400a97a26a (page 510441b0-99a7-431a-accd-4f0ee854a6c5, version 1798223648-eff4, `--toy w87p`), READ-2 YES. Suite 1,850 ok, none red so far; two tiny finds being cured |
| 8-8 | Mario Bros. 7800 | ENG-W6LIGHTS | Phone: gray (page b1e0f31e-fa57-49fb-829c-d196d6f64542, version 1798219465-7cd7, folder w88t). Painted 8d6c77e46: DIRECT-57 cold: a pleasure; four small orders, then DIRECT-57 looks, then the page. Name now "Light Sleepers"; words ruled |
| 8-9 | Abe's Oddysee | ENG-W6BASKET (signs ENG-W89) | Phone: gray 86a71c3b2 (page 6fe66560-6729-4a62-afcb-30f5a54488fe, version 1798221193-f261, folder w89y). 5599ca60889f80869f457db781214d5b923b53da all six orders in, DIRECT-56 plays it cold; the slate paint goes in, ten pictures next |
| 8-10 | the Monarch | DIRECT-65 | Phone: gray 6ac76214356a72103214615efe30d50fa309e3b4 (page c3eba8a1-0425-4b57-8134-eba33e359a82, version 1798167788-232c, `--toy w810`). DIRECT-62 PAINTS it since 2:41 PM, three stills about 3:25 PM; the play is frozen |

## THE RELEASE AFTER WORLD 7
ONE JOINER: ENG-W6A. Tree, order of joins, what each lane still owes: `reference/handoffs/after-world-7-tree.md` ("the last words" at its foot are the newest). Seventeen in; nothing of World 8 in it. Lock, seeds and draw check run on the joined tree.
- HELD FROM THIS RELEASE: the held thumb (first into the next one). 5-1's red one at x 15,229: a restless hand must be through within 3 falls in 18 of 20, else it is a real trap.
- LONG RUNS die when a container falls asleep: only as a tracked background task, in parts, each writing what is done.
- A TEST HAND LIFTS: every flick in a test or player lifts the finger after 0.1 to 0.25 s, and one run holds it.
- NO DRAWN THUMB, RING OR ARROW anywhere (Matt 10-26, 10-29): Dot and her words only.
- Player tools: thumbs live inside the page (`--inpage`).

## KEEP
Lane looks every 30 minutes while a lane runs; about 25 machines is the ceiling, one stays free for Matt; every lane's push carries [skip ci]. Hugging Face about $48 by the log, $10 stays.
