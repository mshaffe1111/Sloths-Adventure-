# ENG-SLITCUE: a player can't find the tear in 4-5 (REPORT)

**STATE (2:57 PM ET): done with the lead's 12-20 rulings, every bar item re-run green** at code head 3a6b44868 on t-eng-slitcue (base:
release-0.10.16 at 7f1839c39). The three code commits 78d5e4a57, 7ae59b41e and 3a6b44868 cherry-pick clean onto it, engine.ts included.
**NEXT STEP (the lead):** lift 78d5e4a57, 7ae59b41e and 3a6b44868 onto release-0.10.16 for REL-48's re-freeze. Job 3's knots, timed knots
and tangle are the next engine job (the lead's ruling 2:42 PM: not here; 4-8 ships with the tear fix only).

**A wording fix for 78d5e4a57:** its commit message says "again at most every 12 s". That repeat is gone (3a6b44868, the lead's ruling 2):
Dot says the line ONCE a stage. The commit is pushed and is not rewritten; this report is the correction.

## What changed
- `src/game/w4Net.ts`: `SLIT_CUE` (stuck 2 s, far 200 px, edge 40, glide 0.3 s, frame 1 s); `slitMark` (lit while shut or through, fades
  over the knot mark's KNOT_MARK_FADE once done); `slitWaitAt` (the tear's near edge, at its middle's height); `byFarKnot` (his hands within
  200 px of a far knot that only a slit frees); `stepSlitCue` (2 s still in the wrong place, then never again); `dotAtSlit(.., waiting)`
  (Dot waits at the near edge facing him, and glides to the middle over 0.3 s as he holds it); `SLIT_WHERE` (read from its dotLinesData.ts row).
- `src/game/w4Play.ts`: per slit, `slitNear` (he is on the net its tear is in, or by its far knot, while it is shut and that knot is still
  tied) and `slitCue`. At `say` the cue calls `h.say(SLIT_WHERE, 3.4)`. When a far knot freed through its slit comes free and the line was
  said, it calls `h.unsay(SLIT_WHERE)`, which takes the card down. `dotOut()` and her scouting's `busy` count her waiting at the tear.
  `drawSlit` draws the knot spot's own mark at the hold place: the mark is one function, `drawSpotMark`, which `drawKnot` uses too, drawn as
  before. `drawSlitDot` draws her waiting. `look()` eases the view over between him and the hold place once he has hung still in the wrong
  place for 1 s. W4Host gains `unsay?(text)`.
- `src/game/engine.ts` (the lead's ruling 1, 2:22 PM): the W4Host gets `unsay`, which clears the stage hint if it is this line and calls
  `onGuide(text, 0, true)`, the passed-line call a passed stage tip uses (engine.ts:3747; DotGuide.tsx passedLine takes it down, up or
  waiting). 5 lines.
- `src/game/dotLinesData.ts`: one row, `w4.slit.where`, kind 'help', "Not there! Hang still here, by the tear." Its old text is null (as
  `help.kickAir`). The line is keyed by its own words (`engine:<text>`), so the passed call's key matches it; with an old text, the passed
  key was the row id and the card stayed up.
- Tests: `src/game/slitCue.test.ts` (the real engine on the slit toy 4-52, both settings, with the page's queue) and
  `src/game/slitCueDraw.test.ts` (the mark, Dot's place, the cue's clock, a knot's spot unchanged).

**The line's route and gating (the lead accepted it at 1:53 PM).** It goes out through `h.say`, as Dot's laid line. With "Story lines in
stages" ON it shows on every help setting: Help, Tips and Quiet. With "Story lines in stages" OFF it does not show, and the glowing mark and
Dot at the tear alone show the place (stills `4-5-head-storiesoff-*`). It shows once a stage, never over a must or a warning, and comes down
the moment the far knot is free.

## Proof (CHECKED by ENG-SLITCUE; every log on this branch)
| Bar | Counts line | Log |
|---|---|---|
| (a) toys RED on the base | base 7f1839c39: slitCue.test.ts `# pass 5 # fail 4` (Dot says where, Dot out at the tear; both settings); slitCueDraw.test.ts `SyntaxError: ... no export named 'SLIT_CUE'` | run in a clean base worktree (quoted) |
| (a) the rulings' toys RED on 7ae59b41e | `# pass 11 # fail 5`: "said only once" (both settings), "the card comes down the moment the far knot is free" (both), and the cue's "only once" | run in a clean worktree at 7ae59b41e (quoted) |
| (a) toys GREEN on the head | 3a6b44868: `# pass 16 # fail 0`. The engine said it at `[2.1]` s only, in 26 s still there and after he moved and stopped again; on the card once at 2.1 s; `passed` carries it the frame n8 is free and the card is down | logs/touched-tests-3a6b44868.txt |
| (b) stills, 4-5 step 6, 412x915 and 915x412, base beside head, Normal and Easy | 16 stills; every head b-place has **no card** (cardAtB `null`) | `stills/4-5-<base\|head>-<setting>-<shape>-<a-matt\|b-place>.jpg` |
| (b) stories OFF (the lead's 1:53 PM condition), both shapes | a-matt: the mark and Dot at the tear, **no card** (cardAtA `null`, lineOnCardAfter `null`, dotOut true); n8 free 4.03 / 4.1 s | `stills/4-5-head-storiesoff-normal-*.jpg`, `stills/trace-head-storiesoff-normal.json` |
| (c) first-timer trace on the page, fresh save | head: the line on Dot's card at 2.2 s (Normal upright), 2.23 s (Normal sideways), 2.13 s (Easy upright), 2.2 s (Easy sideways), once. n8 free 4.0 / 4.07 s (Normal), 2.7 / 2.73 s (Easy) after the hold place; the card down by then (cardAtB `null`). Base: never said | `stills/trace-*.json` (tool `slitshoot.mjs`) |
| (c) the camera eases back, he never leaves the screen (the lead's ruling 3) | `move` in each trace, every 0.1 s: 1 s still (the view held on the tear: upright his offset in the view 296 px), then the left arrow 1 s: by the first sample after he moves (0.13 s) the view is back on its own follow (offset 296 → 218 upright, 676 → 571 sideways), then 2 s after. `offScreenSamples: 0` of 40, all six runs (Normal, Easy, stories off; both shapes) | `stills/trace-head-*.json` |
| (d) the lock vs release-0.10.16 | 3a6b44868: `lock: 102/102 stages unchanged` (lockall --check vs the base's --out, 16 layouts x both settings) | logs/lockall-check-head-3a6b44868-vs-base-7f1839c39.txt, logs/lockall-out-base-7f1839c39.txt |
| (d) castBots 4-5 seeds 1-40 both settings | 3a6b44868: every tier `PASS 40/40` (kid, adult, child, middle on both; expert on Normal only by design, castBots.ts:39); PASS means no rescue. **Identical line for line to the base**, times included: kid 160.5/149.7, adult 160.5/149.8, child 174.1/155.7, middle 166.9/150.4, expert 160.7 s | logs/castBots-4-5-s1-40-{base-7f1839c39,head-3a6b44868}.txt |
| (d) drawcheck 4-5 alone, both shapes | `✓ 4-5 port ✓ 4-5 land PASS (68 s)`. Its 4 spots are fixed (limits.json), and I can't say one sat at the slit (x 8412). One idle dev server of mine (no page open) was still up during it | logs/drawcheck-4-5-head-3a6b44868.txt |
| (d) playerText, dotGuide and queue tests whole, my touched tests, tsc, generality | 49 files that import w4Play/w4Net/w4Kit/dotLinesData + playerText + dotGuide* + queue* + slitCue* + ciTests + netKnotTeach + netSlitRow: `# pass 578 # fail 0`; tsc `EXIT 0`; generalitycheck `PASS` (26 literals, 26 known). **Not run:** the other ~200 test files that import engine.ts through realPlay. engine.ts gained one host property; the full set is the release's | logs/touched-tests-3a6b44868.txt |
| (e) cherry-pick onto release-0.10.16 | scratch worktree at origin/release-0.10.16 (7f1839c39): `git cherry-pick 78d5e4a57 7ae59b41e 3a6b44868` clean, no conflicts (e97be9f52, 12ec0b9fa, 1690846fe); `git diff 3a6b44868 -- src` 0 lines | (quoted) |

Frame numbers are a software renderer's (headless Chromium), not a phone's.

## Polish check (the lead looks at every still)
- head-*-a-matt (Normal, Easy; both shapes): Pokey at the net's top right; Dot at the tear's near edge, facing him; the glowing mark below
  her at his hold place (wider on Easy); the card clear of all three. On the base none of these are on screen. PASS.
- head-*-b-place: the tear open beside him, n8 unrolled to his right, the mark faded, **no card**. PASS.
- head-storiesoff-*-a-matt: the mark and Dot at the tear, no card. PASS.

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

**The lead's ruling (2:42 PM):** none of these is added here; 4-8 ships with the tear fix only. One wrong-wait help for every World 4 wait
piece in this table is the next engine job.

## Found, not mine
- A far knot that is also timed (DotKnot.timed and reached through a slit): if a gust turns her back, the knot goes back to 'tied', but
  the slit stays 'done' (stepSlit's done is final), and a far knot has no spot. No shipped stage lays one.
- My stills tool's first runs: the level's own teach line ("...by the tear and hold it.") matched my first card regex. The trace now holds
  him on the ledge before the net first, so that card is said and read, as on a real way in, then measures "Not there!" alone.

## Learned
- A line the engine may take back must be keyed the same way both times: a laid line (h.say) is keyed by its words, and DotGuide's passed
  call keys by the row id when the row has an old text. A row with old text null keeps both on the words.
- The page says the same words once a stage (dotSay.ts REPEAT.plain): check the page's queue, not only the engine's calls, before
  promising a repeat.
- Judge the upright still first. The engine view is about 440 px wide upright, so anything 150 px from Pokey can be off screen: a cue
  needs a camera look (W4Play.look) as well as a drawing.

## Hours and cost
1:49 PM to 2:57 PM ET, about 1.1 h of the 2 h budget (the rulings' round from 2:41 PM). get_session reports no cost figure.
