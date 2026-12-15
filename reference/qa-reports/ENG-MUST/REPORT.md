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

## Job 2 (the lead, 5:39 PM): the great bud's lock line from its own box
Before, the line came only when he touched the sealed door (engine.ts atSealedDoor). On 4-3 the great bud sits about 40 px short of
the door, so a player who stopped at the bud to wait never heard why the shrine was shut.

The fix:
- w4Play.ts `inExitSpot(px, feetY)` returns the words of a still-shut exit bud whose box he stands in. The box is patience.ts onSpot,
  the same box its filling reads.
- engine.ts sends those words the FIRST time he enters that box while the exit is still shut (quota met, if the stage has one).
  It is sent once, as the locked exit's line (LOCK_LINE, a must). The flag is `exitSpotSaid`.
- The door's send sets the same flag, so whichever comes first wins. The door's own line is otherwise as it was.
- No stage id: generalitycheck PASS (26 literals, 26 known).

Test, src/game/exitSpotLine.test.ts: the bud toy 4-30, the real engine, Easy and Normal.
- Stopping in the box short of the door: the line comes as he enters, as a lock line, once, while he waits for the bud.
- Walking straight in: it comes on entering the box, not twice while it is up.
- A bud that holds no exit says nothing.

| Item | Counts line | Log |
|---|---|---|
| RED on base | `# pass 1 # fail 4`, "said: []" and "before the door (x 2445)" | e/base-red.txt |
| GREEN on head | `# pass 5 # fail 0` | e/head-green.txt |
| Plant 1: the box send removed | `# pass 1 # fail 4` | e/plant1-no-box-send.txt |
| Plant 2: the once flag ignored | `# fail 1`, "said once (2)" | e/plant2-not-once.txt |
| Real-page still in 4-3's bud box (x 15,600), base and head, both ways | LOOKED AT, all 8 | e/stills/, e/logs/page-box-*.txt |

What the 8 stills show:
- Base: in the box, no line is sent; the molting card stays up and the bud opens unexplained.
- Head: the line is sent as he enters (head sideways `36.8@15600`). It cuts the molting card on the same frame
  (`36800 end story:L cut` / `start engine:A Heartbloom!`), with "+1" for the molting card.
- On head it is read about 2.5 s before the bud opens.

## Final head (both jobs): 4f689fd50c9ace0eec3e04e5671667dfb0e93e82
| Item | Counts line | Log |
|---|---|---|
| tsc + touched (72 files) + ciTests.test.ts | `# tsc 0`, `# tests 533 # pass 533 # fail 0` | e/touched-4f689fd50.txt |
| Lock (16 layouts, base record) | `lock: 102/102 stages unchanged` | e/lock-final.txt |
| generalitycheck | `PASS` (26 literals, 26 known) | (run inline) |

## The lead's guard (5:40 PM): RED on base, STOPPED as told
A stage teach line due while an untapped wayside story card is up, on Tips:
- It comes in on time in all 4 cases: +1,033 ms when due 0.5 s into the card (the card's minimum time), +0 ms when due 3 s in.
- The story card is NEVER said again. Cause: dotGuide.ts:470 ownCutIn counts the card it cut as seen (the rule at :467, ENG-DQ,
  ruled 12-10).
- The test is kept aside in d/guard-test.ts.txt, not in the suite. Logs: d/guard-base.txt, d/guard-cases-head.txt. Waiting for the
  lead's ruling.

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
Started 5:23 PM ET. Checkpoint (c) at 6:00 PM ET. Job 2 done at 6:18 PM ET (budget to 7:23 PM ET). get_session reports no cost figure.

## Next step if more is wanted
Found 1 (the shut line outlives the lock) is the visible rough spot on 4-3's door. The engine fix would take the locked exit's line
down when the exit unlocks, for every level. It waits for the lead's ruling.
