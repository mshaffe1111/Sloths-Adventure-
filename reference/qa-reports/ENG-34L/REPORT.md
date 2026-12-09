# ENG-34L: Dot in the light (3-4's piece F: she waits in the light Pokey makes, her wings count in, she flies the lit cave at the exit)

**NEXT STEP:** the lead reviews the head of t-eng-34l (this report's commit) and, if accepted, merges it onto t-eng-34 with A to E.
Nothing in the brief is open. One item is for the lead below ("Found, not mine"): today's upright bubble sits in the top band, far from Dot.

Branch t-eng-34l from 857e84cf6 (t-eng-34, ENG-34Y's merge box). Every commit is [skip ci]. The CODE head is 4ea7ce9d; the commits after it
change only probes, logs and this report (no `src` change: `git diff 4ea7ce9d..HEAD -- src` is empty). Logs are in `logs/`, stills in `pics/`, probes in `probes/`.
CHECKED means I ran it here, in clean worktrees (base 857e84cf6; head worktrees at the hash each row names).
Lead's rulings (11:24 AM):
- (1) a soft-played thread is dark, so it is not her place;
- (2) no cap on how far back she waits; every line must come in view at the light's edge, on the 570 and 610 px gaps too;
- (3) the true total cost.

## What changed (file:line on the head)
- `src/game/dotLight.ts` (new, pure; no canvas, DOM or stage id):
  - `placeOf` (:87): her place is the nearest lit thing at or behind him. A ledge's ring counts from where he stands on it. A thread counts once it is `clear` (58 px) behind his middle, so she is never on him and is one thread behind mid-phrase.
  - `wingFlash` (:105): the beat BY INDEX, k = floor(t/B) and its time k x B. Brightness 1 on ONE, 0.55 off-beat, over 0.24 s.
  - `flightAt` (:129): the exit flight, the replay's notes mapped into its span. She leaves over the first 20% and is home over the last 20%, with home = 1 exactly at the replay's end.
- `src/game/pieces/threadPiece.ts`:
  - `dotLight()` (:282) builds the read: rings of ledges he has stood on, and hum threads drawn lit (woke or gold). A ring is lifted over his head when the ledge's end keeps her within 58 px of him.
  - The count-in is on while he listens after the score is wholly shown (`shownAt`, :426) or while a phrase counts in (`host.bar.phrase`). It is never on during the replay.
  - The flight's points are taken at `exit()` (:231), where each replayed note lights (as `lightReplay` shows it).
  - PhraseRun gains `stood` and `shownAt` (set in stepHum :419 and :426; reset on leaving, a new run, a respawn). No thread, note or band timing changed.
- Generic hooks, no stage id:
  - `stagePiece.types.ts` (`StagePiece.dotLight`);
  - `pieces/index.ts:72` (`piecesLight`);
  - `engine.ts:7531` (guideView fills `GuideView.light`, `dotGuideView.ts`; `on` is false on every stage without a hum phrase).
- `src/components/dot/DotGuide.tsx`, only when `v.light.on`:
  - `lightSpot` (:665): her spot on screen.
  - REST (:1087-1150): between lines, and through Pokey's own thought, she keeps to her place with a smooth follow instead of leaving. She faces him at rest. A place just past the screen's side (up to 70 px) keeps her whole at the side.
  - LINES (planFor :788): said from her place, clamped into view (the light's edge nearest him).
  - The FLIGHT is set from `flightAt`, blended home to his shoulder (hoverSpot).
  - WINGS: `.dg-wing` (dotGuide.css), a code-drawn glow, opacity and scale written only when they change. Scale 1.35 on ONE.
  - The help setting is not read, so Quiet and Skip tips do not stop the count-in.
- THE DOOR'S CALL: `Collectible.touched` is set at the door touch (`engine.ts:3784`). `sanctuaryDoor.ts:70` `doorCallShown()` hides "Touch the door!" once he has touched the door, on every stage; `vectorArt.ts` passes it.
- Tests: `src/game/dotLight.test.ts` (5, the real engine on the hum toy, both settings). Probes:
  - `probes/dotlightshoot.mjs`: stills, plus the lines trace and the gap lines;
  - `probes/sayab.mjs`: a line said on base and on head.

## Proof
| bar item | counts line (CHECKED) | log |
|---|---|---|
| 1 RED on base 857e84cf6 (only the test and the pure module added), 11:07 AM | `# tests 5 # pass 0 # fail 5` EXIT 1. Four fail with "GuideView.light: the engine gives Dot no read of the light", one with "no doorCallShown" | logs/red-base.txt |
| 1 the new tests on head | `# tests 5 # pass 5 # fail 0` EXIT 0 | logs/new-tests.txt |
| 1 her place | Normal: `ring:creep > thread:4 > ... > thread:9`; Easy the same up to thread:8, and thread:9 once he walks on. Every frame she is on a lit thing at or behind him and never within 58 px of his middle. After a put-back she is in the ring (Normal and Easy); she is at the climb's ring once he stands on it | logs/new-tests.txt PLACE/PUT-BACK |
| 1 count-in | `COUNT-IN normal: B 0.9500 s; 48 beats k 6..53 each flashed on its k x B, 16 ONEs bigger`; Easy the same at B 1.1000. The count-in flashed 19 and 20 frames, and stops once the phrase plays | logs/new-tests.txt |
| 1 flight | Normal: out to x 1979 (the first thread), home 1 at the replay's end. Easy: x 2030, home 1. No played thread: no flight | logs/new-tests.txt FLIGHT |
| 1 door | the call is gone after the touch on the hum toy and on the bar toy (no hum), both settings | logs/new-tests.txt |
| 2 tsc, generalitycheck (head) | `EXIT 0`; `generality check: 91 engine files (309 exempt under the engine folders), 26 literals, 26 known` `PASS` | logs/tsc.txt, logs/gen.txt |
| 2 the sweep, batch 1: 206 whole files, head 69d8634d, 11:21 AM-11:50 AM. Every test file that imports a changed module directly (engine, threadPiece, pieces/index, dotGuideView, sanctuaryDoor, vectorArt, dotLight, DotGuide, realPlay), plus the hum/thread/phrase/humReplay/humJoin/humMusic/humSound/phraseCheck/plainBots/tempo/lessons/dotLines/dotGuide* files | `# tests 1607 # pass 1605 # fail 0 # todo 2` EXIT 0 | logs/tests-summary.txt, tests.txt.gz, testlist.txt |
| 2 KEEP THE BEAT (hum.test, in batch 1) | `KEEP THE BEAT: 160/160 runs reach the shrine unrescued with both phrases CLEAN (creep 6/6, climb 4/4); the clean tries' worst creep note 73.1 ms off its beat` | tests.txt.gz |
| 2 the sweep, batch 2: the 23 files that import those modules through a deeper path (my first list's pattern missed them), head 4ea7ce9d | `# tests 202 # pass 196 # fail 5` EXIT 1. The 5 are INHERITED: all in tools/validate/validate.test.ts. Alone on base 857e84cf6, the same five names fail, `# tests 43 # pass 38 # fail 5` (34Y's five) | logs/tests2-summary.txt, tests2.txt.gz, testlist2.txt, validate-base.txt |
| 2 every DotGuide importer, dotGuide*, dotLines, lessons and dotLight, at the FINAL code head 51a2f76d (batch 1 ran before my last DotGuide edits) | `# tests 183 # pass 183 # fail 0` EXIT 0 | logs/dotguide-tests.txt, dotguide-files.txt |
| 2 ciTests (the new test file is on CI's list) | `# tests 4 # pass 4 # fail 0` EXIT 0 | logs/ciTests.txt |
| 2 sayspage 3-3, both settings, default help and Skip tips (head) | all four runs: "he walked to the end", and every line the engine said came ON THE CARD (Dot's "Pokey... it's a sloth..." 0.1-5.6 s after it was said, Pokey's "Standing still runs in the family." 8.6-12.4 s after) EXIT 0 | logs/sayspage.txt |
| 2 sayspage 3-1 | can't run: `no engine, or the stage's last giant is no closing` on the head and on base 857e84cf6 alike (the tool plays only a stage that ends in a gait closing). INHERITED. 3-1 has no hum phrase, so `light.on` is false there and Dot runs today's path | logs/sayspage.txt, sayspage-3-1-base.txt |
| 2 sayspage's job on the hum toy (sayspage can't play it: no closing): my lines trace, the real page, both orientations | every line said came on the card and wholly on screen, and none was missed: `said and never on the card: none`, upright and sideways. The road-gap lines (ruling 2): `g1` 537 px behind, `g2` 289 px, `g3` 573 px. Each is `IN VIEW` upright and sideways, Dot at the screen's side behind him and the bubble whole | logs/head-stills.txt (GAP LINE, LINES) |
| 3 the lock vs 857e84cf6, 16 layouts x both settings | base `lock: wrote 3264 builds of 102 stages` EXIT 0; head 69d8634d `lock: 102/102 stages unchanged` EXIT 0. Commits after 69d8634d touch only DotGuide.tsx (the page's overlay) and the probes, which build no stage. The label is drawn, not laid, so no hash moved | logs/lock.txt |
| 4 drawcheck, ALONE (nothing else running), head 51a2f76d | `played 48 of 48 asked (scenario x orientation)` `PASS (938 s ...)` EXIT 0, 11:51 AM-12:07 PM. Its scenarios hold no hum toy. My canvas change is only the door call not drawn after the touch; Dot's light is the DOM overlay | logs/drawcheck.txt |
| 4 clipcheck, head 51a2f76d | `PASS (83 known) (434 s ...)` EXIT 0, 12:07-12:14 PM: the same 83 known as 34Y's run. Its saves play no hum stage; the hum toy's screens are the stills, both orientations | logs/clipcheck.txt |
| 5 look at it | the stills below, all looked at by me | pics/ |
| (not in the brief) timecheck over 857e84cf6..the report commit (full history fetched; the clone was shallow) | `time-stamp check over 857e84cf6..HEAD: 8 commits, 1 files, 107 lines they wrote, 13 stamps` `PASS` EXIT 0 | logs/time.txt |

## Worst case behind him (the toy)
| gap | how far | known how |
|---|---|---|
| creep's last thread to the climb's ledge | Normal 341 px, Easy 227 px | MEASURED |
| lone thread (x 900) to the creep ledge | 537 px, both orientations | MEASURED, probe GAP LINE |
| climb thread to the door | 573 px short of the door; about 610 px at the touch | MEASURED short of the door |

- The screen shows about 154 px behind him upright and 467 px sideways.
- So she is out of view upright on every road gap, and sideways on the two long ones. That is the design (ruling 2).
- Mid-phrase she is at most 139 px behind on Normal and 152 px on Easy. In view, at the side upright.

## Stills (pics/; the real page, 400x880 and 880x400, 2x, shot on ba101cf8 (code 4ea7ce9d); logs/head-stills.txt, `no page errors`)
- `base-*`: today. She is only seen while a line is up, beside him.
- `a-listen`: in the ledge's hoop of light beside him while he listens.
- `b-one` / `b2-beat`: the wing glow, opacity 1 and scale 1.35 on ONE, 0.5 and 1 off-beat.
- `c-mid`: a thread behind him, whole, facing him.
- `g1`/`g2`/`g3`: a line on each road gap, at the screen's side, in view.
- `d0-leave` / `d-flight` / `d2-back`: the flight.
- `e-card`: the card, with no guide Dot and no label.

**Polish check, named plainly:**
- (1) Upright the flight is on screen only for a moment each way: the path is about 1,700 px back and the camera stays on him (ruling (a)). Sideways she is seen coming home (`d2-back-sideways`).
- (2) When a line starts while her place is off screen, she flies in from the side for about 0.6 s. The trace counts those frames as "Dot not on screen" (upright 176/220, 137/177, 134/178); sideways it is all frames.
- (3) My first passes had her sitting on Pokey mid-creep, and facing away from him at the screen's side. Both are fixed and re-shot.

## Found, not mine
- Upright, a hover line's bubble sits in the top band, about 300 px above Dot (`g2`, `g3`). Today's lines do the same on the base (`base-a-listen-upright`), so this is not new.
- "The way is open!" never comes on the card on the hum toy, on the base and on the head alike (logs/sayab-*.txt). I used it as a probe line and swapped it out; it is not a lost line.
- The card's own hummingbird art (sideways) is the card's, the same on the base.

## Learned
- A shot of a 0.24 s flash must wait for the glow's own peak frame: a "ONE" picked by game time can be one frame early and read as no flash.
- The guide says a line's words once a stage, so a probe that re-says one line sees nothing the second time: use different words for each check.

## Hours and cost
Brief read 12:33 AM ET; the weekly limit stopped every session at 12:37 AM. Restarted on the lead's clock at 10:58 AM (checkpoint 1 sent
11:21 AM, accepted 11:24 AM); this report 12:14 PM: about 1.4 hours of work, inside the 1:15 PM push.
Most of the time was the machine:
- batch 1 of the sweep, 29 min (beside the lock and the stills);
- drawcheck alone, 16 min;
- clipcheck, 7 min;
- six runs of the stills probe, about 5-7 min each.

COST: not known to me. get_session reports `cost_usd 0.768` with 2,285 output tokens. That figure has not moved since 11:15 AM, though the
session has done much more since, so it is stale; it is not a true total. Nothing in my tools gives one. I am not guessing a figure.
