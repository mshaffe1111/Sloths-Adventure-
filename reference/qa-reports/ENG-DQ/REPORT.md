# ENG-DQ: Dot's queue puts the level's own lines on time (every stage)

**NEXT STEP:** ENG-36Z merges t-eng-dq's code head 6deb66932 (the commits after it are this folder only). Nothing of ENG-DQ is left to build. When 3-6 is laid, its lines trace with this folder's tools/pagebot2.mjs (it logs every card from Dot's queue and when the exit scene takes the screen).

Branch t-eng-dq from main 717888b01, forward only, every commit [skip ci]; code head 6deb66932 (the commits after it touch only this folder). Brief: briefs-1210/eng-dq.txt on the
lead's branch. Started 10:05 AM ET (Thu 12-10). The lead's rulings used: B with a first-time lesson coming back once (10:22 AM); 1-1's
coach lines in that rule, the four old-rule tests rewritten and kept (10:40, 10:42 AM); the wayside aside giving way and coming on a later
play is the rule working (11:05 AM).

## What the faults were (CHECKED in the code at 717888b01 and on the page at 717888b01)
1. **A level's line waited behind a general tip.** dotGuide.ts:286 `rank()` put a laid line at info+0.5 = 20.5, under every general tip
   (teach 40); :584-589 a read general move tip stepped aside only for a higher kind that is not a story line (the engine's fern tip held
   to its 12 s cap); :593 a read card gave way only to a laid line; cutsIn :409 let the stage's teach line in only over info/story, so a
   lesson card held it its unread 3x.
2. **A tip about a passed thing stayed.** Nothing in the queue knew where a tip's thing was (DotGuide.tsx:1527 the fern card, engine.ts:3613
   the fern tip: no place). CHECKED: "shows at x848, 983, 2564, 4058" was ONE card with its +N badge growing (pagebot.mjs:120 logs a row on
   every change of the bubble's text). My base play with the queue's own events: card story:F up 5.3-23.9 s (x857-x4666), then the fern
   tip x4738-x7175 (its 12 s cap), then the border line x7217 (lag 3,322) and again at x8485.
3. **A line queued at the exit was lost.** engine.ts:3888-3909 called the clear card the moment nothing held (it waited only for a piece's
   exit moment or the cheer). The level line intends PLACEMENT (directLevel34.test.ts:79-80, directLevel35.test.ts:68), which needs
   fault 1 fixed; nothing guarded a fast player or a held queue. Base 3-4 fresh: "That was YOU?" started at x24511 (the door is 24550).
4. **Found on the way (sayspage, 3-3, on 717888b01 too):** the level's own warning "When it walks, we walk..." (a must) held its unread 3x
   and the level's next line "I'm not hiding..." came 19.2-19.3 s after it was said, on all four settings.

## What changed (file:line on the head)
- `src/game/dotGuide.ts`
  - :305 `ownLine` (the level's own line: a laid story line, its teach line, or its own warning `stageWarn` :106), :308 `general`, :311
    `firstTime` (a lesson, the coach, a mechanic's first line); :314 `rank`: a laid line just above every general tip (the stage's teach
    line still first).
  - :463 `ownCutIn` (called from tick, :648): a level line waiting comes in over a GENERAL card once that card has been on screen its
    1.5 s minimum; at once if the card is not yet on screen (Dot still flying in: it goes back unseen, right after; `seesScreen` :368,
    set by DotGuide). Never over a warning, a must, the help ladder's line or the control test; not while danger, the goal card or a camera
    moment holds the screen. The cut card counts as seen, except a first-time lesson: it comes back once, right after, unless its move is
    done or it is stale (`again` :250, the repeat rule :616). The tap's lesson carries to the next card.
  - :451-455 cutsIn: a general line never cuts a level card before its reading time (read, it may, and the card counts as heard).
  - :694 a card that has had its reading time gives way to the level's next line (was: only a laid one; now also from the level's own
    warning card, never from the game's own must cards); :685 the same for a level move tip; :695 a laid story card keeps its reading time
    before giving way, and then counts as read (was: 2 s, then dropped by the repeat rule).
  - :118 `GuideLine.pastX`, :277 `TickEnv.behind`: :611 a general tip whose thing is behind him is dropped waiting (a cut card too); :659 one
    up goes once read (not its 3x, not its cap).
  - :431 `ownPending`: a level line still to be said, or up and not yet read: what the clear card waits for.
- `src/game/dotBehind.ts` (new): `thingBehind` (500 px past it, the way the stage travels; never on a climb up or down), `hiddenFindX`.
- `src/game/engine.ts`: :1086 `linesHold` + :3919-3929 the clear card waits at the door while the guide has a level line to say or read,
  at most EXIT_LINES_MAX_S (:505, 10 s), a new tap ends it (read at the frame's start, :1977-1981), the wait kept out of the stage's time
  (exitHeld); :3634/:3637 the fern tip and its reminder carry the find's x (`GuideOpts.pastX`, :511).
- `src/game/dotLines.ts`: :194/:308 `pastX`, :310 `stageWarn` through engineGuideLine; `src/App.tsx`:892 passes `pastX` on.
- `src/components/dot/DotGuide.tsx`: :285 `linesHold`, hooked onto the engine each frame :983; :287 `behind`, in the env :1044; :311
  `seesScreen`; :1543 the wayside fern card carries the hidden find's x; :575/:336/:345 engine lines' `pastX`.
- Tests: `src/game/dotOnTime.test.ts` (20, the queue's rules), `src/game/dotOnTimeEngine.test.ts` (4, the real engine: the exit wait and the
  fern tip's place). Rewritten to the lead's ruling, kept by the lead (they asserted the old "the stage's teach line never cuts a lesson
  mid-read"): dotTeach.test.ts:49, dotTeachRank.test.ts:43 and :60, storySeen.test.ts:80. No line text, stage data or layout changed.

## The proof (every counts line is copied from its log; logs in this folder)
| Bar | Result | Log |
|---|---|---|
| tsc | CHECKED: `npx tsc --noEmit -p .` no output, exit 0, on 6deb66932 | (run in the tree) |
| New tests RED on 717888b01 | CHECKED: `# tests 24 # pass 5 # fail 19` (the 5 that pass are the guards: urgent at once, spacing kept, a thing ahead untouched, own/urgent never dropped, no guide hooked = no wait) | red-on-717888b01.txt |
| New tests GREEN on the head; every Dot / queue / lesson / help-ladder / wayside / direct-level test file whole | CHECKED: 38 files (the dot*, storySeen, lessons, wayside, helpLadder*, helpRung, w5*, stageStart, qaW123, sealedLine, vineFollowUps, climbDownWait, directLevel32-35, exitSting, the two new): `# tests 385 # pass 385 # fail 0`, EXIT 0 | logs/targeted-6deb66932.txt |
| The whole src suite (every importer: engine.ts is imported by nearly every test) | CHECKED on 6deb66932, a clean worktree: `# tests 5193 # pass 5190 # fail 0 # cancelled 0 # skipped 0 # todo 3` EXIT 0 (5,169 on 0.10.9 + the 24 new; the todos are main's R-165.312 and 4-3's boulder fixer). On 9130c1c79 the first run found exitSting.test.ts's source window (my door line pushed the chime out of its 400 characters): the line moved after the chime, fixed in bda06b499 | logs/suite-6deb66932.txt |
| The lock vs 717888b01 | CHECKED: record on 717888b01 `lock: wrote 3264 builds of 102 stages`; check on 9130c1c79 `lock: 102/102 stages unchanged` EXIT=0; check on the final head 6deb66932 `lock: 102/102 stages unchanged` EXIT=0 | logs/lock-record-717888b01.txt, logs/lock-check-*.txt |
| generalitycheck | CHECKED on 6deb66932: `92 engine files (309 exempt ...), 26 literals, 26 known PASS` EXIT 0 | logs/generality-6deb66932.txt |
| The lead's re-plays on the FINAL head 6deb66932 (vite restarted on it) | CHECKED: 3-4 adult Normal upright fresh and 3-5 kid Easy sideways fresh, each `BAR PASS` 7/7, SHRINE, lives lost 0, hits 0, rescues 0, page errors 0, console errors 0 (lags in the table) | traces/head-6deb66932-*.txt |
| THE 12 PAGE TRACES (3-4, 3-5 x adult Normal upright, kid Easy sideways, middle Easy sideways x lessons off and fresh) | CHECKED: 12/12 `BAR PASS`, 84/84 lines ok (worst lag 388 px; the moss line 16-57 px), 0 MISSING, each SHRINE, lives lost 0, hits 0, rescues 0, page errors 0, console errors 0. Table below. Played on 9130c1c79; the head's later change fires only on a must card (the level's own warning), and the 12 plays' card logs hold 0 must cards (grep "CARD.* must " = 0) | traces/head-9130c1c79-*.txt |
| 3-3 sayspage, `all`, Normal default + Skip tips, Easy default + Skip tips | CHECKED on 6deb66932: all four "he walked to the end", `PASS: every story line the stage lays, and every must, came up on the card` EXIT=0. "I'm not hiding. I'm keeping you warm." ON THE CARD 6.2-6.3 s after it was said (717888b01, same tool, same four: 19.2-19.3 s, PASS too: its bar is only "came up"); the warning 0.0-0.1 s; "It's bigger..." 0.1 s (base 0.7-4.3 s); "Pokey... it's a sloth" 0.1 s; Pokey's reply 6.8-6.9 s after it was said (behind Dot's, her reading time; base 6.8-7.8 s) | logs/sayspage-3-3-*.txt |
| 1-1 fresh, every card as on 717888b01 in the same order | CHECKED, with a limit: the page play (adult Normal upright, fresh save, prologue skipped) showed the same cards in the same order on 717888b01 and 9130c1c79 (one card: the bounce lesson at 18.8 s), but the first-timer was stuck at the opening (x84) and rescued at 16.3 s on BOTH, so the page did not play 1-1's coach and first lessons (Found, not mine). Headless, the real engine and queue: dotPace --fresh (Tips, the quick route, Worlds 1-6 on one fresh save) on 717888b01 and 6deb66932: `55/55 stages: the same lines, in the same order, at the same times` (1-1: the gap lesson 2.6 s, the double-jump hint 24.3 s, the bounce lesson 43.8 s, the shrine lesson 149.2 s). NOT CHECKED: 1-1's touch coach on the page | traces/*-1-1-*.txt, logs/dotpace-fresh-717888b01-vs-9130c1c79.txt |

### The 12 plays (lag in px of each of Matt's lines, first on screen vs its spot, in the level's order; the base for contrast)
| Play | Shrine at (game s) | Lines ok | Lags | Exit scene after the door (wall) |
|---|---|---|---|---|
| 3-4 adult Normal upright, lessons off | 154.0 | 7/7 | 28, 127, 36, 91, 207, 298, 309 | (older tool) |
| 3-4 kid Easy sideways, lessons off | 152.7 | 7/7 | 47, 137, 90, 137, 197, 246, 271 | (older tool) |
| 3-4 middle Easy sideways, lessons off | 179.3 | 7/7 | 203, 29, 82, 119, 52, 223, 160 | (older tool) |
| 3-4 adult Normal upright, FRESH | 154.1 | 7/7 | 56, 127, 82, 64, 188, 261, 198 | 6.0 s (with the hum replay) |
| 3-4 kid Easy sideways, FRESH | 152.8 | 7/7 | 65, 149, 114, 45, 197, 301, 207 | 7.2 s |
| 3-4 middle Easy sideways, FRESH | 178.9 | 7/7 | 211, 63, 17, 82, 52, 223, 179 | 6.6 s |
| 3-5 adult Normal upright, lessons off | 231.9 | 7/7 | 133, 57, 23, 30, 281, 145, 239 | 3.1 s |
| 3-5 kid Easy sideways, lessons off | 229.0 | 7/7 | 69, 45, 16, 135, 283, 144, 199 | 2.5 s |
| 3-5 middle Easy sideways, lessons off | 289.5 | 7/7 | 25, 31, 43, 87, 388, 43, 264 | 1.9 s |
| 3-5 adult Normal upright, FRESH | 228.9 | 7/7 | 124, 130, 5, 104, 332, 43, 201 | 3.0 s |
| 3-5 kid Easy sideways, FRESH | 226.9 | 7/7 | 133, 183, 44, 43, 345, 100, 311 | 2.2 s |
| 3-5 middle Easy sideways, FRESH | 284.4 | 7/7 | 99, 151, 181, 16, 296, 24, 255 | 1.9 s |
| FINAL HEAD 6deb66932: 3-4 adult Normal upright, FRESH (the lead's re-play) | 154.2 | 7/7 | 157, 51, 63, 36, 262, 271, 208 | 5.7 s |
| FINAL HEAD 6deb66932: 3-5 kid Easy sideways, FRESH (the lead's re-play) | 228.0 | 7/7 | 87, 91, 35, 107, 442, 127, 301 | 2.6 s |
| BASE 717888b01: 3-4 adult Normal upright, FRESH | 151.1 | 2/7 | 157, 444, 1157, 3887, 1753, 1809, MISSING | the card replaced "That was YOU?" |
| BASE 717888b01: 3-5 middle Easy sideways, lessons off | 284.8 | 6/7 | 3322 (the border, again at x8485), 322, 264, 87, 379, 33, 255 | |

3-4's order: Ooh / Stand still / Lit ones / Drips / top / hurry / "That was YOU?"; 3-5's: border / moss / Don't. Move / stops / pebble /
Pokey's / Dot's. The fern (3-5 kid Easy lessons off): the fern card went at x3208, once read with the fern 500 px behind him (base: up to
x4666), and the fern tip never came after the fern (base: x4738).

### Polish check (looked at on the stills, phone size)
- pics/3-4-shrine-them-upright-adult-normal.png and pics/3-4-shrine-them-sideways-kid-easy.png: at the shrine, Pokey cheering in the door
  and Dot's last line "That was YOU? I thought it was them." whole on the card, clear of him, upright and sideways; the clear card comes
  after it (6.0-7.2 s after the door on 3-4, which also plays the hum replay; 1.9-3.1 s on 3-5). Before, that card was never seen.
- Nothing is drawn differently: the same bubble, the same words; only when each card comes and goes changed.
- What a player now sees that is new: at the door Pokey stands until the level's last line has had its reading time (at most 10 s; a tap
  moves on), as he already did for the cheer and 3-4's replay.

## Found, not mine
- tools/inspect/firsttimer.ts:7350 reads `process.env.FT_BROKEN` without the `typeof process` guard its other reads have: on the page
  (pagebot) the first-timer crashes there ("ReferenceError: process is not defined") when it has fallen back three times. My pagebot2 copy
  gives the page an empty `process.env` (the game reads process only behind typeof: petalPass.ts:122).
- On the page, 1-1 on a fresh save: the first-timer adult is stuck at its opening (x84) for 16 s and is rescued at 16.3 s, on 717888b01
  and on the head alike, so a page play of 1-1 checks only the stage after the rescue. The prologue also needs a "Skip intro" tap
  (pagebot2 does it).
- The lead's pagebot ends 4 s (wall) after the door; with the clear card now waiting for the level's last line, pagebot2 watches until the
  exit scene takes the screen (up to 20 s) and logs when.
- Follow-up idea, not built: World 3's wayside fern card, once read, could give way to the engine's fern tip when he is beside the fern
  (both are general lines; today the tip waits behind the card and is dropped when the fern is behind him).

## Learned
- A queue rule is not proven until a page play is traced with the queue's own events (card number, start, end, why): the SAID rows
  alone made one card look like four showings. tools/pagebot2.mjs in this folder logs every card event and when the exit scene comes; use it.
- Fix the rank and the cut-in together, then play: my first head plays found three more holds the unit tests did not have (a level card
  left unread holding the next level line, Dot's flight eating the minimum, the tap's lesson lost on a cut card).

## Minutes and cost
- Started 10:05 AM ET; CP1 10:22 AM (17 min); the fix and its tests by about 10:35 AM; the 12 plays done 11:14 AM; the head re-plays, 3-3
  sayspage and the lock on the final head by 11:45 AM; the whole suite on the final head ended 1:21 PM. Total 3 h 16 min against the 2 h budget
  (over by the suite's own run time on a loaded 4-core container: its gen2 bot files take 25-40 min each; the lead's 11:35 AM call: "take
  the time to do it right"; hard stop 2:02 PM).
- Cost: get_session shows no dollar figure for this session (model and effort only: xhigh); the lead reads it from the account.
