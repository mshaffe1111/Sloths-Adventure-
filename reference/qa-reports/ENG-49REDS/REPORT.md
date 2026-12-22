# ENG-49REDS: the three red tests 4-9 brought

**State: DONE.** Code head 09946ccd0d121b6ecfcfcfcc3bc7fb840bd87054 on t-eng-49reds (the commit after it adds this folder only). Base
77bac77b24869dca7029f2665b23931a37fd2472 with t-eng-bots2 289d0581613e50bb75a51dd003265c54d299ab54 merged in (d15469057).
**Next step: none here;** REL-50 takes the hash and runs the full set.

## What changed
1. **Petals, data only** (src/game/direct/level49.ts:225, 308, 332). petals.test names only a level's LONGEST bare stretch; 4-9 had three over the
   2080 px limit, not one: 11190 to 13637, 21970 to 24300, 32550 to 34798. 12 petals added (49 to 61), none moved or removed:
   - the walk to the first door: two small arcs, each a rise and a fall, the last petal 160 px before the mouth;
   - the gust ring: a pair before the wind that turns, and one on the calm strip between its two lanes (where to land and wait);
   - the last ring: a pair past the dead end (the way is on round), and one by the real door.
   New test: directLevel49.test.ts:288, the arcs and their taking in the real engine by the pad's shortest hop.
2. **The knot's test** (netKnotTeach.test.ts:100): finds a ground knot that frees a vine by property, on a shipped stage first, else on toy 4-39,
   which already existed (ENG-47DRAW). No player can meet that knot today: 102 stages x 6 layouts x 2 settings lay none. Its words are heard by
   nobody. The lead keeps both (World 6's scout may want them).
3. **The pieces' draws** (engine.ts:10166; pieceHook.test.ts:144, 223). Nothing was drawn twice: render() returns after renderSpire. But the
   tower's path never drew layer 'far', so a far view laid on a tower would have been missing with no warning. Added. The test now runs the real
   render() and holds: every layer of every piece once, in order, on whichever path runs. Plants for each path: a second draw, a layer left out.

## The bar
| Item | Result | Log |
|---|---|---|
| the three files | petals 3/3, netKnotTeach 6/6, pieceHook 9/9 (base: 2/3, 4/6, 7/8) | logs/tests/, logs/base-*.txt |
| the new pieceHook test on the engine without the 'far' line | red, 2 of 9 | logs/pieceHook-without-far.txt |
| test files touching what changed, one process each | 104 of 104 green | logs/tests-104.txt |
| directLevel49 on the final head | 10/10; both planted faults red | logs/tests/directLevel49-final.txt |
| castBots 4-9, seeds 1-12, both settings | 108/108 to the shrine; 0 rescues, 0 hits, 0 lives; none under the time floor | logs/bots-4-9.txt, bots-rows.jsonl |
| lock, 4 layouts, both settings | 101/102 unchanged; 4-9: collectibles only | logs/lock.txt |
| what moved inside 4-9 | 12 petals new, 0 gone, each setting | logs/items-base-head.txt |
| petals taken by a walk and a small hop, both settings | 12/12 (10 of them with no jump) | logs/petals-taken.txt |
| real page, painted art, both shapes: draws a frame | EACH ONCE 10 of 10 views (4-9 in view, half, out; 4-8; 2-7) | logs/count-*.txt |
| 4-9's drawing with the new line | the same canvas calls as the base at 7 of 7 spots | logs/calls-base-head.txt |
| drawcheck 4-9 | PASS, 2 of 2 | logs/drawcheck-4-9.txt |
| tsc, generalitycheck | EXIT 0, PASS | logs/tsc.txt, generality.txt |

**Limits of two proofs.** The calls log runs headless, where the pickups' pictures are not loaded: it judges the engine line (it does see one
planted 'far' call), not the petals; the stills do that. A pixel comparison of two live pages was tried and dropped: base against base differed as
much as base against head (sway and drift clocks), so it showed nothing. Its mode, 'cmp', is still in tools/page.mjs.txt; do not use it.
The 104 test files ran at fb6b6d6fa; the commit after it changed only directLevel49.test.ts, run again on the final head.

## Stills (2x)
stills/sheet-upright.jpg and stills/sheet-sideways.jpg, then each view alone. My eye: the arcs read as a trail and the next petal always shows at
the tower's edge. Nothing looks rough to me. He is stood at each spot for the still, not caught in play.

## Owed
Nothing. Not run: the full set and the gen2 bot files (the release's).

## Found, not mine
- petals.test 3 reports one stretch a level: a level with several is found one red at a time. Listing them all is a one-line change.

## Learned
- The real render() runs in a plain node test on a blank canvas (pieceHook.test.ts blankCanvas, withCanvasClasses); call releaseDecorPics() after, or
  the plants' idle timer keeps the test from ending.

## Hours
9:26 AM to 9:56 AM ET, against a budget of 1 h 15. Cost: get_session gives no figure.
