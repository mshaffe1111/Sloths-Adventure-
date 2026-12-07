# ENG-33J: a giant comes out of the dark and goes back into it. Branch t-eng-33j from 32bbd5a74 (t-eng-33f's code head)

**SUPERSEDED IN ONE PLACE (9:57 PM ET Sun 12-06): this branch's head moved on to ENG-33L (02c979def: the dark closes over a body that
walks off; reference/qa-reports/ENG-33L/REPORT.md). GitHub run 47732745045 on 54f5df9a7 never left the queue and was replaced by
47737366043 on 02c979def. Everything below is ENG-33J's local proof on 748887a7f / 54f5df9a7, accepted by the lead at 9:04 PM ET;
where it says a body that goes into the dark "walks on until it is out of the view", ENG-33L changed that.**
CHECKED = I ran it and the counts line is copied from the named log (`reference/qa-reports/ENG-33J/logs/`). REPORTED = someone
else's word, or read in code and not run. Times are from `TZ=America/New_York date`.

## The fault, confirmed in the code first (32bbd5a74)
- **Drawn before its first stretch:** `pieces/gaitPiece.ts:77 has()` is true for a 'wait' body with no `prev`, so `:334-343` draws it
  standing at its `x` from the level's start, `:252-279` frames it, and `:325-332` draws its whole line of prints from the start.
- **Drawn after its last:** `gait.ts:434-437` puts it in 'rest' (or 'home' then asleep), `gait.ts:403` returns for good there, and
  `has()` stays true: it is drawn for the rest of the level. Only a closing ever reached 'gone' (`gait.ts:527`).

## What changed (file:line on the code head 748887a7f; its src is 90ea6fa88's, the commits after that are the stills tool)
- **`gait.ts:163 fromDark`, `:167 intoDark`** (two words on a Giant row), `:250 GaitLink` (what the piece tells the script: `unseen`,
  `held`, `back`). Out of the dark: nothing until he passes `from` (`pieces/gaitPiece.ts:85 has`), then it sets off from `x`, or
  from a whole number of four strides further back where `x`'s drawn box would show, and walks in with no stop (`gait.ts:297
  walkingIn`); its script starts at `x` as the row says. Into the dark: past `to` it walks on with no stop and no end to its path,
  and is 'gone' the step its whole box is out of the view (`gait.ts bed`); on a closing, its walk off goes on past `out` until then.
- **One creature, one body** (`gaitPiece.ts:176 tellDark`): a body out of the dark does not come while another body of its beat is
  about, nor for 0.25 s after he is set down somewhere (the view cuts to him after the step).
- **Out of the view it takes nothing:** it hears nothing, a closing's hold does not count, and when it comes into view mid-stop he has
  the announce and the grace before it listens.
- **The drawn box:** `gaitDraw.ts:80 gaitSpan`, one definition of "all of it", held to every coordinate the drawer paints.
- **Its prints show as its feet lay them** (`gaitPiece.ts:190 lay`).
- **The lay refuses** (`gait.ts:629-631`, `:683-690`, `:698`): out of the dark with `after` or a `trail`; into the dark with `sleeps`
  or a stretch after it; a body out of the dark behind an earlier body of its beat that stays.
- **THE AFTER-WAKE FOOT (the lead's item, 8:02 PM): BOTH.** (a) the piece, `gait.ts:462-466`: when he passed `to` while a half-step's
  foot was in the air, that foot came down a stride on, on a print whose shadow had shown 0.03 to 0.50 s (Normal's lead is 0.6 s):
  30 of 12,748 footfalls with the pass swept over the script; now it comes down on its own print first and the walk on starts with a
  whole step. (b) the bot, `tools/inspect/firsttimer.ts:5114-5118`: it read nothing past `to`; now it keeps behind the hindmost foot
  and off a shadowed print while a body walks on and he is still by it. DIRECT-33G's own run could not be replayed: its `sleeps` row
  and log are not on origin/t-direct-33g (still a472bda7).
- **Outside the three files (the lead said fine, 8:12 PM):** `direct/lay.ts:80`, `:194` (a `then` stretch may say `intoDark`, and
  inherits neither word); `direct/gaitHarness.ts:133-170` (the dark toy row, appended); `tools/engine/gaitBoot.ts` and
  `gaitshoot.mjs` (the page and the stills take row 'dark'); `tools/inspect/firsttimer.ts:5109-5121` (the bot: lets one walk off into
  the dark; reads one that walks on past its stretch; reads nothing it cannot see); two tests appended to `gaitBots.test.ts`.
- **How a level lays it:** `reference/qa-reports/ENG-33D/PIECES.md` section 1d.

## Proof
| Bar item | Result | Counts line and log |
|---|---|---|
| RED on the base: the two faults on a toy row, a test that uses only the base's own names (`red-on-base.test.ts.txt`), clean worktree of 32bbd5a74 | CHECKED: red | "# pass 0 # fail 2": the waiting body `has` a body and 3,960 paths were painted of it in 90 frames with he not yet at its stretch; the body past its end is 'rest' and `has` a body for good. j-red-on-base-32bbd5a74.txt |
| GREEN after: the same file on the head | CHECKED | "# pass 2 # fail 0", same log |
| `src/game/gaitDark.test.ts` (new, 20 tests: the two faults, the walk-in, no hearing unseen, one creature one body, the drawn box, the lay's refusals, the shadow's lead, 12 played) | CHECKED | 20 of the 103 below |
| PLAYED, the real engine and its own camera, 390x844 and 844x390, Normal and Easy, three ways each (he lets the first walk off; he is set down right beside where the second would stand; he walks on under the first and out-paces it): 12 runs | CHECKED | every run: most giants in the view on a frame 1, frames with two 0, bodies that appeared or went with any of their box in the view 0, came [0,1,1], went [1,1,1], all three end 'gone', the wall broken, he walks out. Each body seen: 1020 to 1400 / 120 to 251 / 198 to 951 frames. Widest pull-out 1.65 upright, 1.56 sideways. j-played-7b17ca384.txt |
| the lead's (1): an intoDark body never stalls the next | CHECKED | lingering: he watched it go 183 to 305 frames, then the second came (8 runs). Walking on under it: 102 to 204 frames between its feet, then it was out of his view and the second came and was seen 120 to 150 frames (4 runs). Same log |
| the lead's (2): nothing of a body out of the dark before some of it is in the view | CHECKED, with one thing named | frames it listened with the whole of it out of the view 0; frames its foot's shadow was in the view with the whole of it out 0 (12 runs); the second's first listening frame is 39 to 84 frames AFTER its first frame in the view (the 8 runs where it listened before he left its stretch). NAMED: its footfalls do fall, sound within 500 px and count on its beat while it walks in unseen: it has to walk to come in. Same log |
| set down beside where it would stand: it walks in from further back | CHECKED | the second set off 672 px back upright and 1,008 px sideways (whole fours of strides), nothing appeared in the view. Same log |
| castBots tiers on the dark row: all 7, sideways and upright (14 runs), `tools/inspect/gaitBots.test.ts` | CHECKED | misses 0, spared 0, stamps 0, feet on him 0, knocks 0; most giants in his view 1; appeared or went in his view 0; each of the three seen over 60 frames; he let the first walk off; the first two 'gone', the wall broken; end 'shrine', 0 rescues, 0 harms, 0 stuck. The listening plant: every tier heard. The whole file "# tests 7 # pass 7 # fail 0". j-final-748887a7f.txt |
| THE SHADOW'S LEAD (the after-wake foot, the piece's half), the committed test, the fix taken out | CHECKED: red | "sleeps normal: 15 of 4946 footfalls landed on a print whose shadow had shown under 0.6 s (the least 0.03 s ...)"; my first probe over two turns of the script: 30 of 12,748. j-shadow-lead-red-green.txt |
| the same with the fix: a body that then sleeps, one that goes into the dark, a plain one; Normal and Easy | CHECKED: green | "# pass 1 # fail 0": 0 short on all six. No toy test moved: the 79 tests of the eight older gait files pass as they were, none edited |
| plants, once each, clean worktree, put back (11) | CHECKED: each red | has without the dark term "# pass 5 # fail 15"; never gone "6 / 14"; always from its x "14 / 6"; no one-creature hold "17 / 3"; no wait after a put-back "18 / 2"; hears unseen "11 / 9"; the box three tenths short "17 / 3"; the half-step fix out "19 / 1"; the lay's refusal out "19 / 1"; the bot does not let it go "0 / 1"; the bot reads the unseen "0 / 1". j-plants-7b17ca384.txt |
| the giant's nine test files, whole, and ciTests, clean worktree of the final code head 748887a7f | CHECKED | "# tests 103 # pass 103 # fail 0", EXIT 0. j-final-748887a7f.txt |
| every OTHER test file that imports a file I changed (43 files, most of them through the bot, firsttimer.ts), whole, clean worktree of 7b17ca384 | CHECKED | "# tests 541 # pass 540 # fail 0 # cancelled 0 # skipped 0", EXIT 0 (9:03 PM ET; paused by pid for 5 minutes while the draw check ran alone). The one that is neither is a `todo` test that was there before me (tools/inspect/chaseBots.test.ts:110, the open CHILD chase; that file is unchanged from the base). j-importers-7b17ca384.txt |
| tsc; generalitycheck, on 748887a7f | CHECKED | no output, EXIT 0; "generality check: 91 engine files (309 exempt under the engine folders), 26 literals, 26 known" PASS. j-final-748887a7f.txt |
| the lock vs 34c13cfa0 (3264 builds of 102 stages; the base recorded this session in a clean worktree of 34c13cfa0), two runs, two clean worktrees of 90ea6fa88 | CHECKED: CHANGED 0 | each "lock: 102/102 stages unchanged", EXIT 0 (8:46 PM ET). j-lock-run1-90ea6fa88.txt, j-lock-run2-90ea6fa88.txt, j-lock-base-record-34c13cfa0.txt |
| the draw check ALONE, both ways, clean worktree of 748887a7f: the DARK row (slot 3-3, `__GAIT_ROW` dark) | CHECKED | "played 2 of 2 asked", "PASS (63 s ...)": upright fillStrokeCalls 562.75 (limit 1800), drawImageCalls 59.50 (400); sideways 897.00 and 80.50. j-drawcheck-dark-748887a7f.txt |
| the same: the first toy row, 3-95, 3-96 | CHECKED | "played 6 of 6 asked", "PASS (141 s ...)": the giant's row upright 571.75 / 60.78, sideways 978.50 / 97.00. j-drawcheck-toys-748887a7f.txt |
| the same: the rest-and-wake row | CHECKED | "played 2 of 2 asked", "PASS (63 s ...)": upright 563.75 / 60.50, sideways 950.00 / 83.75. j-drawcheck-rest-748887a7f.txt |
| GitHub, the candidate run on the branch | NEVER RAN | 47732745045 on 54f5df9a7 stayed queued and was replaced by 47737366043 (ENG-33L's push, 9:42 PM ET) |

## Pictures (the dark row, lent slot 3-3; real frames, the world held on the frame)
`reference/qa-reports/ENG-33J/stills/` (16: `gait-normal-{port,land}-d1..d8`; "PASS: 16 stills", every shot HELD on its frame, what the page built SAME as what the boot laid: j-shoot-dark-748887a7f.txt). I looked at them: d2 it walks off ahead of him; d3 its rump and hind legs at the view's edge; d4 gone, its prints alone on the floor; d5 nothing ahead before his stretch; d6 its head and forelegs come in at the edge, its foot's shadow on the next print; d7 it comes on; d8 the closing stands. Nothing stands where no body should be.

## Rough, named plainly
- **The giant is still the stand-in ink shape** (ENG-33B's), not painted art. Nothing here changes how it is drawn.
- **A body that goes into the dark the way he travels is slow to leave a player who runs on under it** (it comes on after him at
  105 px/s): sideways he is about 2,900 px on before it is out of his view, and the next body does not come until then. With the next
  stretch nearer than that, a fast player passes the whole stretch first and its body never shows (played: no stall, nothing
  pops, but no giant there). The toy starts the next stretch 3,300 px on; PIECES.md 1d says so. No lay check refuses a nearer one.
- **A body out of the dark that stands ahead facing away** (a closing) needs its `from` about two sideways screens before its `x`,
  and the body before it gone by then; otherwise it walks in from BEHIND him (up to 30 s, played). No lay check refuses it.
- **"Out of the view" is its drawn box with 24 px to spare**, and the box is generous ahead (0.8 of its height; its head reaches
  0.6). So it starts to listen about 110 px of his walking before its head actually shows: he has the announce and the grace from
  that moment, about 0.6 s of it with something to see on Normal. The first miss of a stretch is spared as always.
- **Its footfalls are heard and counted on its beat while it walks in unseen** (it must walk to come in): the thud within 500 px
  of the view's edge, and anything on its beat moves. No shadow shows and nothing listens before some of it is in the view.
- **The played test's thumb is not a bot:** it stands, or walks straight on, and dodges nothing. A foot came down on him once in 3 of
  the 12 played runs (Easy: beside upright, pass upright, pass sideways; knocked back to a print, no heart). The bots, which keep off
  a shadowed print, took none in 14 runs.
- **A closing with no `intoDark`** is still gone at its `out`th footfall wherever it is (as before): a level's last giant should
  say `intoDark`.

## Found, not mine
- **Every piece culls with `v.x + v.w / v.zoom`, and `PieceHost.view.w` is already world px** (`engine.ts:802-807`, `:1445
  camera.viewportWidth = w / zoom`; the type's comment says "screen px"). With phone zooms under 1 it only over-draws (sideways the
  cull edge is about 450 px too far out). I read the view as `v.x + v.w` for the dark and left the rest; the lead has it logged.

## Learned
- A piece that asks "is it on the screen" must ask it of the view the player will SEE: the view at a piece's step is the one before a
  put-back's cut. The played test caught a body appearing in view only when he was set down beside it; the fix is a quarter second's wait.
- Time every footfall's shadow, not just the usual walk: a state change with a foot in the air is where a lead goes short.

## Hours and cost
Started 7:49 PM ET (the session's created_at); plan 7:56 PM; code pushed 8:11 PM; local proof 9:01 PM ET; the importers in at 9:03 PM. `get_session` shows no cost
figure for this session (model claude-fable-5-2, effort high): REPORTED as not available to me.
