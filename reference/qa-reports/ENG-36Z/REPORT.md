# ENG-36Z: 3-6's pieces on one line, joined, then frozen (the merge box)

**FROZEN HEAD: a8f7e6d2760b165ab3dfc5d98427e6c78c94cf46** (frozen 2:00 PM ET, the lead's acceptance 1:23 PM). The commits after it
touch only this folder (CHECKED, `git diff --name-only`): this report, its logs and its pictures. Nothing changes on
t-eng-36z after it except a fault that stops the level (the lead decides).

Branch `t-eng-36z` from main 717888b01, forward only, every commit [skip ci], pushed only to t-eng-36z. Brief: briefs-1210/eng-36z.txt on the
lead's branch. Started 11:15 AM ET (Thu 12-10). Checkpoint 1 (all five merged, tsc clean): 12:02 PM. Every claim below is CHECKED (by me, how)
or REPORTED (by whom).

## The merges (`git merge --no-ff`, in the order the lead named each final; never rebased, never squashed)
| lane | final head (code) | merge commit | conflicts |
|---|---|---|---|
| t-eng-spd | 8f6043934 (177ee3955) | 7cbbb58ff | none |
| t-eng-36l | 4cb2c271c (b9408518d) | a87dfbd88 | none |
| t-eng-36f | b58f78c57 (ab12f1a41) | 8dfaf8f45 | 3, below |
| t-eng-rail (added by the lead, 11:44 AM; tools only) | 739b3ffd9 | e2d876f19 | none |
| THE JOIN (this box) | built on a trial line, cherry-picked | 794b72ba7, stills tool 2f4285c90 | 1, below |
| t-eng-dq | f337282ea (6deb66932; after it only its report folder: CHECKED, `git diff --name-only`) | 9ac967d17 | none |
| fix outside the join (the lead's call B, 12:05 PM): no text under 12 px | | fa27f1bbd | |
| fix outside the join (the lead, 12:13 PM): the end card with 1 to 7 things | | b935ca9eb | |
| fix outside the join (the lead, 12:38 PM): a find's words read whole with Dot carrying the light | | a108699ae | |
| the card fix finished (the lead, 12:58 PM): every button inside the safe area, 1 to 7 things, with and without medals | | a8f7e6d27 | |

## Each conflict and how it was settled (both lanes' behaviour kept; CHECKED: tsc EXIT 0 after each)
1. `src/game/engine.ts:15-17` (imports): 36F's fernPiece and fernArt lines (with its final's `drawFoundThing`) + 36L's dotTips line
   (`zoneLineHushed` added; it already holds every name 36F's own dotTips line had, so 36F's copy went as a duplicate).
2. `src/game/direct/lay.ts:34-36` (imports: lampCheck + puzzleKit/fernPiece) and the Beat fields `:163 lamp` (36L) with `:171 searchFerns`
   and `:179 hollows` (36F): all kept, side by side.
3. `src/game/threadFixtureStage.ts:240-241`: the toy rows `lamp` (3-89, 36L) and `ferns` (3-88, 36F): both kept.
4. The join's cherry-pick met conflict 1's line again: settled the same way, with `ringLight` dropped (the join deletes the stand-in).
The rest of the overlaps the brief named (DotGuide.tsx, App.tsx, stageGenerator.ts, the art inventory, CATALOG-MASTER) merged by
themselves; tsc, the suite, the lock and the lanes' own tests below are the check that they live together.
**My slip, named:** a stale, empty cherry-pick state (my second `cherry-pick e87eb98f2`, already applied as 2f4285c90) refused the first DQ
merge, and my output filter hid the refusal. I saw HEAD unchanged, cleared it (`cherry-pick --skip`) and merged. Nothing was lost.

## THE JOIN (agreed by the lead as built, 11:44 AM)
- **The plug** `src/game/engine.ts:742`: `fernLight = (x, y) => this.pieceHost.lightAt(x, y)`: ENG-36L's PieceHost.lightAt (0..1, the veil
  as last drawn), read at each fern's heart in `stepFerns` (`:10607`). The stand-in `fernPiece.ringLight` (1 inside a litRing, else 0) is
  deleted, with its `LIT_MID` import. `fernPiece.ts:60` LightQuery's comment names the join.
- **The one threshold** `src/game/fernPiece.ts:73` `FERN.litAt = 0.5`, its why written beside it. CHECKED on the real veil (a probe on my
  trial line, and fernLamp.test): in Dot's stretch the light reads 0.15 at its darkest (LAMP.ambient) and 1.0 inside her shape. Her edge
  falls 1.0 to 0.15 across the hole's outer fifth (her shape x1 to x1.25: 43 px upright, 65 sideways, Normal) and crosses 0.5 at x1.15,
  the middle of that soft edge. So the fern glints where the screen shows her edge (any value from 0.3 to 0.9 moves it a few px). A
  sleeping glowworm's glimmer (r 12) adds nothing at a fern's heart (measured: the door fern reads 0.15 in the dark with its glowworm
  asleep). A woken one reads about 0.8, so its glowworm still shows a fern. His own glow (r 125) reads 0.5 about 95 px from his middle,
  inside her light (the test checks it).
- **The veil, fillable without a canvas** `src/game/engine.ts:7867` `fillVeil()`: render's veil-building block (no canvas in it) moved
  out unchanged into one method; render calls it (`:8895`) and draws what it made (`veilDraw`, `:723`). Headless nothing draws, so the
  light query reads everything lit (ENG-36L's contract). fernLamp.test calls fillVeil each frame, as render does. **The veil-calls hash
  with no lamp is still 863029bd3c23ba94** (the same calls, the same picture), and drawcheck passes on the seven stages below.
- **The fern toy with the lamp** `src/game/direct/fernHarness.ts:23` `lampFrom: 400`, `:46` `lamp: { x0: T.lampFrom }` (Dot carries the
  light from past the spawn's glowworm to the end). `:49`: the door fern's glowworm is now ASLEEP. It was awake, so the right fern was lit
  by its own glowworm and nothing could show her light doing it. A stop still wakes it.
- **The join's test** `src/game/fernLamp.test.ts` (new) runs on the real engine: 3-88 with the lamp, Normal and Easy, upright 390x844 and
  sideways 844x390, the game's own camera. It proves:
  - the right fern glints from the step that first reads its heart >= FERN.litAt in her light, and not one step before. A step reads the
    veil drawn the frame before: the one-frame lag both lanes named, which the glint's 0.3 s fade hides;
  - it stops glinting when her light leaves it;
  - the wrong fern's dew flashes the step her light reaches it, and a wrong fern never glints;
  - in her stretch, on his floor, his own glow never shows a fern her light does not.
  Planted: FERN.litAt = 2 fails it (the test's own second case). Planted on my trial line, a fern that reads no light (`() => 0`) fails it:
  "the door fern in her light (heart 1.00) glints only 0.00".
- **The stills tool** `tools/engine/fernshoot.mjs` gets two shots before 36F's own: `0a-lamp-edge` (walking in, no glowworm woken, a wrong
  fern's heart 0.35-0.65) and `0b-lamp-glint` (walking on, no glowworm woken, the door fern's glint full). Each shot's line now also logs
  every fern's light and the woken glowworms.

## Fixes outside the join (the lead's calls; one commit each)
1. **fa27f1bbd, no text under 12 px (UI-14).** Cause: 36F's ab12f1a41 set the sideways end card's two-line count label to 10.5 px
   (`src/index.css:428`). CHECKED: textSize.test.ts reads `# pass 0 # fail 1` on 36F's own head b58f78c57 and `# pass 1 # fail 0` on base
   (logs/textSize-on-*.txt), so it was the whole suite's one red on 9ac967d17. The label is 12 px now, and the test is unchanged.
2. **b935ca9eb, the end card with any count of a stage's things, 1 to 7.** Cause: 36F's chip (4e68a76a8 on) wrapped the icons into rows
   inside one narrow chip. With seven things, sideways, the chip grew ~121 px tall and pushed the card's last button row past the bottom of
   the 390 px screen. CHECKED on 36F's own head: pics/card-chip-widest-36f-b58f78c57-10.5px-sideways.jpg. Now a chip with pictures is a
   bar of its own over the chips row, the whole row wide (`index.css:432` `.clr-chip.things`; `ClrParts.tsx:43`, `--n` counts the
   other chips alone): its words, its count and every picture in one line at 28 px (upright, the pictures take a line of their own).
   Upright it is never one of the six chips (`StageCleared.tsx:65`). It replaces fa27f1bbd's column rule. The DEV-only `__win` card takes
   an optional `found` (App.tsx), for the stills.
   **b935ca9eb FAILED clipcheck** (`FAIL: 4 new breach(es) (83 known)`): on the stage-cleared card WITH MEDALS, its buttons sat inside
   the bottom inset, sideways at 844x390 and upright. The bar's own row made the card taller. My card measure had judged the screen's
   edge, not the safe area, and not the medals card. That was my miss; the measure (`cardfit.mjs`) now judges clipcheck's four phone
   sizes with their insets, with and without medals.
   **a8f7e6d27 finishes it.** Only a card with a things bar changes (`ClrParts.tsx` `has-things`), and every number stays (upright still all
   six chips). Rows sit 4 px apart and chips have 3 px top and bottom. Upright, the bar's words and count share one line, and all its
   pictures fit the next line, 4 px apart (the seven in one row); the chips' numbers are 20 px. Sideways, the bar is one flush line and the
   small chips' gaps and label lines close up (`index.css:432-447`). Words stay 12 px or more and pictures 28 px.
3. **a108699ae, a find's words read whole with Dot carrying the light.** Cause: carrying the lamp, Dot rests over his front shoulder (36L,
   dotLamp.ts), right where a find's words rise (36F, "GRANDMA'S LOCKET!", `engine.ts` addFloatingText). She is a DOM sprite over the
   canvas, so she covered their start ("...DMA'S LOCKET!": the door-open stills on fa27f1bbd). Now `drawPopups` lifts any floating word
   that would be drawn on her box to just over her, and the words' own stacking carries on from there. The box is `DOT_WORDS_CLEAR`, 34 x 30
   screen px each way: her sprite and her glowworm's glow. Her place comes from the lamp piece's `dotLight`. Only Dot carrying the light
   moves a word. `src/game/findWords.test.ts` (new) runs on the real engine, 3-88 with the lamp, both ways up: he finds the door fern's
   thing and every word drawn is checked against her box. RED before the fix (`upright: frame 0: "GRANDMA'S LOCKET!" drawn at y 702 over
   Dot (1229, 696 ...)`, 34 frames), GREEN after.

## The proof (CHECKED by me in clean worktrees; logs in `logs/`, pictures in `pics/`)
Heads: **9ac967d17** = all five lanes merged with the join; **fa27f1bbd / b935ca9eb** = + the card fixes (HTML/CSS and a DEV hook only);
**a108699ae** = + the words fix (engine drawPopups only); **a8f7e6d27** = + the card fix finished (CSS and a class only), the code head.
Where a check ran on an earlier head, the line says what changed after it.

| bar | head | counts line (copied from the log) | log |
|---|---|---|---|
| a. tsc | 9ac967d17, then each fix | `EXIT 0` (every commit; the last on a108699ae) | logs/tsc.txt |
| a. the whole unit suite (792 files) | 9ac967d17 | `# tests 5215 # pass 5211 # fail 1 # todo 3` (started 12:04, ended 1:59 PM). The one fail is `not ok 335 - no text under 12 px on a phone (UI-14)`: 36F's 10.5 px, fixed in fa27f1bbd and green on the code head (the next row); the three todo lines are the base's own TODO tests. No other red | logs/unit-suite.txt |
| a. ...and every test file the fixes touch (the lead's plan, 12:29 PM) | a8f7e6d27 / a108699ae | card, on the code head a8f7e6d27: textSize + exitSting, humTally, iconRegister, fonts, humReplay `# tests 19 # pass 19 # fail 0`; words, on a108699ae (nothing after it touches them): findWords, fernLamp, fernPiece, fernBots, dotLamp, dotOnTime, dotOnTimeEngine `# tests 47 # pass 47 # fail 0` | logs/final-cardtests.txt, logs/words-tests.txt |
| a. the lock vs 717888b01 (2 layouts x both settings) | 9ac967d17 and a108699ae | `lock: 102/102 stages unchanged` (both) | logs/lock.txt, logs/words-lock.txt, logs/lock-record-717888b01.txt |
| b. dotOnTime + dotOnTimeEngine | 9ac967d17 (and a108699ae) | `# tests 24 # pass 24 # fail 0` (inside the 47 on a108699ae) | logs/dotOnTime.txt |
| b. stageQuality.test.ts whole | a108699ae | `# tests 26 # pass 26 # fail 0`; `speed: ... reference 37.1 ms median of 75 ... scale 1.56; raw thread CPU p90 225 ms, max 469 ms; scaled p90 332 ms, max 733 ms (25 stages)` (the box busy with the suite and clipcheck) | logs/stageQuality.txt |
| b. dotLamp | 9ac967d17 (and a108699ae) | `# tests 9 # pass 9 # fail 0` | logs/dotLamp.txt |
| b. lampBots seeds 1-3, both settings | 9ac967d17 | every tier (kid, adult, child, middle, expert, careful) both settings `3/3 passed to the door (no rescue), 0 strands`; middle normal lost 1 life in one run, the same as 36L's own log (lampbots5.txt) | logs/lampBots.txt |
| b. fernPiece + fernBots tests | 9ac967d17 (and a108699ae) | `# tests 11 # pass 11 # fail 0` | logs/fernPiece.txt |
| b. fernBots seeds 1-3, both settings, the lamp in 3-88 | 9ac967d17 | every tier both settings `3/3 passed to the door (no rescue), 3/3 through the path fern door, 0 strands`, lives lost 0 | logs/fernBots.txt |
| b. veil calls with no lamp | 9ac967d17 | `veil calls: 600 veils drawn, 19455 calls recorded, sha256 863029bd3c23ba94` (= base, = 36L's) | logs/veilcalls.txt |
| c. the join's test (fernLamp.test.ts) | 9ac967d17 (and a108699ae) | `# tests 2 # pass 2 # fail 0` (its second test plants FERN.litAt = 2 and sees it fail) | logs/fernLamp.txt |
| d. drawcheck 3-88, 3-89, 3-1..3-5, both ways | 9ac967d17 | `played 14 of 14 asked (scenario x orientation)` `PASS (419 s)`; after the words fix, 3-88 + 3-89 both ways on a108699ae `PASS (187 s)` (the card fixes draw no canvas) | logs/drawcheck.txt, logs/words-drawcheck.txt |
| d. artcheck | 9ac967d17 | `PASS` | logs/artcheck.txt |
| d. clipcheck | a8f7e6d27 (the code head) | `PASS (83 known) (816 s)`. Before it: fa27f1bbd `PASS (83 known)`; b935ca9eb `FAIL: 4 new breach(es)` (the medals card's buttons in the bottom inset: fixed by a8f7e6d27); a108699ae stopped by me (it would have failed the same way) | logs/clipcheck-a8f7e6d27.txt, logs/clipcheck-fa27f1bbd.txt, logs/clipcheck-b935ca9eb-FAIL.txt, logs/clipcheck-a108699ae-STOPPED.txt |
| d. generalitycheck | 9ac967d17; a108699ae | `generality check: 97 engine files (309 exempt under the engine folders), 26 literals, 26 known` `PASS` (both) | logs/generality.txt, logs/words-generality.txt |
| e. page trace 3-4 adult Normal upright fresh | b935ca9eb | `BAR PASS` (7/7 lines ok, largest lag 272 px; shrine, 0 hits, 0 rescues, 0 page errors) | logs/traces/trace-3-4-adult-normal-upright-fresh.txt |
| e. page trace 3-5 kid Easy sideways fresh | b935ca9eb | `BAR PASS` (7/7 ok, largest lag 439 px; shrine, 0 lives lost) | logs/traces/trace-3-5-kid-easy-sideways-fresh.txt |
| e. the same two, lessons off (the lead's ask) | b935ca9eb | 3-4 `BAR PASS` 7/7; 3-5 `BAR PASS` 7/7 | logs/traces/trace-*-loff.txt |
| e. (red before: the two fresh traces on the head before DQ, 2f4285c90) | 2f4285c90 | 3-4 `BAR FAIL (5)`, 3-5 `BAR FAIL (1)` | logs/dry-run-pre-dq/ |
| f. stills, the fern toy with Dot's lamp, 390x844 and 844x390 at 2x | a108699ae | `PASS: 18 stills, normal`; the bar's: pics/fern-lamp-glint-right-fern-{upright,sideways}.jpg (the right fern glinting in her light, no glowworm woken: its light 1.00, glint 1), pics/fern-lamp-edge-wrong-fern-{upright,sideways}.jpg (a wrong fern at her light's edge: 0.54 upright, front edge; 0.56 sideways, back edge), pics/fern-door-open-rock-cover-{upright,sideways}.jpg (the door open, the painted rock face over the hollow), pics/fern-find-words-whole-upright.jpg (the find's words whole over Dot) | logs/words-fernshoot.txt |
| the card measure: 1 to 7 things, clipcheck's four phone sizes WITH their safe-area insets, with and without medals | a8f7e6d27 | `PASS` 56/56; with medals and 5 or 7 things, the last button / the safe bottom: upright 390x844 793/810, upright 412x915 875/891, sideways 844x390 355/369, sideways 915x412 369/391; icons 28 px; text 12 px; nothing overflowing. pics/card-5-things-{upright,sideways}-medals.jpg (the lead's), card-7-things-{upright412,sideways}-medals.jpg (the worst), card-{5,7}-things-{upright,sideways}.jpg. (The first measure, logs/cardbar-measure.txt on b935ca9eb, judged the screen's edge only.) | logs/cardfit-final.txt |

The tools: the trace runs are the lead's LEAD-1209 pagebot.mjs + says/says34.mts + trace.py (copied unchanged to the scratch), driven by
`final-traces.sh`; the quick proofs by `final-fast.sh`; the card by `cardshoot.mjs` (all three in this folder).

## Found, not mine (named, not fixed: not in this job)
1. **The bots do not test the light; fernLamp.test and the stills do** (the lead's words). Headless the light query reads 1 everywhere, so
   the bots (and 36F's own engine tests in fernPiece.test.ts) see every right fern glint. CHECKED: fernBots gives the same lines as 36F's own
   log for every tier except the careful player, 3 s quicker (it searches as soon as it sees the glint).
2. **A stage's first second in a dark.** The veil fades in (darkShow from 0, at 3/s), so for those frames the light reads lit. CHECKED in my
   probe: the door fern read 0.91 at the toy's start and fell to 0.15 as the dark came. So every right fern starts a glint that fades, and
   (REPORTED from stepFern's code: its `lit` starts false) every wrong fern's dew flashes once at the start. Off screen in 3-88; a level
   that opens with a fern on screen in its dark would show it. That is the fern piece's to change.
3. (Dot over the find's words: found here, then fixed at the lead's call, a108699ae above.)
4. Sideways, her light already covers the hall's first wrong fern where she takes the lamp (x 400), so the sideways `0a` still shows that
   fern at her light's BACK edge (upright it is the front edge).
5. `tools/engine/fernshoot.mjs` (and my own card script, the first time) kill the `npx` wrapper and leave the vite server running. Nine
   were left on this box and used up its file watchers; I stopped them by PID. My scripts now kill by port.

## Learned
- A layout check judges the phone's safe area, not the screen's edge, and the fullest card (medals on) as well as the plain one.
  cardfit.mjs does it as clipcheck does; I should have run clipcheck before calling the first card fix done.
- A query that only a draw fills cannot be proven headless. Give the fill one method that render calls, and let the test call it. The
  same hash before and after is the proof that the move is pure.
- In a merge box, check `git status` and HEAD after every merge and cherry-pick, not a filtered log: a refused merge prints no conflict.

## Minutes and cost
Started 11:15 AM ET; frozen 2:00 PM ET (2 h 45). Budget 1 h 30, hard stop 3 h; the lead moved the hard stop to 2:30 PM at 12:58 PM for the card fix
and the freeze only. The time went on, in order: the whole suite on this 4-core box (about 1 h 45, the long pole: gen2/darkBots.test.ts
alone ran about 40 min); the three fixes outside the join (the card twice, after my first card fix failed clipcheck); the join itself
(about 20 min). Cost (get_session, this session): $30.89 at 1:30 PM.
