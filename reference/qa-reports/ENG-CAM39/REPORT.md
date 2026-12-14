# ENG-CAM39: wants kept in view and clear of Dot; Dot's lines about them on time; lessons taught where they belong (jobs 1–10)

Branch t-eng-cam39, base ee47a6465. Final code head **61f9fbdac**; job 10 on its own branch t-eng-cam39-j10 @ **6d5cf7b7a** (cut from 61f9fbdac; unit-tested, page run below, not yet locked or accepted). Briefs: reference/handoffs/briefs-1213/eng-cam39.txt, then the
lead's messages for jobs 2–9 (12-13, 17:18 → 21:34 ET). Every fix is by rule: no stage id, world or x (generalitycheck PASS).

## What changed, by job (code hash: the rule; test RED on the hash before, GREEN after)
| job | hash | the rule | test (before → after) |
|---|---|---|---|
| 1 | 35045c1b2 | A want not yet calmed, near him across (`cameraFollow.ts WANT_NEAR` 640), is framed with him by height: engine.ts stepWants → camFrame (wantArt.ts wantBox) | wantCamera 4/12 → 12/12 |
| 2 | 4352103bc | Dot's card keeps off every want's box and her point answer (hook, ring): wantKeepOuts → GuideView.wants → dangerRects AND lawRects | dotGuidePlace 14/15 → 15/15 |
| 4 | fdc498cc5 | A want's calm closes every line about it (GuideQueue.closeAbout) and says its calmed line at once; moments `want:<id>:calm`, `want:<id>:lie/collar/go/lift/beside/done` (non-walking: `:calm`, `:done`) | wantLines 0/6 → 6/6 |
| 4b | 6993f9743 | Say.on (a line waits on a moment; checked at lay) and Say.about (only when the level says so; checked); no inference from the beat | wantLines 5/7 → 7/7 |
| 5 | 2d39bee2b | No fight lesson about an animal laid under a want (lessons.ts pickLesson skips kitWant) | dotTeach 7/8 → 8/8 |
| 6 | ce4a92363 | On a calm, a card up about something else steps aside to the front of the queue; the calmed line starts at once | wantLines 6/7 → 7/7 |
| 6b | a352cc8b3 | A stepped-aside line waits as any line does (`again`, not `back`): stale lessons are dropped | wantLines 7/8 → 8/8 |
| 7 | eba45cbb1 | (a) a stepped-aside line keeps his x as its place (pastX): dropped 500 px on; (b) while a calmed line is up, its want is framed ACROSS too (he wins when both cannot fit) | wantLines 8/9 → 9/9; wantCamera 12/14 → 14/14 |
| 8 | a70ceb641 | A lesson about a thing with a place carries that thing's x (lessonPickedAt → onLesson → pastX) | dotTeach 8/9 → 9/9 |
| 8b(i) | a9f320002 | A calmed want stays a keep-out while its calmed line is up (calmedLineUp); Dot herself (hoverSpot, choosePerch) keeps off want boxes | dotGuidePlace 15/16 → 16/16; wantLines 9/10 → 10/10 |
| 8 (a) | 928fc7eff | 'Taught' means SHOWN: lines the queue drops unseen are handed over (takeDropped); a lesson among them goes back to the engine (lessonUntaught) | dotTeach 9/11 → 11/11 |
| fix | aa185a720 | A calmed bat's box is where it is drawn: turned the right way up, under its grip (hangBatBox upright) | wantLines 9/10 → 10/10 |
| 9 | f6ea5573f | (a) a card that comes to cover a want is placed again (cardOnWant); (b) the rope lesson is stale while he hangs, not picked then, not taught at a rope he has used (ropesToTeach) | dotGuidePlace 16/17 → 17/17; dotTeach 11/12 → 12/12 |
| 9b | 61f9fbdac | A lesson card up whose move he is now doing ends at once; under its minimum time it is handed back unseen | dotTeach 12/13 → 13/13 |
| 10 | 6d5cf7b7a (branch t-eng-cam39-j10) | A want's line is about its want: once every want it is about has been out of the camera's view for 1 s (WANT_AWAY_MS), the line ends (under its minimum time: dropped unseen), a waiting one is dropped; a card whose subject is out of view is ended, never re-placed (engine wantInView, TickEnv.away) | wantLines 10/11 → 11/11; wantCamera 14/16 → 16/16 (both shapes) |

Measured, no code: 3 (the collar card's cub was off screen, not covered: the level re-laid it), 7c (the flag lesson waited behind a
story line: became job 8), 8b(ii) (ONE GuideQueue in the game; the second queue in traces is the test bot's own DotShadow,
tools/inspect/firsttimer.ts:1266; "Can we hurry?" is sent and started once; the "restarts" are the +N badge).

## Proof on the real page (3-9 on scratch merges with t-direct-39, never pushed; adult bot, story on; pageErrors 0 every run)
- Job 1 (NUMBERS.md, sheet-*.jpg): sideways the subject's top moved under the HUD band (toy bat 60→118, toy cub 22→118, 3-9 bat 51→118,
  3-9 cub 13→118 css; band 112); upright unchanged.
- Jobs 2, 4–7 (cards2/, job4/–job7/): every card clear of him, the want and the answer; calmed lines within 0.2–0.4 s of the calm, the
  animal on screen; no tip said past its spot.
- Job 8 / 8 (a) (job8/): 3-9 both shapes vs base eba45cbb1: nothing lost; the flag lesson now taught at flag 6300 (base never said it);
  the rope lesson at the next real rope (the chimney root).
- Job 9 (job9/): see the final page run below.

## Final checks on 61f9fbdac
Run on 61f9fbdac in scratch trees, 12-13 21:35–22:1x ET (logs/):
- drawcheck 3-9 alone on scratch 9744b54d7 (t-direct-39 a40ae600c + 61f9fbdac): **PASS** both ways (land 126 sites, port 133), EXIT 0
  (logs/drawcheck-3-9-61f9fbdac.txt).
- Touched set (193 files): **1616 tests, 1614 pass, 2 todo (pre-existing), 0 fail**, EXIT 0 (logs/touched-61f9fbdac.txt). tsc EXIT 0;
  generalitycheck PASS (logs/tscgen-61f9fbdac.txt). Lock, 16 layouts vs the db2b3351a record: **102/102 stages unchanged**, EXIT 0
  (logs/lock-61f9fbdac.txt). Finished 22:12 ET. accept.ts NOT run on 61f9fbdac (the lead's call: Monday's accept on
  t-eng-cam39-j10 @ 6d5cf7b7a, which holds 61f9fbdac, covers it).
- Real page, 3-9, both shapes (logs/page-3-9-61f9fbdac-*.txt): cleared, pageErrors 0. **Root rope card** "Flick up by the post to grab on."
  (upright g151.1 x18672, sideways g150.7 x18689): NOT shown while he hangs. At its only sample its box is 0 wide (coming in), at the
  next it is gone, and the still 0.8 s later shows him hanging with no card (job10/61f-*-root-hanging-no-card.jpg). PASS both shapes.
  The calmed bat's card stays up 16.4–28.8 s upright and 16.7–29.5 s sideways, and moves six times sideways after the bat leaves the
  view at 20.1 s. That is the lead's job 10 FAIL 1/2, fixed below.
- Disclosure: the touched/lock run and the drawcheck/page runs went side by side (two long runs at once, against the brief).
  drawcheck counts canvas calls, not time; the page runs read lines and boxes, not frame times.

### Job 10 (t-eng-cam39-j10 @ 6d5cf7b7a): real page, 3-9 both shapes, vs the 61f9fbdac run
Scratch 0bafd387b = 9744b54d7 + 6d5cf7b7a, never pushed; logs/job10-page-3-9.txt.
| shape | bat leaves view | bat card 61f9fbdac | bat card j10 | card moves after the bat leaves |
|---|---|---|---|---|
| upright | g 19.6 | 16.4 → 28.8 | 16.6 → seen 20.1, gone 20.6 | 61f: none; j10: none |
| sideways | g 19.8 | 16.7 → 29.5 | 16.7 → seen 20.3, gone 20.8 | 61f: 6 (22.1 → 29.5); j10: **none** |
Nothing else lost: the same 18 (upright) / 19 (sideways) lines in both. The flag lesson, "Can we hurry?", the cub's calm and collar
lines, and the trunk and root cards keep their spans within sampling (±0.5 s). Both cleared, pageErrors 0. Unit tests: wantLines 11/11,
wantCamera 16/16, dotGuide 24, dotGuidePlace 17, dotTeach 13, helpLadder* 36, climbDownLesson 2, lessonResume 2; tsc EXIT 0.
NOT yet run on 6d5cf7b7a: the touched set, generality, the lock, drawcheck, accept.

## 1-1 / 1-2 lesson check
- 1-1: cannot measure lessons with the adult bot. It falls back 3 times at x 283, and its rescue puts it ~26,000 px on (see "Found, not mine").
- 1-2 upright, adult bot, real page (logs/page-1-2-*.txt). Base: scratch t-direct-39 27f4722f9 + eba45cbb1 (job 7, before jobs 8–9b).
  Fix: a40ae600c + 61f9fbdac. Both end "stranded" at x ~19,450, g ~127 (the bot, the same place both times), pageErrors 0.
  Base says 6 lines; 61f9fbdac says the same 6 at the same places, **plus** "Flick up onto the mushroom to bounce." (g42.7 x8556) and
  "A flag! Fall, and you start again here." (g74.8 x12475), which the base never taught. Nothing lost.

## Not done / exact next steps
1. t-eng-cam39-j10 (6d5cf7b7a), Monday: the touched set + tsc + generality, the lock (`lockall.ts --layouts 16 --check lock-db2b.json`),
   `DRAWCHECK_SCENARIOS=3-9 node tools/perf/drawcheck.mjs` on a40ae600c + 6d5cf7b7a, then
   `npx tsx accept.ts t-eng-cam39-j10 6d5cf7b7a --kind engine --base ee47a6465` (needs logs/touched-6d5cf7b7a.txt + logs/lock-6d5cf7b7a.txt).
2. What moved the card sideways is named from the code, not pinned on the page. With the old rule, the job 7b across-frame ends once
   he passes WANT_NEAR, the view returns to him, and he comes under the card, so `cardOnHim` re-places it. A page trace of
   cardOnHim/cardOnWant on 61f9fbdac would pin it; job 10 removes the move either way (an out-of-view subject's card ends).
3. 1-1 lessons need a bot that does not skip the stage (or a seeded start past x 283).

## Found, not mine
- tools/inspect/firsttimer.ts:8310 reads `process.env.FT_BROKEN` with no `typeof process` guard: on the real page the bot throws
  (ReferenceError) the first time it falls back from a jump 3 times. Patched only in this lane's scratch trees (never pushed):
  `${typeof process !== 'undefined' && process.env.FT_BROKEN ? ...`. The bot's owner should take it.
- The bot's DotShadow keys laid lines by id while the game keys them by words: its 'said' log is not the screen's.
- 1-1 on a fresh save opens the prologue: page bots must mark the world's story seen (`sloth_story_w1`) as a returning player.
- 1-1's opening: the adult bot falls back 3 times at x 283 and its 'rescue' puts it ~26,000 px on: 1-1 cannot measure lessons.
- accept.ts lives on t-eng-accept (b70dfd33d), not in this base; run from a copy.

## Learned
- A keep-out box must be what is DRAWN in every state (the calmed bat is drawn upside down from the hanging one); test the box
  against the art's own numbers, not against the fix.
- 'Seen' must mean SHOWN: marking a lesson seen when it is sent lost it for good once the queue dropped it.
- A line about a thing lives only while that thing is on screen: a card that re-places itself to stay clear can still be talking about
  nothing. End it; do not move it (job 10).
- A bot's per-line row count is not a line's length: it counts badge changes. Compare spans (first and last sample), never rows.

## Hours and cost
Started 16:28 ET (12-13), stopped 22:13 ET: about 5 h 45 min. Cost: $61.57 by the session's usage figure (last updated by
21:44 ET, so the true total is a little higher).
