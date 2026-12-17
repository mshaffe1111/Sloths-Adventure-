# ENG-QUEUE3: the gust line and the goal line (Dot's queue), on release-0.10.14 c609c46d2

Engine lane (ENG-CHIME's session). Job from the lead, 4:57 PM ET 12-17; hard stop 6:15 PM. Base **c609c46d2**, as the lead named it.
origin/release-0.10.14 has since moved on to 6ce526f55, which adds 4-3's final squash and a storyNoTwice fix.
Branch **t-eng-queue3**, head **6b0579301** (the fix).

## FINAL: the lead's ruling (a), 5:46 PM. The head carries (1) only

- **(1) the wind line SHIPS. (2) the shrine rule is HELD.** Learning the goal line at the first clear, when no new player ever sees it on
  1-1, would mean it is never shown at all.
- Final head **217e7ea6a**: dotGuide.ts THING_AHEAD_MS, engine.ts's zone line with `pastX`, and queueThree.test.ts with tests 1 and 1b
  only.
- (2)'s code and tests are kept as notes, not in src:
  - notes/shrine-learned-held.patch: lessons.ts and the engine diff of 6b0579301, which carries (1)'s pastX line too;
  - notes/queueThree-with-shrine-tests.test.ts.txt.
- Re-run on 217e7ea6a:
  - queueThree: test 1 RED on c609c46d2 (logs/queueThree-base-red-c609c46d2-1only.txt), green on the head, 2/2
    (logs/queueThree-head1-only.txt).
  - Plants for (1), each red: logs/plant-hold-off-217e7ea6a.txt, logs/plant-zone-nopastx-217e7ea6a.txt.
  - Queue tests (18 files): **231 / 230 / 1**. The fail is storyNoTwice #3, red on c609c46d2 too (logs/queue-tests-217e7ea6a.txt).
  - tsc 0; generality PASS.
  - Touched and lock: logs/touched-217e7ea6a.txt and logs/lock-head-217e7ea6a.txt (results below, in the lead's message).
- The page plays and the 4-6 trial below were run on 6b0579301, which had (1) and (2). Their wind-line findings stand for (1). Their
  goal-line findings belong to the held (2).
- Goes to **ENG-QUEUE4** (a fresh session):
  - the shrine line picked when the shrine first comes on screen and not held in the harmless breather, with a real 1-1 play;
  - why the bots cannot play 1-1's opening;
  - why 4-2's laid row "Hear the chimes? A gust is coming. Ride it!" (x5500) is never on the card.

## The fix (6b0579301)

1. **The wind's first line is no longer dropped by time with the wind still ahead.**
   - engine.ts: a zone's first line names where its thing is: `this.guide(zl.text, 3.6, { pastX: z.x1 })`, the zone's far end.
   - dotGuide.ts `tick`: a first-time line about a thing (`mech`) with a known place (`pastX`) waits past its own wait while that thing
     is still ahead, THING_AHEAD_MS (60 s) more at most. It goes once the thing is behind him: ENG-DQ's `behind`, unchanged.
   - Nothing else changes: one card per moment holds, and the line still waits its turn behind the card up.
2. **"Reach the shrine" is learned by doing (the lead's ruling, 4:57 PM).**
   - lessons.ts: `DONE_LESSONS` gains 'shrine'. `lessonDone('shrine')` is true once the exit shrine is touched (Collectible.touched, set
     when he enters the open door).
   - engine.ts: the learned-by-doing marking (`lessonsLearned`) runs at the door itself as well as on the lesson tick, because the stage
     can end before the next tick. A goal card still waiting is stale there (DotGuide's `stale` = lessonStale), so it is dropped and
     never shown after the shrine.
   - Found on the way, and fixed: the engine adds a lesson to the run's seen set when it SENDS it, and learned-by-doing skipped anything
     in that set. So a lesson that was sent but never shown was never kept on the save. (This is exactly 4-6's goal card: sent, still
     waiting at the shrine.) Learned-by-doing now keeps its own `learned` set.

## Bar

**Red/green and plants.** src/game/queueThree.test.ts runs the real engine (RealPlay, its own lessonTick) on toy rows, through the
page's path (engineGuideLine, lessonDotLine, DotSay, GuideQueue as on the phone), with cards untapped, on Tips, from a fresh save.

| Test | c609c46d2 (base) | 6b0579301 (fix) |
|---|---|---|
| 1. The wind's first line, waiting behind the level's 11.5 s card, is said while the wind is still ahead | **RED** (dropped) | green: said once at x4240, the lane ends at x5000 |
| 1b. Once the wind is behind him it is old news (never said a screen later) | green | green |
| 2. The goal card is never shown after the shrine, and the shrine is learned for the save | **RED** (not learned/kept) | green |
| 2b. With nothing in its way, the goal card is shown before the shrine | green | green |

On the base, test 2's "never shown after the shrine" half already passes, because the card times out there. Its "learned and kept on
the save" half is the red one.

Plants, each RED (logs/plant-*.txt):
- `hold-off`: the dotGuide hold removed. Test 1 red.
- `zone-nopastx`: the zone line without its place. Test 1 red.
- `shrine-notdone`: lessonDone has no 'shrine' case. Test 2 red.

Logs: logs/queueThree-base-red-c609c46d2.txt, logs/plant-*.txt.

**Queue tests.** 19 files (chimeOnce, dotGuide*, dotLines*, dotOnTime*, dotTips, helpLineWait, helpRung*, lessons, queueBeats,
queueThree, storyNoTwice, storySeen, w5Order): **241 tests / 240 pass / 1 fail** (logs/queue-tests-head.txt).
- The one fail is storyNoTwice #3, "the panels are the act card lines, in its order, with the pictures it gave them".
- It **fails on c609c46d2 too**, so it predates this fix. 6ce526f55 ("storyNoTwice holds bloom.hurry") is the likely cure on the
  release line.

**tsc** 0. **generalitycheck** PASS (no stage ids).

**Lock.** lockall --layouts 16: recorded on c609c46d2 (logs/lock-base-c609c46d2.txt), checked on 6b0579301: **lock: 102/102 stages
unchanged**, EXIT 0 (logs/lock-head-6b0579301.txt).

**Touched.** logs/touched-6b0579301.txt.
- First line: `# touched 6b0579301... base c609c46d2...`, then 76 `# file` lines, then the raw TAP.
- Result: **549 tests / 548 pass / 1 fail**.
- The one fail is mistLook.test.ts #7, "2 shown, 390x844: standing until the mist settles...". It **fails on c609c46d2 too** (run in a
  clean base worktree: 8 pass / 1 fail), so it predates this fix.
- The log therefore does not end `# fail 0`. That is the base's debt, not this change's.

## Real-page lessons-ON checks (c609c46d2 vs the fix)

- The bot is DIRECT-46's spy bot (tools/pagebot-queue.mjs): cards not tapped, a fresh save, vite dev, one server at a time with
  `--force`. It now also skips World 1's prologue, which a fresh save's 1-1 plays first.
- Each play is adult, Normal, sideways.
- Each log ends with every LAID line of the level (tools/laidlines.ts, REL-44's): shown or not, and where.
- Logs: page/<stage>-<bot>-normal-sideways-lon-<base|fix>.txt.

| Stage | Laid lines shown: base c609c46d2 | Laid lines shown: fix 6b0579301 | Worse? |
|---|---|---|---|
| 4-2 | leaf (as "Flick up, keep your thumb on the glass.") x1601; "I've got you." +235; spray +464; **"Hear the chimes? A gust is coming. Ride it!" (x5500) NOT shown** | leaf x1545; "I've got you." +290; spray +408; **"Hear the chimes?..." NOT shown** | no: the same lines and order. The chime row is missing on the base too |
| 4-3 | fern +86; mist +423 | fern +39; mist +515 | no: the same lines and order. The fix's whole run sits 0.5 s later from the flag lesson on (54.1 vs 53.6 s), which is play-to-play timing |
| 4-4 | ropes +116; chimes +34; horn +116; "Somebody's..." +235 | ropes +24; chimes +26; horn +108; "Somebody's..." +205 | no |
| 1-1 | not judgeable (see below) | not judgeable | — |

What else the 4-x plays show:
- **The wind's first line already shows on 4-2 on the base** (x4826, base; x4946, fix). Nothing changes there.
- **4-2's laid row "Hear the chimes? A gust is coming. Ride it!" (x5500) is never on the card, on the base or the fix.**
  - It is a plain info stage hint, with no FIRST_OF entry and not teach.
  - The kit's "Chimes! Wind's coming." shows at x6685 (base) / x6781 (fix) instead.
  - This gap already exists on the base. I did not chase it. It belongs to REL-45 or 4-2's owner.
- **4-3's goal card** waits at the shrine behind the level's Heartbloom card on both (base: waiting twice at the end). By the ruling it
  is now learned at the shrine and dropped there.

### 1-1: the lead's condition is NOT MET, and it is not met on the base either

- Neither page bot plays 1-1's opening. The adult bot was rescued at 17 s from x84 to x26025; the middle bot at 30 s (fix) and 86.6 s
  (base), "the way on is ~250-300 px up". So most of 1-1 is skipped, and the laid coach lines are never met.
- **On every 1-1 play, base and fix, "Reach the shrine" is never sent at all.**
  - The adult fix run shows why. The flag lesson is sent at x28440 and again at x30460. Each time it waits and is dropped.
  - The second send starts the lessons' 6 s breather (engine.ts lessonTick: `lessonQuietUntil`, a harmless lesson after a harmless
    one).
  - He reaches the shrine (x31973) inside it, so the shrine's lesson is never picked. It is picked only within 340 px (lessons.ts
    NEAR.thing).
  - The clash at 1-1's end is the flag lesson's breather, not a story card.
- Under the new rule, a new player who reaches 1-1's shrine without the card has the shrine learned at that clear. **They never see the
  goal line.** That is exactly what the lead's condition forbids.
- The cure is a rule, with no stage ids. For example: the shrine's lesson is picked when the shrine first comes on screen, and is not
  held by the harmless breather (the way the swing's is not). It needs its own red/green test and a real 1-1 play that the bots cannot
  give today (a headless 1-1 run on the first-timer bot, or a tester).
- **I did not build it inside the hard stop.** Left for the lead's decision: hold part (2) of the fix until that rule lands, or ship
  (2) as is.

## 4-6 trial trace (t-eng-queue2 + this fix, local only)

- Tree: t-eng-queue2 6ba88b0a5/be1064eaa, with 6b0579301 cherry-picked (48695d1ac), plus 1ab2bc314 (queueThree plays on the back toy's
  id; the note toy is not on that base). These are **local commits in a worktree, not pushed**: the lead said to push t-eng-queue3 only.
- The play: the same lessons-ON spy trace as DIRECT-46 and ENG-QUEUE2 (adult Normal sideways, fresh save). Shrine at 2:28, 0 rescues,
  0 hits. Log: page/4-6-adult-normal-sideways-lon-trial-1ab2bc314.txt.

| Line | Where | Bar |
|---|---|---|
| Kit chime "Chimes! Wind's coming." | pushed and **shown at x11518** (84.6 s), once. The 89.2 s line is the same card after its "+1" badge cleared | met |
| Wind "Gusts blow on a beat. Watch the leaves." | pushed x11400; waits behind Pokey's aside (its reading time) and the chime card; **shown at x12168** (89.7 s), once | met (was dropped on ENG-QUEUE2's trial) |
| "Reach the shrine to finish the stage." | pushed x19853 behind the level's "She's gone..." card; **never shown**, before or after the shrine; learned at the door | met (the ruling) |
| way.4-6 / flag / no long hold | way.4-6 shown at x10289; flag shown at x5295 (after the petals card at x651); no card held past its reading time with a line waiting | as on ENG-QUEUE2's trial |

The laid-line check prints x0 for 4-6 (laidlines.ts reads 4-6's rows without places), so it is not used for 4-6. The table above is
read from the trace itself.

## Lessons applied

- Take every time from `date`.
- One vite server at a time, with `--force`.
- A bot that cannot play a stage proves nothing about it: say so, don't count it.
- Compare with the base before calling anything a regression (4-2's chime row was already missing).
- Never loosen a test to get green: storyNoTwice #3 was left red and traced to the base.
