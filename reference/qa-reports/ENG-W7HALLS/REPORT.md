# 3:20 PM, 12-24: 7-9 IN STONE, LOOKED AT AND CURED BY ITS BUILDER

**c20c190c10b3f6f8dee13de1c1f9307ed3f9010a**, one commit on t-eng-w6a 22391befcfd31e16ea59644569a7a4383a05a7ea; it merges without a conflict into 05dd587e75. To fetch it:

    git fetch origin t-direct-59 t-eng-w6a && git show origin/t-direct-59:reference/qa-reports/ENG-W7HALLS/w7hold-2.bundle > /tmp/w7hold-2.bundle && git fetch /tmp/w7hold-2.bundle w7hold-2

**What a player saw that was wrong, now cured** (drawing only, but for the last):
1. The long fingers at the ends of a ride vanished as the floor landed and grew again. They hold through the landing and fold away once.
2. A ride's petals changed their kind as they swayed, and were small. One pink blossom, bigger on a ride.
3. A hard black box stood at the stair of hall 4. The whole picture goes dark, as at the doors.
4. Lying down, sky showed past the end of the wall: right of hall 8, and left of the great face each time it is shown whole. Measured (the halls at 667, 844 and 932 px wide, the face at 844 and 932): the house now goes on past every edge.
5. The house drew a third more than is seen (ART-W6's find). Out.
6. "Try over here." came up in hall 8 on Easy and pointed at the way in. A piece may now say it `helps` him itself, and then the guide's stuck watch is quiet (one line in engine.ts).

**Trap finder** (DIRECT-64's stricter one, 35354f2a57; Normal and Easy; `trapfinder.txt`): the level whole and each hall and the face alone. The whole level says "nothing", but it only ever gets round hall 1 (32 places): a finder that solves no room does not pass a door that wants all four. So each hall alone is what counts. All clean but one line:
> hall 8, floor three, 12 places: 0 plain moves out, 0 of 24 wild runs out

**It is not a trap in the game.** The finder sets him on that floor from nowhere, with every piece back at its start. In the game he gets there alone only by a fall through a hole, and the fall lays the open hand that lifts him back. Tried (`wild79.test.ts.txt`, the real engine): any thumb for 4 to 44 s in halls 6, 7 and 8, broken off anywhere, then a hand that wants out. 598 runs, 598 out by the door, the longest 31 s; 68 of them began alone on that very floor. By the rule itself, each hall in every way it can come to lie: locked in, 0.

**Flags, hearts and finds: 7-9 has none**, on either setting, by plan (each door is the place a lost life brings him back to). What hangs in it is petals, and they are drawn after the house, the hands and the sentries.

**Played on the registered 7-9 with real touches, petals on.** No heart lost and no page error in any of the four:

| | on the card | thumb off | longest | petals |
|---|---|---|---|---|
| Normal, upright | 2:08 | 42.7 s | 2.2 s | 59 |
| Normal, sideways (before the last cures) | 2:29 | 50.7 s | 2.5 s | 58 |
| Easy, upright (before the last cures) | 2:20 | 41.2 s | 1.9 s | 52 |
| Easy, sideways | 2:21 | 55.1 s | 2.8 s | 62 |

The two later plays were on this hash but for how far the wall beside the face goes (cure 4), which they showed me.

**CHECKED on c20c190c1:** types; 27 tests (face, view, stone, backdrops); draw check PASS of 7-59 (the level whole) and the face alone, both ways up; clip check PASS (82 known, 0 new; 16 minutes, alone on the machine; a first run was cut off by my own time limit and counts for nothing).
**CHECKED just before the wall beside the face was lengthened** (nothing else differs): 162 tests of the halls, the face, the guide and the stuck watch. Before that, on ef3eeca1d: paint check of 7-9 PASS.
**The whole test set, NOT finished:** it ran on fb9e809ec, an older tree, and my two-hour limit stopped it after 3,099 tests: 3,093 green, 6 red. None names 7-9. Two were red on the bare base too (7-8's random layouts; the old climbs). The other four name 7-8: no heart at its flag, no find, flowers out of reach. I did not run those four on the base, nor anything of this on the tree of now.

**Polish check** (stills looked at, `final-upright.jpg`, `final-sideways.jpg`): a hand that can go has the gold rim, a sign and long fingers, a plain floor is a slab: told apart at a glance, both ways up. Every face stands clear, but in halls 6 and 8 the fingers of the hand over it touch its forehead till that hand has gone down. The dark shafts are black and never look like a floor.
**Rough, left:** the lesson "Flick up to hop up or over." stands over the first two halls on a first save. On the longest phones, lying down, the face is a little right of the middle while it is shown whole (the level ends there; about 6 in 100 of the width at 932 px).
**Learned:** look at the widest view of a room at its both ends, on the longest phone: a drawn house has an end. And a finder that puts pieces back and sets him down can name a place no play makes: play it from the door before believing it, or before waving it off.

---

# 1:25 PM, 12-24: for whoever measures his way in px

**f11f348d5eda4b11e778d70bd85507ab4f21f271**, one commit on 62f16587d87d2c59d5e14cd86b53385dc6ad3ecf (`w7halls-4.bundle` holds all). `hallDoorsThrough(stage)` in `src/game/hallView.ts`: for each door, from where to where it carries him. The halls stand 2,400 px apart and what lies between is wall.
Why: the petal rule ("at most two screens, 2,080 px, without one") counted 2,188 px between halls 3 and 4 (x 5,829 to 8,017). He walks 363 of them: 329 to the door, 34 after it. A petal in between would hang in the wall.

---

# 1:12 PM, 12-24: A LIFE LOST PUTS HIM BACK INTO THE SAME HALL (ENG-W6A, 1:03 PM, in the lead's name)

**62f16587d87d2c59d5e14cd86b53385dc6ad3ecf**, one commit on fb9e809ecdb8eb04c153a5244ec4a8ac58d3c301; `w7halls-4.bundle` holds both (fetch as in the section below).

It was not so everywhere. Nothing in 7-9 costs a heart, so no play and no test had ever lost a life in it. Forced in the real engine, three faults showed:
1. **Back to hall 1 in a level that runs no way.** A door set the place with `respawnAt`, which only moves on in the level's own direction. On the toy (travel 'stay') he came back to the start. In a level that runs to the right, as 7-9 is listed, it worked, by that setting alone. A door now sets it itself (`flagAt`).
2. **On the great face he came back over the dark.** The ledge he stands on had drawn back, and nobody put it out again: he fell down beside the giant. It is out again at once now, and the face lies as it lay.
3. **In halls 4, 6, 7 and 8 the first hand carried him down 0.1 s after the picture was open again,** before he had seen where he was. He comes back as he came in now: at the door, facing the hall, the three walking in behind him; about 0.9 s after the light before anything goes.

**The proof** (hall.test.ts, "a life lost in any hall ..."), the whole level in the real engine, Normal and Easy: in each of the seven halls a life after a ride, a life in the middle of a ride, and the last life with Continue. After each: where he stands and faces, every floor of the hall, where the hands lie, the three, the petals, all as on his coming in; nothing takes him anywhere for 0.7 s. The same on the great face, with the feet already on. And from each he gets on. Planted, one for each fault: red.
In the real app too, with the real "Continue from checkpoint" button, both ways up: `a-life-lost.jpg`.
**For the general test:** `hallRests(stage)` in `src/game/hallView.ts`: the places a lost life brings him to, read from the row, or null for a stage without halls.
**Every fall ends** (7-9 has no water, and levels.test.ts asks for it): dropped into each dark shaft of each hall, both settings, he stands beside the three within 3 s, no heart and no life gone.
**What a lost life costs:** the hall he is in. A child who knows it: up to about 23 s. An ordinary one new to it: 38 to 50 s in halls 6, 7 and 8, and about 30 s on the face. So for him it can be over the 30 s of the rule, in the hardest halls, by the lead's own measure of "back to that hall".

**CHECKED on this hash:** 84 tests (halls, view, brow, sentries, falls, Continue), types, generality. No lock: nothing that builds a level was changed since fb9e809ec. **clipcheck PASS** at fb9e809ecdb8eb04c153a5244ec4a8ac58d3c301 (83 known). RUNNING there: draw check of 7-59 and each hall, then the whole test set.

---

# 12:42 PM, 12-24: FOR ITS REAL PLACE: the level check knows the halls (the lead, 12:39 PM)

**fb9e809ecdb8eb04c153a5244ec4a8ac58d3c301**, one commit on REL-52's base 5f64c2b238691eca5018d860af17600fdf210d8c (w7base-3rc10), which holds 7-9 itself already. With that base in your checkout:

    git fetch origin t-direct-59 && git show origin/t-direct-59:reference/qa-reports/ENG-W7HALLS/w7halls-4.bundle > /tmp/w7halls-4.bundle && git fetch /tmp/w7halls-4.bundle w7halls-4

ENG-W6A registers 7-9; this commit does not.

1. **The level check** (`src/game/hallView.ts`, one line each in levelCheck.ts and tools/inspect/route.ts). Before: "exit platform 162 is not reachable" for the level, five of the seven halls alone red, and halls 2 and 6 green for a WRONG reason: it let him drop through a hole and walk out of a door that is shut to him alone.
   Now each hall is played out by its own rule in every order there is, and the check gets: a floor wherever a hand can come to lie; a link for each ride and for hall 4's stair; a wall in every door out; and a link through that door into the next hall only where all four get to it from EVERY way the hall can come to lie.
   ENG-W6A's command: `7-9 normal: OK`, `7-9 easy: OK`; route.ts finds a way with no presumed hop.
   **That it can say no** (tests): each of the 11 wall hands taken away in turn, in the hall alone and in the whole level: no way out in 8. The other three (hall 8: L3, R1, R3) turn out not to be needed for a way out; they only make more hands to look at. Hall 4 without its stair: no way out, though there are rides to be had. Planted in the view itself: no wall in the doors, red; the door open whatever the rule says, red.
   **That its floors are real** (test): on the engine, hands that ride whatever they like meet every place the check claims and no other, to the pixel, and every ride it claims and no other, in all seven halls.
   **What it does not say:** which order. All the places stand at once, so a way read off the check's graph may use two that never lie there together. Whoever writes a bot for 7-9 takes `wayOut` (hall.ts), not the graph.
2. **The board:** "This stage: all four through the hall". With a plain space sideways "hall" stood alone in the second line; the text has a non-breaking space before it.
3. **The posts,** 22 px wide, between the shafts of the lowest floors: the halls draw them themselves, top and all, and the level says so. `paintcheck --fixture 7-59`: 28 breaches before, PASS now. The picture is the same to the pixel (halls 4 and 8, upright view). Agreed with ART-W6: `PAINT-79.md`.

**CHECKED on this hash:** 292 tests (halls, view, level check, tides, World 7's levels, HUD, fixtures, route), types, generality; lock 816 of 816 the same as the base. **NOT RUN:** the whole test set, clipcheck, draw check. The rule, the rides and all the counted plays are untouched: nothing that moves was changed.

---

# 11:32 PM: HE MAY THINK (the lead's yes of 11:29 PM, if my own count agrees)

**641b6f8bac4d31327a6d9d255134db236fbed4fd**, one commit on b20de1710683686cc78b850088361c1dfc3e06a7: `HALL.think` 6 s for 3, both settings, and a test. Fetch as below; `w7halls-3.bundle` has it.

Why: ENG-BOTS2's fourth hand thinks 2 to 5 s before every move. A piece that has just brought him took him back after 3 s, so he was carried to and fro while he thought (`reference/qa-reports/ENG-BOTS2/halls-7-9/four-hands.md` on t-eng-bots2).

**My count, its own file, on this hash: 80 goes a hand, halls 1, 2, 3, 6, 7, 8, new and knowing, both settings** (all 96 lines: `four-hands-641b6f8b.txt`; the 3 s column is ENG-BOTS2's):

| Normal, new (rides needed) | slow: rides at 3 s, now | slow: out in | ordinary: rides at 3 s, now | ordinary: out in at 3 s, now |
|---|---|---|---|---|
| hall 6 (5) | 25.6, 8.2 | 69 s | 8.3, 8.4 | 41, 45 s |
| hall 7 (3) | 28.1, 6.1 | 63 s | 6.2, 6.2 | 36, 38 s |
| hall 8 (3) | 31.1, 8.0 | 72 s | 8.3, 8.3 | 43, 50 s |

("Out in" is the middle one of the 80.) Halls 1, 2, 3: one ride for everybody.
- **Out: 80 of 80, every hand, every hall, both settings.** No heart lost.
- **The other three ride as often as they did** (0.1 more or less) **but not as fast:** who is new and waits to be taken back waits longer, 2 to 10 s more a hall in 6, 7 and 8 (the child most). Who knows the way sees no difference.
- **"Nobody new stands over 6 s": sure, ordinary and child 5.4 s at the most. The slow one stands longer in 17 of 960 goes, 7.6 s at the most.** I listed the nine on Normal (all on the ledge between two pieces) and followed one of them step by step: he stood 5 s, hopped, came down 13 px further on beside the next piece, the three walked round to him, and that one went. Two waits with his own hop between, not a dead place.
**The great face, the same slow hand** (200 plays): too far 5.8 times on Normal, 3.3 on Easy, 47 and 41 s, 58 at the worst; always whole. Nothing changed there. **Hall 4,** read in the code, not played: the floor shuts over a piece that has gone down, so it can't take him back.

**Whole level by real touch on this hash, goes for the petals:** upright 2:09, thumb off 42.3 s = 33 in 100, longest 2.4 s. Sideways 2:17, thumb off 55.2 s = **40 in 100**, longest 4.3 s. (On b20de1710 it was 36 and 39: this hand never waits for a piece to take it back, so the difference is one play to the next. Sideways stands ON the line of 40, not under it.)
**CHECKED on this hash:** 45 hall tests, brow and sentry, types, generality; planted: 3 s, red; lock 816 of 816 the same as the base; draw check of 7-59 PASS. **NOT RUN:** clipcheck, paintcheck, the whole test set. No person's thumb, no real phone.

---

# 10:28 PM: THE SLALOM COUNTS PLAIN, and the thumb measured by REAL TOUCH (the lead, 10:16 PM: yes to the section below, then this)

**b20de1710683686cc78b850088361c1dfc3e06a7**, one commit on e2596fb596f40f171ccd52daaad14a8043684098.

**To play it by touch, no toy page:** fixture `?fixture=golem-hall`; in a checkout of the hash `npx vite --port 5260 --host 127.0.0.1`, then `node touch79.mjs both petals x <folder for pictures>` (`touch79.mjs` lies beside this report; one way up at a time is steadier: `up`, `side`).

1. **A slalom petal is 100, no more:** no chain feeds on it, none is fed by it; its note still climbs from the first to the fourth. A test holds it (four petals, 400). A whole level: 5,900 and 5,600 points. The other petals chain as in every level. For it `PieceHost.petal` takes a third word, `row`; engine.ts `pickedSmall` reads it, and without it nothing changes.
2. **My 33 and 37 in 100 below were too good.** They were played with keys. By real touch the same rides gave 51.2 of 125 s = 41 in 100 upright and 61.0 of 132 s = 46 sideways. The rest was in the rides: he could have a petal long before he passed it, and then stood. Now it is his as he passes it, and the last hangs where the floor comes to rest.

| real touches, goes for the petals | time on the card | thumb off | longest | petals |
|---|---|---|---|---|
| upright | 2:07 | 45.3 s = 36 in 100 | 2.5 s | 59 |
| sideways | 2:16 | 52.8 s = 39 in 100 | 4.4 s | 56 |

The hand gets about two thirds of the petals now (77 and 71 before): they ask for a bit more. No heart lost, no page error.

**CHECKED on this hash:** 152 of 153 tests (halls, brow, sentry, HUD, held thumb, pickups, stone birds, story panels), types, generality; lock 816 of 816 the same as the base; draw check of 7-59 both ways up PASS.
**The red one is not 7-9's:** pickups.test.ts, "6-4 designed: flower #13 in platform 48"; on the bare base 8c634cfbe7d47f5c5f5e93ae0014fbe10115b3f0 it is red with the same line.
**NOT RUN:** clipcheck and paintcheck on this hash, the whole test set. No person's thumb, no real phone.

---

# 10:11 PM: THE THUMB IS OFF FOR A THIRD OF THE LEVEL, NOT HALF (the lead, 9:42 and 9:50 PM; bd5740c97 passed and counts)

**e2596fb596f40f171ccd52daaad14a8043684098**, one commit on bd5740c972f8fdbf193c5d42927011b6f68d8fde (which is in World 7's base as 326a0700f8c98589c1e3e4cc4658c28f6f6f97f9). Fetch it as below; the bundle is new.

| whole level, real app, arrow keys | time on the card | thumb off | longest |
|---|---|---|---|
| goes for the petals, upright | 2:02 | 39.9 s = 33 in 100 | 2.3 s |
| goes for the petals, sideways | 2:11 | 48.7 s = 37 in 100 | 4.3 s |
| wants no petal, upright | 2:04 | 76.9 s = 62 in 100 | 7.2 s |
| wants no petal, sideways | (no card: I edited a file the dev server was serving and the page reloaded just after the giant was whole, at 124.4 s) | 85.5 s | 7.2 s |

"Thumb off": he stands and no key is down, till the giant is whole; the hundredths are of the time on the card. No heart lost, no page error. **These are keys, not touches:** the toy page I play by touch can't be built on this base since main moved at 9:55 PM (the builder refuses a tree without main's last release, rightly).

1. **A quick breath** (0.5 s) from hall 2 on, from the moment all four are on it; hall 1 keeps its 1.2 s.
2. **The three run the last 100 px** to him who stands on a piece. With that ENG-BOTS2's dead spot came back at one pixel of hall 4 (each may stop 4 px short, and it adds up): they now go right to their places. The test on every pixel caught it.
3. **Four petals a ride, not two,** the last where the floor feels for its hand. With the quick breath the quickest was at 1:59, so the rides go a little slower too (down 190 for 235 px/s, up 155 for 190).
4. **The goal card:** the three count only once it is gone, one finger after another. By itself that made a new wait (a thumb already down does not send the card away: he stood 3 s beside them). So **he starts 580 px outside the door, not 60** (SCOUT-W7's idea): he runs up to them under their eyes, and the card goes as he arrives. `he-comes-from-afar.jpg`.
5. **The great face, a correction.** I had written that the strict hand (stands and looks while he is shown a part) goes too far 1.28 times. Over 1,500 plays it is **1.34**, over the bound of 1.3; the test's 40 plays passed by luck. Without any showing it is 1.24: who looked, paid for it. Cure: after the showing the tipping and the next hand come on by and by, for 0.8 s.
   Now, 900 plays each, strict / sets off while he looks: sure 1.11 / 1.10, ordinary 1.93 / 1.73, child 5.43 / 5.34. The bounds are where they were (1.3, 2.4, 6.2). The strict hand is the measure in the test, the other beside it in the same bounds.
   (A shorter cure, the tipping alone, gave 0.86 and 1.80 but made the child's 6.05: not taken.)
6. **A correction to the section below:** its 2:05 and 2:12 were not "all petals" but the hand that wants none.

**CHECKED on this hash:** 137 tests, types, generality; lock 816 of 816 the same as the base; draw check of 7-59 and 7-61, both ways up, PASS. Planted: the three count under the card, red; 4 px short again, red. paintcheck part 0/3 passed at bd5740c972f8fdbf193c5d42927011b6f68d8fde.
**NOT RUN:** clipcheck and the rest of paintcheck on this hash, the whole test set. No touches on this hash, no person's thumb, no real phone.
**OPEN:** (a) petals in a row are worth more and more: who gets nearly all has 34,800 points here and the medal "Combo King"; who wants none 3,700. Is that in scale with other levels? (b) REL-52: the walls between the halls are 22 px wide, `paintcheck --fixture 7-59` is red on them; to be cured when the level gets its place. (c) Pokey's own lesson "Flick up to hop up or over." still stands over the first halls on a fresh save.

---

# 9:40 PM: THE LAST HASH, after the lead's words of 8:59 and 9:12 PM

**bd5740c972f8fdbf193c5d42927011b6f68d8fde**, three commits after 1814d2432f9948fb4e3fc0d3b9bc4a269be3ed63, on REL-52's candidate base 8c634cfbe7d47f5c5f5e93ae0014fbe10115b3f0. It builds from pushed branches alone:

    git fetch origin t-eng-stepfoot t-eng-w6leaf t-eng-w6lights t-eng-w6a t-direct-59
    git show origin/t-direct-59:reference/qa-reports/ENG-W7HALLS/w7halls-3.bundle > /tmp/w7halls-3.bundle
    git fetch /tmp/w7halls-3.bundle w7halls-3 && git checkout FETCH_HEAD

Stills, all from this hash: `app-upright.jpg`, `app-sideways.jpg` (the whole level in the real app), `feet-in-the-picture.jpg` (844 by 390, and the last two 667 by 375).

1. **The bound for the sure hand is 1.3 again.** The "level gets wider" kindness is out: it made it worse.
   **I changed the hand that measures, too:** while he is shown a part, it now walks to where level is, instead of standing idle. 500 plays: too far 1.06 (sure), 1.68 (ordinary), 5.24 (child). The hand that idles there: 1.28, 2.41 (the child not measured again). Before there was any showing: 1.23, 2.07, 5.4. So an ordinary hand that uses the pause does better than before, one that idles through it does worse.
2. **Shown 2.8 s for the feet, 1.4 s from the second part on.** The feet stand in the picture a full second (the test holds it).
3. **Hall 1: the three were there first,** on the piece, three fingers up and one that waits for him. Hall 2 is the foot. **Every door counts with 7-5's face, four eyes** (SCOUT-W7's ruling).
4. **Nobody waits for ever on the great face:** about 8 s off level with no try of his, and the three walk across by themselves, once a piece.
5. **The goal card's words** are `goalWords`, DIRECT-65's name.
6. **Found on my own stills at 5440247cbad66a7eb0d5e29d420784212071f00c, and cured:** sideways, in the very second he is shown the feet, his head was under the board with the way. The view stopped opening at 2.5; it goes to 2.9 now, he is about a seventh smaller for that second. The test measures his head against the board on three phone sizes; it is red at 2.5 and at 2.7.

**Time, whole level in the real app, arrow keys, no hop on the spot, all petals: 2:05 upright, 2:12 sideways,** no heart lost, no page error. The quickest is above 2:00, by 5 s.

**CHECKED on this hash:** both plays above; 127 tests (halls, brow, sentry, HUD, held thumb), types, generality.
**CHECKED on 5440247cbad66a7eb0d5e29d420784212071f00c** (after it only that one number and its test): lock against the base, 816 of 816 builds the same; by touch, sideways: whole, out after 150 s, thumb off 67.9 s, 3.8 s at the longest. (By touch upright it came through too, but the machine was loaded and its times say nothing.)
**The gates:** clipcheck PASS and paintcheck part 2/3 PASS at f63ed9d3ec7e77f95a579963332b9bb5b7ec501e. Draw check there: every scenario it played passed, 1-8 sideways was not played (my disk was full). Draw check of 7-9 itself was at 832beaaab7e74bf26b8b21f536b4fa40096640ab. RUNNING on this hash: paintcheck part 0/3, draw check 1-8.
**paintcheck part 1/3: FAIL, 352 new lines, every one of them 6-7** (side-on 'log' walls painted as bank soil). The bare base 8c634cfbe7 shows the same for 6-7 (two layouts compared, 44 lines, the same 44). It is the base's fault, not 7-9's, but it stands in REL-52's way.
**NOT RUN:** the whole test set. No person's thumb, no real phone.
**STILL ROUGH, for you to see:** sideways the goal card covers the three for the first seconds of hall 1, just where "they were there first" is told. On a fresh save Pokey's own lesson "Flick up to hop up or over." stands over halls 1 to 3. Marks on the hands stay till they are painted.

---

# 8:58 PM: after READ-2's cold read ("lovely"; the lead, 8:47 PM: passed in gray, with its eight finds as the list)

**1814d2432f9948fb4e3fc0d3b9bc4a269be3ed63**, on REL-52's candidate base. It builds from pushed branches alone:

    git fetch origin t-eng-stepfoot t-eng-w6leaf t-eng-w6lights t-eng-w6a t-direct-59
    git show origin/t-direct-59:reference/qa-reports/ENG-W7HALLS/w7halls-3.bundle > /tmp/w7halls-3.bundle
    git fetch /tmp/w7halls-3.bundle w7halls-3 && git checkout FETCH_HEAD

1. **Hall 4 can't be left alone.** A dot lights only for who can walk to the door from where he is. Over the holes by himself he stands at shut bars, one dot.
2. **The gold never shrinks.** It was drawn in the tilt's own measure, which every kindness made smaller. Now it keeps its length and grows a little after each time too far, and level itself gets wider then (a fifth each time).
3. **The wall of glass:** two long fingers stand up at each end of a piece that rides and bend in over them.
4. **The hidden arm:** its fingertips lie over the end of the piece in front of it.
5. **A hand never takes who only crosses it:** it counts only while he stands.
6. **Sideways he sees the body built.** As a part drops, the view opens and goes down for one breath till it lies on the others; Pokey stays in the picture, nothing tips and no hand comes meanwhile (2.1 s, four times). For that the great face now sinks 104 px a part instead of 210: the rule is untouched, only the distance.
7. **Hall 1's lamp** for him lights at the bars, not under the first flower.
8. **An open door** takes who stands still in it for 0.3 s.

The face, 40 plays a hand on Normal, without the time he is shown the parts: too far 1.3 / 2.0 / 5.0 times, 27 / 30 / 37 s. I moved the bound for how often of the SURE hand from 1.3 to 1.5; the time is the real bound.
CHECKED: 124 tests, types, generality; planted: the three counted by their floor alone, as before: red. clipcheck PASS at f63ed9d3ec7e77f95a579963332b9bb5b7ec501e (83 known). RUNNING there: the gate's draw check, paintcheck. NOT YET: the whole level played again on this hash.

---

# 8:25 PM: ACCEPTED IN GRAY by the lead (8:18 PM, played whole twice at a633b3d438d947265b8347c59468905f351b8b44). It counts when READ-2 has read it cold

**Now on REL-52's candidate for version 3:** 8c634cfbe7d47f5c5f5e93ae0014fbe10115b3f0 + `w7halls-3-on-8c634cfbe7.bundle` = **51eec19558b9e948e7147bd9d0f26c25c58a0589** (branch `w7halls-3`, thirteen commits, plain to merge; their names `ends()` and `brokenEnds()`).
Three things are newer in it than what the lead played:
- **A piece goes wherever he stands on it.** ENG-BOTS2 found places where it never went (65 to 68 px in, halls 4, 6, 7, 8; my own test then found one in hall 3 too, 33 px in): one of the three could stop up to 4 px short of his place and stand beside the piece. Cured with one number (`goRound` in hall.ts). My old test stopped every 5 px and only
  in hall 3. Now two tests: every pixel of the first piece of halls 3, 4, 6, 7, 8 in the engine (915 places), and by the rule alone every pixel of every piece in all 27 places the halls can come to, from the left and from the right (15,170). Both are red with the old number. At the latest it goes after 3.6 s.
- **The great face never slides and tips for ever** (DIRECT-54's question). At a633b3d438 it did: on Normal, of those who moved and then stood still, 5 to 18 in 100 places. Now the three help at once from the second slide on, and keep the steps they made: home after 25 s at the latest, 4 slides at the most, from every place, both settings.
  Who has not touched his thumb at all since the hand showed is slid back twice; then the face stays tipped, the three look at him and it waits. Nothing plays itself (the lead, 6:11 PM; asked for by DIRECT-54). `still.ts`; the test holds both.
- **The light of the nine words is made once.** It was a blur drawn in every frame, which the rules forbid, and the draw check never sees the end of a level.
- The bound on TIME is the real one for the face, the number of slides only beside it (the lead, 8:18 PM).
CHECKED on this base: 119 tests, types, generality; lock 832beaaab7e74bf26b8b21f536b4fa40096640ab against 8c634cfbe7: 816 of 816 builds the same (after it only the words' light); draw check of 7-61, 62, 64, 68, 69 and 7-59 itself, both ways up: PASS, the worst of all twelve: 4.46 of 7.5 screens of pictures, 78 of 400
pictures, 358 of 1800 fills and strokes. RUNNING: the gate's own draw check, clipcheck, paintcheck.

---

# 8:03 PM: READ-1's finds cured. THE HASH TO PLAY

World 7's base fa69c7ebd6b185ace4f37e10b05a85b6a5e6e0cd + `w7halls-next-on-fa69c7ebd6.bundle` = **a633b3d438d947265b8347c59468905f351b8b44** (`git fetch <bundle> w7halls-next`). The app: `?fixture=golem-hall` (7-59). The toy page: `python3 tools/testlink/build.py --toy hall3`.
Stills: `cures-upright.jpg`, `cures-sideways.jpg` (each cure), `app-upright.jpg`, `app-sideways.jpg` (the level through the real app).

1. **One rule, always: he stands on it, one breath, it goes.** Set down on a hand, or carried by it a moment ago: he stands still 1.2 s, its four fingers come up one after another, it goes. Where it would only undo the last ride: 3 s. A hop only spares him the
   breath. A hand that never jumps on the spot rides every hall out, both settings (test), and the whole level by touch with 0 hops.
2. **A floor he can see is a floor he can stand on.** He falls, walks about down there, one dot is lit over the shut door. Under the hole lies an open hand: he stands on it, one breath, it lifts him up and sets him down beside the three. CHANGED from what I wrote at 7:28: the holes in
   the LOWEST floor are not shallow, they are black shafts (with a floor in them hall 4 could be walked round); only there he is put back.
3. **Every door has bars and four dots** and opens to all four. Where the unseen wall was, there is a shut door; and a riding piece shows a finger at each end, which is what stops him. The double jump over hall 4's last gap still works.
4. **The great face, by the lead's 7:44 PM:** a bead rolls in a groove on his forehead, gold in the middle as wide as level is; the bead turns white when it holds. Too far slides back softly: the hand stays, at most a quarter of a step is lost. An eye opens a little and looks up at the bead. Still and not
   level for 2 s: the gold blinks. A petal hangs over the face while he waits on the ledge. (No fingers that call him to the edge: that hint was wrong.)
5. **The belt** is plain stone.
6. **A ride is a slalom** (DIRECT-54's idea) of two petals, left and right in the shaft. Its other cure, a hop that makes the three run at 340, is NOT in: the walk of 190 is ruled.
7. The card says "This stage: wake him up".

**Numbers.** By touch, toy page, petals wanted: 139 s sideways, 141 s upright, thumb off **57.3 and 54.3 s**, 1.9 s at the longest (the aim was 55; the run before: 51.2 and 55.7). A hand that wants no petal and never hops: 85.4 and 87.3 s of 142, 8.8 s at the longest (rides one after another in hall 6; before the fingers' last change).
In the real app, whole level: arrow keys both ways up, gamepad sideways, 2:08 to 2:09, no heart lost, no page error (at d87b077522a92dc765ead243ac627725f222be76; after it only two rare falls were mended).
**The face, 40 plays a hand on Normal:** too far 1.1 (sure), 2.0 (ordinary), 5.4 (child); it was 0.8, 1.3, 3.9 with the reset. It happens MORE OFTEN and costs less: the whole takes 27, 30, 41 s, before 30, 34, 52. I moved the test's bound for how often (0.9 to 1.3, 2 to 2.4, 4.5 to 6.2)
and added one for how long. These hands do not see the bead. DIRECT-54's twelve plays are held against its book up to the first time too far; from there the rule is the lead's new one.
**CHECKED:** hall, brow, sentry, HUD tests green (114), types, generality; lock at d87b077522a92dc765ead243ac627725f222be76 against the base 816 of 816 builds the same; 1,000 hands that try anything in each of the seven halls, clean (they found two rare faults first, a hop pressed as he lands below and a step off the hand just short of the top: mended, then halls 2, 6, 7, 8 again). Planted: the palm never lifts, every door open, the hand waits for a jump: all red.
**NOT RUN:** the whole test set, drawcheck, paintcheck, clipcheck. No person's thumb, no real phone. On a fresh save Pokey's own lesson "Flick up to hop up or over." stands over halls 1 and 2; not touched.

---

# 7:25 PM: 7-59 on World 7's base, with the real sentries, played in the REAL app

World 7's base fa69c7ebd6b185ace4f37e10b05a85b6a5e6e0cd + `w7halls-next-on-fa69c7ebd6.bundle` = **c05e004b91f60ba006e559b140f7d46e0f459b7a** (`git fetch <bundle> w7halls-next`). NOT the hash to play: READ-1's five cures come first.
- **The level is a file of its own,** `src/game/direct/level79.ts`, played as 7-59 (`?fixture=golem-hall` in the app; first on the toy page). Not in the registry.
- **The real sentries,** 75 px, in the halls and on the brow: walk, look down, moss, the flower, the copied hop (the shadow stays on the floor).
- **Petals:** two a ride, small and flat on the floor; the one a hop high is a bigger flower in its own light. Never more than six to see (a test holds it).
- **Thumb off, by real touches, whole level (about 140 s):** 47.9 s upright, 52.4 s sideways, never over 1.9 s at once. **A hand that never goes for a petal: 84.0 / 84.2 s of 140, 3.8 s at the longest** (measured with three a ride; that hand takes none).
- **What only the real app showed, and it is mended** (`app-upright.jpg`, `app-sideways.jpg`, by `app79.mjs`, arrow keys): "Reach the shrine to finish the stage." lay over his face as his eyes opened (a level that ends by itself lays no shrine now); sideways the goal sign
  covered GOOD. (the HUD steps aside for the ending, as for Meeca's); the bar at the top never moved (hall by hall now); the petals counted for nothing (they count now).
- **OPEN, a word:** the card before the level still says "This stage: reach the shrine". There is none. SCOUT-W7's or the lead's to say.
- CHECKED: 47 tests, types, generality; lock at d076d60c47fe3b3dcd1e56375d37dc7d89ba162d against the base: 816 of 816 builds the same (after it only the HUD's step aside). NOT RUN: the whole test set, drawcheck, paintcheck, clipcheck. No person's thumb.

---

# 7-9 in gray on the engine, from the first step to the open eyes (DIRECT-59, 12-23)

**6:29 PM: the whole level plays.** Seven halls (1, 2, 3, 4, 6, 7, 8), each through its door into the next, and the brow; it ends by itself. By real touches in Chromium, both ways up: **139 s**, 6 petals, no page error,
thumb off 3.9 s at the longest (`touch.txt`). `python3 tools/testlink/build.py --toy hall3`, serve `tools/testlink/dist-toy-hall3`: the whole level first (toy 7-60), each room alone under the three dots (7-61 to 7-69). Not published.
Stills: `level-upright.jpg`, `level-sideways.jpg`.

**The brow** (`src/game/brow.ts`, `pieces/browRoom.ts`, `brow.test.ts`). The rule is DIRECT-54's (012d6c0999), the drawing and the nine words SCOUT-W7's (4a1b4cea5).
- Held against twelve plays of their rule.cjs: tilt, height, parts, falls and the three, every half second.
- Their hands on the real engine, 40 plays each (tipped over, seconds with the walk in): Normal sure 0.8, 30 s; **ordinary 1.3, 34 s** (the lead's aim 1.5); child 3.9, 52 s. Easy 0.0, 0.1, 1.6. Theirs without an
  engine: 0.3, 1.2, 3.3 and 0.0, 0.1, 1.2. The sure hand and the child tip it over a little more often here: Pokey takes a moment to get up to speed and to stop. That is my reading, not measured.
- Nobody stands where nothing comes: 3,800 places, something happens after 3.0 s at the most, it sinks or goes over after 8.3 s at the most (still.cjs's test).
- The end: his eyes, 2.0 s of nothing else, GOOD. with the moss, the other eight words. His thumb is held till the eyes are open.

**The lead's three notes of 6:18:** (1) Going round counts from when HE stands: hall 4 from under 4 s with his toes on the edge, a test holds it. (2) Upright a hall fills the width and stands right under the HUD; the free
part is below, for his thumbs and for the dim body, which is not drawn yet. (3) Hall 1: the middle sentry lifts his moss too early and alone, the other two look at him; when all three should, he is late. MY joke, to be ruled.

**Engine:** `FocusBox.still` may be 'both': a view that stands still sideways too, and may stand under the HUD band.

**NOT DONE:** a person's thumb, a child, a real phone. No paint; sentries, golem and sounds are stand-ins. Not yet a level of the registry (7-59). The last hall lets him out on the right and the brow takes him in from the left: the dark
door joins them. drawcheck, paintcheck, clipcheck not run: no live level changed.

---

# The halls, as first reported

**ALL SEVEN HALLS STAND, gray, one after the other** (1, 2, 3, 4, 6, 7, 8), through each door into the next. By real touches both ways up: **108 s from the first step to the last door**, 6 petals, the longest stand
with the thumb off 3.8 s. A headless hand that never waits: 94 s (6, 9, 6, 18, 19, 14, 20 a hall). The brow (hall 9) is not built. Stills: `hall1-and-doors.jpg`, `halls-2-and-4.jpg`, `halls-7-and-8.jpg`.

- **Hall 1:** the three stand on guard, awake. He passes them, their moss goes up, they fall in, late. The door has a light for each of the four and opens to all four.
- **Hall 2:** hands out of the pillars; the broken ledge with two petals that only he can hop to.
- **Hall 4:** the floor shuts where a piece went down; a stair behind the wall leads back up, shut when nobody is left up there to ride.
- **From hall to hall:** he goes through the lit door, it is dark for a quarter of a second, and he stands in the next one with the three coming in behind him. MY CHOICE, not the plan's: doors 3, 4 and 7 lead back out on the side he came in by, so the halls can't lie side by side.
- **Near the edge of a piece** (the lead, 5:38 PM): after 1.0 s those with no room behind him go round to his other side, then it goes. Wherever he stops: 3.7 s at the most.
- The toys are 7-60 (all) and 7-61, 62, 63, 64, 66, 67, 68, REL-52's numbers.
- Every hall has its 100 hands in the ordinary test. 4,000 hands: halls 3 and 6 only, before the last changes.

What follows is the 5:40 PM report on halls 3 and 6.

# Hall 3 and hall 6

**What it is.** The floors of a hall are pieces of the golem. When all four, Pokey and the three stone sentries, are on a piece, it goes: down a floor if there is air under it (a hand beside it and it stays; none and
it closes on air twice and carries everybody back), or up on four fingers if there is floor under it. The plan is DIRECT-54's (qa-reports/DIRECT-79/PLAN.md, points 8 to 10), the gray page SCOUT-W7's (b87c687f1).

**To play it:** `python3 tools/testlink/build.py --toy hall3`, then open `tools/testlink/dist-toy-hall3/index.html` from a web server. It starts with all seven in a row; each hall alone is under the three dots. Not published.

| | Hall 3 | Hall 6 |
|---|---|---|
| Out, by a hand that knows (real touches in Chromium, both ways up) | about 12 s | about 26 s |
| Longest stand with the thumb off (the bar is 4 s) | 2.9 s | 3.7 s |
| Petals | 1, on the way up | 1 to set off the first ride, 2 for "again!", and one floats by on every ride |

Stills: `halls-upright.jpg`, `halls-sideways.jpg`. What the touch runs said: `touch.txt`; the 8,000 hands: `hands.txt`.

## What "never in his way, never lost, never stuck" rests on (src/game/hall.test.ts)
- **The rule** is the gray page's own for all 722 places the pieces of halls 3, 6 and 8 can be in (`hall.book.json`, written by that page).
- **Never in his way:** 60 hands played twice, with the three and without: till the first ride he is in the same place on every step. They are never solid.
- **Never lost, never stuck:** 4,000 hands a hall that try anything for 5 to 35 s, a quarter of them on Easy (`HALL_PLAYS=4000`; 200 a hall in the ordinary test). On every step: no heart lost, no sentry over nothing or in a wall or two steps at once, no hole between the three. Then he stands
  still for 5 s and they are with him (or at the edge of the hole he hopped over). Then a hand that knows gets out from there, every time.
- **The view:** upright the whole hall is in the picture and stands still while a floor rides (360 x 640, 390 x 844, 430 x 932). Sideways it draws back each time everybody has come to rest.
- **Planted faults** (`planted.txt`): 36 plants in two rounds, 28 red. The other eight: "over an edge", "far apart", "again" and "floors open from below" are red now, after better tests or with hall 6. "A seam in the wall" was red in the first round and does no harm since his head stops at the floor over him. The last three need two pieces riding as a stack, which only hall 8 has: NOT PROVEN until then.

## Found by those hands, and mended
1. **Run right till the wall stops you, and nothing happened.** He stood on the 22 px ledge beside the piece, the three on it. The gray page has this too. Now a foot past its end counts as on it.
2. **On Easy he climbed to the next floor alone.** The second jump reaches it. In a hall he now goes no higher than a hand short of the lip, and his head stops at a floor over him.
3. He could step off a rising piece on to the floor beside it. He is now kept 40 px from its ends while it rides.
4. A second jump begun while the piece still felt for a hand took him to the floor it came from (hand 3,835 of 4,000). The same cap holds on a ride now, and a test of its own goes red without it.
5. The picture went along with him, so the floor stood still and the hall ran past. Now the hall stands still.

## The right one stirs (the lead, 5:14 PM)
After two wrong rides from the same place (Easy: one) the piece that is next lifts one finger, 0.9 s of every 2.4: `stirs.jpg`. Never the one he stands on. Which piece is next the hall works out itself, and it is
DIRECT-54's table (06ee3ceb69) in all 61 places of halls 3, 6, 7 and 8.

## For DIRECT-54
- **What counts as wrong when he goes there and straight back:** of the two rides, the one that took them further from the door. A down and A up again in hall 6 is wrong from the lower floor, so there B stirs. Say if you meant the other.
- Where he may stand: anywhere now (above).
- In hall 6 no hand of the 4,000 ever had a ride that closed on air. The only wrong thing he can do there is ride back, or drop through a hole.

## Touched in the engine
One word, `still`, on a piece's frame (stagePiece.types.ts, cameraFollow.ts, and three lines of engine.ts). **Lock: 816 of 816 builds of 102 stages unchanged** on 358dcdde0d; since then only the halls' own files and the gray toy's drawing have changed.

## Not done
- **A person's thumb, a child, a real phone.** The brow (hall 9).
- The sentries, the golem and the sounds are stand-ins (stone and landing sounds the game already has). drawcheck, paintcheck and clipcheck NOT RUN: no live level has changed.
