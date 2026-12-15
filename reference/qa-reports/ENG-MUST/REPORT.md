# ENG-MUST: a must line is never held back

Base 5008aae6453e9d44f63b6c3920771a517f111a15, branch t-eng-must. Code head 35cad4e5870f46dd4e384996306342061bc12cb1 (dotGuide.ts
and its test only).

## The cause (checkpoint a, CHECKED)
The 4-3 report was NOT a hold. On the real page, the great bud's line cuts in over the untapped molting card within half a second
of being SENT. The setup was base + t-direct-43 merged in a scratch tree, 4-3 Normal, Tips, real matchMedia, 844x390.
- The engine sends the locked exit's line only at the sealed door. It runs from engine.ts:4015 (atSealedDoor) to engine.ts:4048-4049
  (budShut from w4Play.ts:881 exitShut, then guide(said, 3, LOCK_LINE)). The door stops him at exitTotemX-35 = 15,665.
- DIRECT-43's still "05-great-say" pinned Pokey at the bud (about x 15,625), short of the door, so nothing was sent.
- The line is classed must by dotLines.ts:241-244 (o.lock), not by its words. GuideQueue.push (dotGuide.ts:529) cuts a story card
  at once (must 60 > story 10). The card it cut waits (+1) to come back.
- Logs: a/page-base-molting-up.txt. Queue-only on Tips, Help and Quiet: a/queue-story.txt.

## What was really broken, and the fix (checkpoint b)
A must line waited behind ANOTHER must card. A stage warning (o.warn) is a must, and so is a second lock line.
- Urgent over urgent never cut (dotGuide.ts:529).
- On the phone an untapped must card stays 3x its reading time (holdFor, fadeK 3).
- So the locked exit's line came 11.5 s late. Due early in that card, it ran out its 12 s wait (GUIDE.waitMs.must) and was DROPPED.

Fix, all in dotGuide.ts:
- GuideQueue.mustOver (dotGuide.ts:511-521) is called from push (:529) and from a retry in tick (:701-708).
- A must line not yet said comes in over a must card once that card has had GUIDE.minShowMs.
- The card cut comes back after it, read in full (push's existing `heard`, the rule a cut card already follows).
- A line already said never cuts, so two must lines do not take turns.
- A danger card is not cut: it is about this moment, and stays only its reading time.

## Proof
| Bar item | Counts line | Log |
|---|---|---|
| Test RED on base | `# pass 0 # fail 1`, "reminders/stage warning (a must), due 2000 ms in: ... came 11500 ms after it was due (at most 1500)" | b/base-red.txt |
| Test GREEN on head | `# pass 1 # fail 0` | b/head-green.txt |
| Plant 1: mustOver out of push and tick | `# fail 1`, "came 11500 ms" | b/plant1-no-mustOver.txt |
| Plant 2: tick retry out | `# fail 1`, "due 500 ms in: came Infinity ms" (dropped) | b/plant2-no-tick-retry.txt |
| tsc | `# tsc 0` | c/touched-35cad4e58.txt |
| Touched (30 files: dotGuide.test.ts, dotCalm.test.ts and every direct importer) | `# tests 294 # pass 294 # fail 0` | c/touched-35cad4e58.txt |
| Lock (16 layouts; recorded on base, checked on head) | base `lock: wrote 3264 builds of 102 stages`; head `lock: 102/102 stages unchanged` | c/lock-base.txt, c/lock-head.txt |
| Stills, 4-3 Normal, molting card untapped, base and head, 844x390 and 390x844 | LOOKED AT, all 12, the same on base and head (this case was never broken). At x 15,540 (beside the bud, outside its spot) the molting card is up and untapped, and nothing has been sent. At the door the must line cut the molting card on the frame it was sent. The cut was logged in all four runs, e.g. head sideways `36600 end story:L cut` / `36600 start engine:A Heartbloom!...`. At 1.0 s it is the card with "+1" sideways; upright it lands by 2.0 s (see Found 2). Logs: c/logs/page-*.txt | c/stills/ |

## Found, not mine
1. **The shut line outlives the lock on 4-3 (a rough spot on screen, CHECKED in the stills).**
   - The great bud's spot (exit-130..exit-20) takes in the door's stop (exit-35). Standing where the door stops him fills the bud,
     and it opens 1 to 1.5 s after he arrives: c/stills/*-door10 (half open) and *-door20 (open).
   - Dot's "...sitting right on the shrine door." stays up its untapped 3x while the shrine opens and he cheers.
   - Engine option, for every level: take the locked exit's line down when the exit unlocks (a quota door's "Sealed: ..." too).
   - Level option: the bud's fill time or place (DIRECT-43).
   - The lead's call.
2. **Upright, a card is not on screen at 1.0 s after its line starts; sideways it is.** Both are up by 2.0 s
   (c/stills/*-upright-door10). This is her flight in, the same on base and head.
3. **DIRECT-43's "05-great-say" still was taken at the bud (about x 15,625), short of the door's stop (15,665).** A still meant to
   show the shut line must stand him at 15,665 or past it.
4. **The real page's must over must case was not shot.** 4-3 lays no warning near its door. That case is proven by the test only.

## Learned
- Before fixing a "held line", log the guide queue's events on the real page. Here the line had never been sent, and the queue was
  right. A probe that wraps the engine's onGuide and the queue's events (a/probe-page.mjs) answers that in two minutes.
- A must card held 3x on the phone can also DROP a must line waiting behind it: GUIDE.waitMs.must (12 s) is shorter than 3x a long
  card's reading time.

## Hours and cost
Started 5:23 PM ET, checkpoint (c) 6:00 PM ET: 37 min of the 1 h 30 budget. get_session reports no cost figure.

## Next step if more is wanted
Found 1 (the shut line outlives the lock) is the visible rough spot on 4-3's door. The engine fix would take the locked exit's line
down when the exit unlocks, for every level. It waits for the lead's ruling.
