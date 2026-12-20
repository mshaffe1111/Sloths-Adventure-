# ENG-SLITCUE: a player can't find the tear in 4-5 (REPORT)

**STATE (2:40 PM ET): done, every bar item green**, at code head 7ae59b41e on t-eng-slitcue (base: release-0.10.16 at 7f1839c39; the two
code commits 78d5e4a57 and 7ae59b41e cherry-pick clean onto it). Jobs 1, 2 and 3 are done.
**NEXT STEP (the lead's call):** (1) rule on rough spot 1 below: take the "Not there!" card down once he is in the place. That needs about
3 lines in engine.ts, which is outside this brief's files. (2) Rule on job 3's rows (the net knots and the tangle have the slit's fault).
(3) Lift 78d5e4a57 and 7ae59b41e onto release-0.10.16 for REL-48's re-freeze.

## What changed (engine files only; no stage id, no level data)
- `src/game/w4Net.ts`: `SLIT_CUE` (stuck 2 s, again 12 s, far 200 px, edge 40, glide 0.3 s, frame 1 s); `slitMark` (lit while shut or
  through, fades over the knot mark's KNOT_MARK_FADE once done); `slitWaitAt` (the tear's near edge, at its middle's height);
  `byFarKnot` (his hands within 200 px of a far knot that only a slit frees); `stepSlitCue` (2 s still in the wrong place, then again at most
  every 12 s); `dotAtSlit(.., waiting)` (Dot waits at the near edge facing him, and glides to the middle over 0.3 s as he holds it);
  `SLIT_WHERE` (read from its dotLinesData.ts row).
- `src/game/w4Play.ts`: per slit, `slitNear` (he is on the net its tear is in, or by its far knot, while it is shut and that knot is still
  tied) and `slitCue`. Each frame the cue steps; at `say` it calls `h.say(SLIT_WHERE, 3.4)`. `dotOut()` and her scouting's `busy` count her
  waiting at the tear. `drawSlit` draws the knot spot's own mark at the hold place: the mark is now one function, `drawSpotMark`, which
  `drawKnot` uses too, drawn as before (its draw test holds it). `drawSlitDot` draws her waiting. `look()` eases the view over between him
  and the hold place once he has hung still in the wrong place for 1 s. Upright at Matt's spot, the tear, Dot and the mark were off screen;
  see still head-normal-upright-a-matt beside the base's.
- `src/game/dotLinesData.ts`: one row, `w4.slit.where`, kind 'help', "Not there! Hang still here, by the tear."
- Tests: `src/game/slitCue.test.ts` (the real engine on the slit toy 4-52, both settings, with the page's queue) and
  `src/game/slitCueDraw.test.ts` (the mark, Dot's place, the cue's clock, a knot's spot unchanged).

**The line's route (told to the lead at 1:52 PM):** it goes out through `h.say` (Dot's line, laid, said every time), not `h.tip`.
`h.tip` is once a stage per device (tipMemory), and a 'help' row sent bare becomes 'struggle' from the engine, which Tips (Normal's default)
drops. As a laid line it shows on Tips and Help, skips the Tips gap and busy cap, and never cuts in over a must or a warning (dotGuide.ts
ownCutIn).

## Proof (CHECKED by ENG-SLITCUE; every log on this branch)
| Bar | Counts line | Log |
|---|---|---|
| (a) toys RED on base | base 7f1839c39: slitCue.test.ts `# pass 5 # fail 4` (the "Dot says where" and "Dot out at the tear" tests, both settings, fail; the 4 guards and the queue check pass); slitCueDraw.test.ts `SyntaxError: ... does not provide an export named 'SLIT_CUE'`, `# fail 1` | run in a clean base worktree (output quoted here) |
| (a) toys GREEN on head | 7ae59b41e: slitCue.test.ts + slitCueDraw.test.ts `# pass 14 # fail 0` | in logs/touched-tests-7ae59b41e.txt |
| (a) timing, toy engine | said at `[2.1,14.1]` s after he hung still (both settings); on the page queue's card at `[2.1]` s; never in the place; never once open; never while he climbs about | slitCue.test.ts console line |
| (b) stills, 4-5 step 6, 412x915 and 915x412, base beside head, Normal and Easy | 16 stills: a-matt (x 8500, net 7's top right, 3.2 s on) and b-place (in the hold place, tear open, n8 down) | `stills/4-5-<base\|head>-<setting>-<shape>-<a-matt\|b-place>.jpg` |
| (c) first-timer trace on the page, fresh save | head: the line on Dot's card 2.2 s (Normal upright), 2.17 s (Normal sideways), 2.23 s (Easy upright), 2.2 s (Easy sideways); n8 free 4.03 / 4.1 s (Normal), 2.7 / 2.7 s (Easy) after the hold place. Base: line `null`, dotOut false, n8 free the same | `stills/trace-*.json` (tool: `slitshoot.mjs`) |
| (d) the lock vs release-0.10.16 | `lock: 102/102 stages unchanged` (lockall --check on head vs base's --out, 16 layouts x both settings); and the two --out files compared: `lock: 102/102 stages unchanged (3264 builds base, 3264 head)` | logs/lockall-*.txt, logs/lockcmp-base-vs-head.txt |
| (d) castBots 4-5 seeds 1-40 both settings | head: every tier `PASS 40/40` (kid, adult, child, middle on both; expert on Normal only, by design: castBots.ts:39), PASS means no rescue; medians kid 160.5/149.7, adult 160.5/149.8, child 174.1/155.7, middle 166.9/150.4, expert 160.7 s. **Base output identical, line for line** | logs/castBots-4-5-s1-40-{base,head}-*.txt |
| (d) drawcheck 4-5 alone, both shapes | `✓ 4-5 port ✓ 4-5 land ... PASS (69 s)`. Its 4 spots are fixed (limits.json); the note names spot 0 at x 650. I can't say a spot sat at the slit (x 8412). The mark adds 2 ellipses and 4 strokes while a shut slit is near | logs/drawcheck-4-5-head-7ae59b41e.txt |
| (d) playerText, dotGuide and queue tests whole, tsc, touched tests | 49 files that import w4Play/w4Net/w4Kit/dotLinesData + playerText + dotGuide* + queue* + slitCue* + ciTests: `# tests 576 # pass 576 # fail 0`; `npx tsc --noEmit -p .` clean | logs/touched-tests-7ae59b41e.txt |
| (e) cherry-pick onto release-0.10.16 | in a scratch worktree at origin/release-0.10.16 (7f1839c39): `git cherry-pick 78d5e4a57 7ae59b41e` clean, no conflicts (bb68ac728, d360acf01); its src tree identical to 7ae59b41e (`git diff 7ae59b41e -- src` 0 lines) | (output quoted here) |

Frame numbers are a software renderer's (headless Chromium), not a phone's.

## Polish check (the lead looks at every still)
- head-normal-upright-a-matt: Pokey at the net's top right; Dot at the tear's near edge, facing him; the glowing mark below her at his hold
  place; the card at the top. On the base still, none of these are on screen. PASS.
- head-normal-sideways-a-matt: all three, with the card over the net's top left, clear of Pokey and Dot. PASS.
- head-easy-*-a-matt: the same, with Easy's wider mark. PASS.
- head-*-b-place: the tear open beside him, n8 unrolled to his right, the mark faded. **ROUGH: the "Not there!" card is still up** (rough
  spot 1).

## Rough spots, named
1. **The "Not there!" card can outstay its moment.** In still b-place he is in the right place, the tear is open and n8 has dropped, and the
   card is still up (on the phone a card stays until it is tapped or has been up 3x its reading time). The engine can take a passed line
   down (`onGuide(text, 0, true)`, engine.ts:3747), but W4Host has no hook for it, and engine.ts is outside this brief's files. The fix is
   about 3 lines (W4Host `unsay?(text)`, engine.ts wiring it to the passed-line call, w4Play calling it the frame he enters the place).
   It needs the lead's word.
2. **The page says the line once a stage**, whatever the engine sends: dotSay.ts:21 `REPEAT.plain = 1` (Matt 2026-10-29, "the same words
   once a stage"). The engine repeats it every 12 s while he stays stuck (toy: 2.1 s and 14.1 s), but the card shows it once. What stays
   on screen for a player who missed it: Dot at the tear and the glowing mark, for as long as he is on that net.

## Job 3: the same fault elsewhere (report only; nothing changed)
Found by building every shipped World 4 stage (layout 1, Normal) in the real engine and listing its wait-in-one-place pieces
(`j3-scan.txt`, the output of `j3scan.ts` run from a worktree root). 4-1, 4-2, 4-4, 4-6, 4-7, 4-10 and 4-D lay none of them. "Shown" means
drawn on screen where he must be. "Told" means the ENGINE says something to a player who waits in the WRONG place. A level's own laid line
before the piece doesn't count: it is said once, at a place, whatever he does.

| Piece | Stage: x (his place) | Place shown on screen? | Wrong-place waiter told? | Note for the lead |
|---|---|---|---|---|
| far knot through a slit (HOLD IT OPEN) | 4-5: slit 8412 (place 8328-8368, feet 2682), knot 8640 | YES now (the mark, Dot at the tear) | YES now ("Not there!...", 2 s) | this job |
| knot on a net (mesh spot) | 4-5: 2640-2720 (first), 14340-14420, 15364-15444, 16388-16468 | yes: the knot mark on the mesh at his feet (drawKnot) | **no**: KNOT_TEACH_NET is said only once he is under it | the slit's fault: hanging still a cell away says nothing. The same cue fits (stuck 2 s on the knot's net, not on its spot) |
| timed knot on a net | 4-5: 10520-10600, 11720-11800 | yes: the same mark | **no** (as above); the rocks teach is the level's laid line | as above |
| the tangle (caught Dot, snag) | 4-5: knot 12960, his place within 72 px of her (CAUGHT.beside) | partly: Dot tangled is drawn; his place beside her has no mark | **no**: the two caught lines come only once he is beside her | a player hanging still 100 px off her hears nothing |
| knot on the ground (vine) | 4-9: 7340-7428, 11777-11865, 30428-30516, 40730-40818, 45721-45809 | yes: the knot mark on the ground | **no**: KNOT_TEACH only once he is on the spot | 4-9 lays its own "Stand still under the knot" hint once |
| she scouts | 4-5: net 6, 6400-7200 (5 holds) | yes: Dot sits on the next hold | n/a: nothing to wait for (he climbs to her) | none |
| frond (patience) | 4-3: 980-1100, 3780-3900, 4700-4820, 13140-13260, 17980-18100 | partly: the frond itself stands at the spot's edge; no mark on the spot | **no** | waiting beside the frond, off its spot, nothing happens and nothing is said |
| bud (patience) | 4-3: 6950-7100, 10860-10980, 12410-12530, 15470-15620, 20570-20680 (great); 4-8: 6500-6630, 9840-9970 | yes: the painted pad he stands on | **no** | the pad is the place, so the risk is low |
| mist band (patience) | 4-3: 8580-8700, 16580-16700; 4-9: 24932-25132 | yes: the settle glow on the ledge (drawSettleGlow) | **no** | low: the glow is on the ledge itself |

The lead rules on each row. My read: the net knots, the timed knots and the tangle have exactly the slit's fault (still on the right net, a
few cells off, nothing said), and the same cue (`stepSlitCue`, one row of words each) would cover them. The ground knots and fronds come
next; the buds and the mist are lowest.

## Found, not mine
- A far knot that is also timed (DotKnot.timed and reached through a slit): if a gust turns her back, the knot goes back to 'tied', but
  the slit stays 'done' (stepSlit's done is final), and a far knot has no spot. No shipped stage lays one.
- My stills tool's first runs: the level's own teach line ("...by the tear and hold it.") matched my first card regex. The trace now holds
  him on the ledge before the net first, so that card is said and read, as on a real way in, then measures "Not there!" alone.

## Learned
- A repeating help line can't go through `h.tip` (once a stage per device), and a 'help' row sent bare is dropped on Tips. `h.say` is the
  repeatable path, and dotSay.ts caps the same words at once a stage on the page anyway: check the page's queue, not only the engine's
  calls, before promising a repeat.
- Judge the upright still first. The engine view is about 440 px wide upright, so anything 150 px from Pokey can be off screen: a cue
  needs a camera look (W4Play.look) as well as a drawing.

## Hours and cost
1:49 PM to 2:40 PM ET, about 0.9 h of the 2 h budget. get_session reports no cost figure.
