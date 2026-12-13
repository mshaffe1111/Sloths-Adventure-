# ENG-BAT: five piece faults in 3-9's pieces (+ job 4b, job 6)

## EXACT NEXT STEP (wrapped for the night on the lead's word, 11:04 PM ET 12/12)
- **Accepted: jobs 1-4 + 4b at code e9ad5b76e** (t-eng-bat; accept.ts PASS: touched 373/373, lock 102/102). Nothing to do there.
- **Jobs 5 + 6 are NOT accepted**: kept on branch **t-eng-bat-56** (ee47a6465 = job 6, 59d20268c = job 5, on eea70dbce = ENG-LIP's
  15b77e5b4 merged with e9ad5b76e). No marker or env switch in them.
- Tomorrow, on the lead's word: (1) merge ENG-LIP's ACCEPTED hash with e9ad5b76e (if it is not 15b77e5b4, start from it, not from
  eea70dbce); (2) commit jobs 5 + 6 on it (cherry-pick 59d20268c and ee47a6465); (3) the job 5/6 bar as ruled: castBots base (the merge)
  vs head PLAIN, on the stages a scratch marker run names (a put-back judged as a landing, job 5; job 6's tablePick at the log front),
  plus a named plain sample of unmarked stages; firstTimerBot.test; tierBots.test (recommit 1-1 only if committed runs no longer replay);
  riverRide.test 28/28; the CI rolled files that step the engine through firsttimer.ts (tools/engine/rolled.units.json); touched from
  1c3043be7 (`# touched <hash> base 1c3043be7`); lock --check vs db2b3351a with the hash on its first line; accept.ts --kind engine.
- Known from tonight's scratch (on 15b77e5b4 + e9ad5b76e): job 5 clears none of ENG-LIP's six named loops (life respawns and short
  nudges, the lead's Next list); job 5 alone does not turn riverRide green; job 6 turns it 28/28 and 2-1 child N 11 shrine, 0 rescues.
  Job 5's W1-W3 dry run (vs 7552dfd): 56 of 2160 rows moved, none pass->fail, 2-7 child N 5 and 7 fail->pass
  (logs/job5-dryrun-W1-W3-vs-7552dfd.txt). The all-worlds marker run was stopped unfinished (not used).

Base 1c3043be7. Branch t-eng-bat. Code heads: **7552dfd2e** (jobs 1-4), **e9ad5b76e** (job 4b on top). Job 5 is on scratch only
(the lead's order: it lands after ENG-LIP's merge, the calibration recommitted once). Times from `TZ=America/New_York date`.

## What changed
- **Job 1, the bat's eye glow baked once.** `src/game/batArt.ts` `eyeGlow()` (GLOW: r 9 world px, 4 device px per world px = 72 px
  picture, built on first use, rebuilt if the canvas is lost); `drawBatSweep` stamps it with the same 'lighter' blend at the same eye
  place and size. No gradient per bat per frame.
- **Job 2, the salamander's marks.** `src/game/salamanderArt.ts:80,:88`: the dozing 'z' and the lost '?' in `700 14/15px FONT_UI`.
- **Job 3, the friends' framing.** `src/game/friends.ts` `friendBox`, `friendsFocus` (pure): a piece COMING, and a landed one until he
  reaches its hold (or FRIENDS.hold 4 s), while he is within 240 px across, is boxed with him; a respawn's landed pieces are not framed
  (FriendRun.snap). `src/game/pieces/friendsPiece.ts` hands it to the engine's existing **PieceHost.frame** (a walking giant's rule), boxed
  by HEIGHT only (his x-range): PieceHost.focus alone could not fit 465 px between the HUD band and the foot sideways (the root still drew at
  css y 29 of 390); frame eases the view wider (capped by GIANT_FRAME.max) and back. No new camera code.
- **Job 4, a want's lines laid.** `src/game/engine.ts` stepWants: point and calmed through `sayLaid(text, 4)` (Dot, laid).
- **Job 4b, the mum's and the salamander's wrong tries** (the lead's ruling 12-12): `puzzlePlay.ts` KitHost.askedEmpty: a tap a trader
  takes with EMPTY hands (the '?' branch, only taps the kit actually takes) -> engine `wants.wrong(id,'punch')`; `engine.ts`: a blow's box
  over a led one (lead.ts `ledBox`, 72x24) -> 'punch'; coming down onto a led one or a want body (`wantPlay.ts landsOn`) -> 'stomp'.
  Walking into a body never counts. **The lead changed ENG-39B's kind**: `wants/kinds.ts` PANGOLIN_MUM_WANT notThat.on is now
  ['punch','stomp'] (was touch/punch/stomp): walking up to her is how he brings her the pup, a push for it would punish the right try and
  could wall him off her lane, and nothing reported a touch anyway.
- **Job 5** (t-eng-bat-56, not accepted): `tools/inspect/firsttimer.ts` after(): a landing the GAME made (a put-back, moved >=100 px in
  one frame, the set-down test) is a FAILED jump, remembered as a soft fall's (mem.died at the ground he left). Test in `hopJudged.test.ts`.
- **Job 6** (t-eng-bat-56, not accepted): `firsttimer.ts`, the stand at the front of a log running back at him with no next log and no
  bank in his mean hop's reach (`return next || bank ? ... : {}`): tablePick over the logs ahead and the bank within 200 px of the front
  (ENG-PLANT-c's 'a refused hop leaves a way on'). riverRide.test 26/2 -> 28/28 on scratch.

## Job 5 verdict: the bot, not the layout (the lead accepted)
3-9 kid Normal seed 29 (eacd3aa00), FT_TRACE, ledge whole every frame (logs/trace-3-9-kid-normal-29-*.txt):
jump 1 walked off the far ledge's lip and pressed late from y 828 (under the lip), hold 0.09, into the top's face, splash-back to
19200,820, judged **ok** (820 < 828-6); jump 2 single from the lip, hold 0.10, peak 745 (needs feet < 725), FELL BACK; jump 3 single from
19211 (64 px from the remembered spot, window 60), short. Set down 3 times, put past. With the fix: jump 1 SET DOWN, jump 2 a double onto
the ledge, shrine, 0 rescues. Toy repro: 3-77 kid Easy 147 (scan of 41-200): base put past at x 8160 (set down 3 times), fix 0 rescues.

## Proof (counts lines from the logs in logs/)
| Bar item | Result | Log |
|---|---|---|
| tsc | `EXIT 0` on 7552dfd and e9ad5b7 | logs/tsc-7552dfd.txt |
| generalitycheck | `generality check: 97 engine files ..., 26 literals, 26 known` / `PASS` (7552dfd; e9ad5b7 PASS) | logs/generalitycheck-7552dfd.txt |
| job 1 planted RED | batGlow.test: base `gradients built over 200 bat draws: 200`, head `# pass 1` | (run inline; test src/game/batGlow.test.ts) |
| job 2 fonts.test | base RED (salamanderArt.ts bare sans-serif), head `# pass 2 # fail 0` | touched run logs |
| job 3 planted RED | friendsCamera.test: base 4 of 6 RED sideways (`the root's top 637 draws at css y -21 of 390`), head 7/7 | touched run logs |
| job 3 a camera move changes no run | friendsBots 3-77 1-12 base vs 7552dfd: 108 lines IDENTICAL (`diff` empty), `0 bot/setting lines FAIL` | logs/friendsBots-1-12-base.txt, -job3.txt |
| job 4 planted RED | wantRow.test laid lines: base `the point line is laid` RED both settings, head `# pass 17 # fail 0` | logs/want-tests-*.txt |
| job 4b planted RED | wantTries.test: 7552dfd `# fail 6` (mum taps, mum stomp, salamander punches+stomp, both settings), e9ad5b7 `# pass 8` incl. GREEN walk-ins + pup given (wrong 0) | logs/job4b-probe-7552dfd.txt; touched run |
| job 4b moves no bot | helpBots 3-79 1-12 and 3-78 1-12: 108 lines each IDENTICAL 7552dfd vs e9ad5b7; friendsBots 3-77 1-12 on e9ad5b7 identical to base | logs/helpBots-*.txt, friendsBots-1-12-e9ad5b7.txt |
| drawcheck 3-9 (the parade, crowd on screen at spot 0 x 2925) | base eacd3aa00 land `gradients 2.50 (limit 2)` FAIL (batArt.ts:156 0.59/frame); merged t-direct-39+7552dfd `gradients 0.00` both, PASS | logs/drawcheck-3-9-*.txt |
| drawcheck 3-77 + 8-4 | `PASS`, gradients 0.00 all four; but its fixed spots put neither the crowd nor a flying bat on screen (see Found) | logs/drawcheck-3-77-8-4-7552dfd.txt |
| touched run | 7552dfd: 35 files `# pass 142 # fail 0`; e9ad5b7: 56 files + fonts.test `# pass 375 # fail 0`, EXIT 0. The brief's inherited reds are not in the touched set; pupCarry run by hand: `not ok 19 ... (normal)` on BOTH 7552dfd and e9ad5b7 = ENG-LIP's inherited 1 | logs/touched-run-*.txt, want-tests-*.txt |
| lock vs db2b3351a | record on db2b3351a `lock: wrote 3264 builds of 102 stages`; `--check` on e9ad5b7: `lock: 102/102 stages unchanged`, EXIT 0 | logs/lock-record-db2b3351a.txt, lock-check-e9ad5b7-vs-db2b3351a.txt |
| job 5 (scratch) | 3-9 seed 29 kid Normal: rescues 1 -> 0; hopJudged.test toy (3-77 kid Easy 147): base RED `8160: set down here 3 times`, fix GREEN | logs/trace-3-9-*.txt |

## Pictures (pics/)
- `glow-before-after-4x.jpg`: one bat, same frame, at 4x, before (gradient) and after (baked). In page, the eye-glow region's pixels
  differ by at most 2/255 per channel, 0 pixels over 2: not soft, not clipped.
- `salamander-marks-before-after-4x.jpg`: the 'z' and '?' before (bare sans-serif) and after (Outfit 700). (The salamanders in this still
  are the code stand-in: its painted sheet was not loaded on the scratch page; the marks are what it shows.)

## Found, not mine
- **touched.ts misses whole-tree text readers.** It lists tests that DIRECTLY import a changed source; `fonts.test.ts` reads every
  src file as text (fs walk), imports none of them, so a font change in any file never lists it (I added it by hand). What would pick it:
  a marker in such tests (e.g. a `// touched: reads-src` line, or a list in touched.ts) that touched.ts adds whenever any src file changed
  or was added. For the lead's Next list.
- drawcheck's fixed spots never put 3-77's crowd or 8-4's flying bat on screen (per-site counts: no batArt draw at any spot), so a
  3-77/8-4 drawcheck PASS proves nothing about the glow; the 3-9 run (its spot 0 at x 2925 is in the parade) is the real proof.
- The baked glow is drawn shrunk past 2.5x on the sideways 3-9 spot (0.58 a frame; shrunkOver2_5x 5.38 of 32, reported only).

## Learned
- A piece that must show something far above him sideways needs PieceHost.frame, not focus: focus only places the usual view, and
  the usual sideways view is ~540 world px under a ~155 px HUD band.
- A game put-back (soft water, a teaching river) lands him somewhere he never jumped to; any judge that reads "where did the jump
  end" must treat a >=100 px one-frame move as no landing.

## Hours and cost
Session 9:52 PM to 11:05 PM ET 12/12 (get_session created 02:52 UTC), about 1 h 15 of the 2 h 15 budget (+30 min for 4b); one Opus 5.5 session at high, no helpers, no Hugging Face. Cost: not shown by get_session.
