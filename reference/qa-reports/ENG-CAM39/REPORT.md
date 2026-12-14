# ENG-CAM39: wants kept in view and clear of Dot; Dot's lines about them on time; lessons taught where they belong (jobs 1–9)

Branch t-eng-cam39, base ee47a6465. Final code head **61f9fbdac**. Briefs: reference/handoffs/briefs-1213/eng-cam39.txt, then the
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
FINAL

## 1-1 / 1-2 lesson check
ONEONE

## Not done / exact next steps
NEXT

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

## Hours and cost
HOURS
