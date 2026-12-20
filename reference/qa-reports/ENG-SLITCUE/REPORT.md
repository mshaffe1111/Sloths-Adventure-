# ENG-SLITCUE: a player can't find the tear in 4-5 (REPORT)

**STATE (2:16 PM ET):** jobs 1 and 2 are done and checkpointed to the lead, at code head 7ae59b41e on t-eng-slitcue (base: release-0.10.16
at 7f1839c39). The toys are RED on the base and GREEN on the head, and the stills and page trace are pushed.
**NEXT STEP:** the bar's long runs (d): the lock vs the base, castBots 4-5 seeds 1-40 both settings, drawcheck 4-5 alone. Then the
cherry-pick check (e), then job 3's table.

## What changed (engine files only; no stage id, no level data)
- `src/game/w4Net.ts`: `SLIT_CUE` (stuck 2 s, again 12 s, far 200 px, edge 40, glide 0.3 s, frame 1 s); `slitMark` (lit while shut or
  through, fades over the knot mark's KNOT_MARK_FADE once done); `slitWaitAt` (the tear's near edge, at its middle's height);
  `byFarKnot` (his hands within 200 px of a far knot that only a slit frees); `stepSlitCue` (2 s still in the wrong place, then again at most
  every 12 s); `dotAtSlit(.., waiting)` (Dot waits at the near edge facing him, and glides to the middle over 0.3 s as he holds it);
  `SLIT_WHERE` (read from its dotLinesData.ts row).
- `src/game/w4Play.ts`: per slit, `slitNear` (he is on the net its tear is in, or by its far knot, while it is shut and that knot is still
  tied) and `slitCue`. Each frame the cue steps; at `say` it calls `h.say(SLIT_WHERE, 3.4)`. `dotOut()` and her scouting's `busy` count her
  waiting at the tear. `drawSlit` draws the knot spot's own mark at the hold place (the mark is now one function, `drawSpotMark`, that
  `drawKnot` uses too, drawn as before). `drawSlitDot` draws her waiting. `look()` eases the view over between him and the hold place once he
  has hung still in the wrong place for 1 s (upright, the tear, Dot and the mark were off screen at Matt's spot: still a-matt, base).
- `src/game/dotLinesData.ts`: one row, `w4.slit.where`, kind 'help', "Not there! Hang still here, by the tear."
- Tests: `src/game/slitCue.test.ts` (the real engine on the slit toy 4-52, both settings, with the page's queue) and
  `src/game/slitCueDraw.test.ts` (the mark, Dot's place, the cue's clock, a knot's spot unchanged).

**The line's route (told to the lead at 1:52 PM):** it goes out through `h.say` (Dot's line, laid, said every time), not `h.tip`.
`h.tip` is once a stage per device (tipMemory), and a 'help' row sent bare becomes 'struggle' from the engine, which Tips (Normal's default)
drops. As a laid line it shows on Tips and Help, skips the Tips gap and busy cap, and never cuts in over a must or a warning (dotGuide.ts
ownCutIn).

## Proof so far
| Bar | Result | Log / file |
|---|---|---|
| (a) toys RED on base, GREEN on head | base 7f1839c39: slitCue.test.ts 4 of 9 fail (the 2 "where Matt stood" and the 2 "Dot out" tests; the 4 guards and the queue check pass), slitCueDraw.test.ts fails to load (`SyntaxError: ... does not provide an export named 'SLIT_CUE'`). Head 7ae59b41e: 14 of 14 pass | run in the clean worktrees |
| (a) engine timing (toy, both settings) | said at 2.1 s and 14.1 s after he hung still; on the page queue's card at 2.1 s | slitCue.test.ts console line |
| (b) stills, 4-5 step 6, 412x915 and 915x412, base beside head, Normal and Easy | 16 stills: `stills/4-5-<base\|head>-<setting>-<shape>-<a-matt\|b-place>.jpg` | `stills/` |
| (c) first-timer trace on the page, fresh save | head Normal: on the card 2.2 s upright, 2.17 s sideways; Easy 2.23 / 2.2 s. n8 free 4.03-4.1 s (Normal) and 2.7 s (Easy) after the hold place. Base: never said (null), dotOut false | `stills/trace-*.json` |
| touched tests (49 files that import w4Play/w4Net/w4Kit/dotLinesData + playerText + dotGuide* + queue* + slitCue*) at 78d5e4a57 | 572 of 572 pass | rerun at the head is owed (the look change came after) |

## Rough spots, named
1. **The "Not there!" card can outstay its moment.** In still b-place he is in the right place, the tear is open and n8 has dropped, and the
   card is still up (on the phone a card stays until it is tapped or has been up 3x its reading time). The engine can take a passed line
   down (`onGuide(text, 0, true)`, engine.ts:3747), but W4Host has no hook for it, and engine.ts is outside this brief's files. The fix is
   about 3 lines (W4Host `unsay?(text)`, engine.ts wiring it to the passed-line call, w4Play calling it the frame he enters the place).
   It needs the lead's word because it touches engine.ts.
2. **The page says the line once a stage**, whatever the engine sends: dotSay.ts:21 `REPEAT.plain = 1` (Matt 2026-10-29, "the same words
   once a stage"). The engine repeats it every 12 s while he stays stuck (toy: 2.1 s and 14.1 s), but the card shows it once. What stays
   on screen for a player who missed it: Dot at the tear and the glowing mark, for as long as he is on that net.

## Job 3: the same fault elsewhere (report only; nothing changed)
Found by building every shipped World 4 stage (layout 1, Normal) in the real engine and listing its wait-in-one-place pieces
(`j3-scan.txt`, the output of `j3scan.ts` run from a worktree root). 4-1, 4-2, 4-4, 4-6, 4-7, 4-10 and 4-D lay none of them. "Shown" = drawn on screen
where he must be; "told" = the ENGINE says something to a player who waits in the WRONG place (a level's own laid line before the piece is
not counted: it is said once, at a place, whatever he does).

| Piece | Stage: x (his place) | Place shown on screen? | Wrong-place waiter told? | Note for the lead |
|---|---|---|---|---|
| far knot through a slit (HOLD IT OPEN) | 4-5: slit 8412 (place 8328-8368, feet 2682), knot 8640 | YES now (the mark, Dot at the tear) | YES now ("Not there!...", 2 s) | this job |
| knot on a net (mesh spot) | 4-5: 2640-2720 (first), 14340-14420, 15364-15444, 16388-16468 | yes: the knot mark on the mesh at his feet (drawKnot) | **no**: KNOT_TEACH_NET is said only once he is under it | the same fault as the slit's: hanging still a cell away says nothing. The same cue fits (stuck 2 s on the knot's net, not on its spot) |
| timed knot on a net | 4-5: 10520-10600, 11720-11800 | yes: the same mark | **no** (as above); turned back by a rock or gust, the rocks teach is the level's laid line | as above |
| the tangle (caught Dot, snag) | 4-5: knot 12960, his place within 72 px of her (caughtAt) | partly: Dot tangled is drawn; his place beside her has no mark | **no**: the two caught lines come only once he is beside her | a player hanging still 100 px off her hears nothing |
| knot on the ground (vine) | 4-9: 7340-7428, 11777-11865, 30428-30516, 40730-40818, 45721-45809 | yes: the knot mark on the ground | **no**: KNOT_TEACH only once he is on the spot | 4-9 lays its own "Stand still under the knot" hint once |
| she scouts | 4-5: net 6, 6400-7200 (5 holds) | yes: Dot sits on the next hold | n/a: nothing to wait for (he climbs to her) | none |
| frond (patience) | 4-3: 980-1100, 3780-3900, 4700-4820, 13140-13260, 17980-18100 | partly: the frond itself stands at the spot's edge; no mark on the spot | **no** | waiting beside the frond, off its spot, nothing happens and nothing is said |
| bud (patience) | 4-3: 6950-7100, 10860-10980, 12410-12530, 15470-15620, 20570-20680 (great); 4-8: 6500-6630, 9840-9970 | yes: the painted pad he stands on | **no** | the pad is the place, so the risk is low |
| mist band (patience) | 4-3: 8580-8700, 16580-16700; 4-9: 24932-25132 | yes: the settle glow on the ledge (drawSettleGlow) | **no** | low: the glow is on the ledge itself |

The lead rules on each row. My read: the net knots, timed knots and the tangle are the slit's fault exactly (a still on the right net, a
few cells off, says nothing), and the same two-part cue (`stepSlitCue` and its line) would cover them with one row of words each.

## Found, not mine
- A far knot that is also timed (DotKnot.timed + via a slit): if a gust turns her back, the knot goes back to 'tied', but the slit stays
  'done' (stepSlit's done is final), and a far knot has no spot. No shipped stage lays one; noted for the lead.

## Learned
(to come)
