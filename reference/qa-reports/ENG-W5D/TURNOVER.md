# ENG-W5D: turnover, Thursday 12/31, 2:25 PM ET

**Newest, for the release after 0.10.32: `397c3ccdbb928d3236279d54c7e2f2f273d2ab0e`, one commit on `57bf351650`: on a slow phone a short nudge is a step too.** Taken by the lead at 2:29 PM; it stays on this branch until tonight's tree is frozen, then the lead gives it to ENG-W6MUD. (`src/game/slowPhone.test.ts`, `inputEngine.ts` sideOwed; scripts in `slow-phone/`)
- Measured first: only the run gets lost; flicks, pulls and taps have buffers. Of 200, never heard, at 15 and 8 pictures a second: nudge of 17 to 26 px 126 and 168, of 27 to 40 px 32 and 114 (in the air much the same). Now 0.
- A small quick nudge is a tap as well, so he punches. Unheard, he punches the way he already faced: at 8 pictures a second 158 of 200 to the right after a nudge to the left; now 0.
- The side stands for one step, not for the up to three of a late picture; only where pictures come later than 45 ms; not on a climb, rope, swing or net. At an edge: 0 of 1,132 walk off where a quick phone's would not (566 with the side held for the whole picture).
- Quick phone: 800 runs on 100 levels the same to the pixel. By the lead's order it stays as it is; there too a small quick nudge is often unheard (rig 46 of 200; page 40 of 40 at 22 px in 0.06 s) and the punch goes the way he faces.
  **DECIDED by the lead, 12-31, 2:29 PM: leave the quick phone's small slid tap.** A real thumb drifts as it taps, and a drift the wrong way would turn him from the one he hits. Which way is right can only be read from real thumbs: it waits for the recorded touches (the lead asks Matt after today's releases). To look at then: taps that slid 17 to 26 px in under 0.16 s, the way of the drift against the way he faced, and where the one he hit stood. The numbers to hold it against: rig 46 of 200 unheard, 64 of 200 punches against a nudge to the left; page 40 of 40 and 40 of 40 (22 px in 0.06 s). The cure, if it is wanted: `unheard()` in inputEngine.ts without its lateness condition.
- Page slowed six times, 1-4: 22 px nudge unheard 34 to 0 of 40, 34 px 4 to 0 of 40.
- 145 touch files, 2,053 tests, 0 fail; lock 103 of 103; tsc; generality. Not run: whole list, draw check (nothing that draws has changed), a real slow phone.

**Before it, taken by the lead: `57bf351650b7e47133235987f4dbea08f870f416`, one small commit on `dca4c34c26`.** The one calm push in 24 that did nothing is explained and cured: on a slow page the push was said and taken back with no step of the game between, and the rule asked for 40 ms instead of a step. Rig with steps 70 to 120 ms apart: 108 of 480 lost, now 0. Page slowed 6 and 12 times: 1 of 240 before, 0 of 240 after (rare there, so the rig is the proof; `vines-1231/slowpage.cjs`). 144 touch files, 2,049 tests, 0 fail; lock 103 of 103; tsc; generality. Draw check not run again: nothing that draws has changed. New in the rig: `TouchRig.slow`, a slow phone.

**The let-gos now: `dca4c34c26c497355d166c941ec1e1fe675eeace`**, five commits laid on the lead's `ff10a71fee`; before that `728e152bcb` on the duck. (`f25e169d63` had a loss on 9-8 and is struck.) Of the older state: (four commits on the duck `5ffe30826b`; it replaces `0068348159` in everything below). Not in 0.10.32; first thing of the release after it (the lead, 12-31). Scripts and tables: `vines-1231/`.

What the lead's own thumb found on 1-4, and what became of it:
- A push that lifts at once (60 px in 0.1 s, 32 px in 0.2 s) did nothing, on live too. Now it takes the next vine: 24 px or more, twice as far across as up or down, only towards a side where a vine hangs, only of a thumb down less than 0.7 s.
- At a vine's top, where a side pressed takes him out over it, a push is read exactly as on live: a short one would have started him out and dropped him (seen in the simulator, 20 of 140, before it was cured).
- The page's safety net at the last lift took the push back before the game heard it. It now stays said until one step of the game has, and the rig (`touchRig.ts`) runs the same net as the page.
- At an edge with no vine that way a quick full push lets go once it is held 0.35 s; that is live's rule, now tested.
- What knocks him off at x 294 on 1-4 is a falling seed pod, one of the level's own pieces, on live as well.

Green on f25e169d63: 115 touch files, 1,516 tests, 0 fail; lock 102 of 102; draw check PASS; generality.
- Page 1-4, the lead's strokes, live 0.10.30 against new, a vine that way, middle, upright and sideways: 0 of 72 moved, now 64 of 72; the other 8 the pod struck. No vine that way, and at the top: he stays, 0 off.
- Page 4-9, 6-8, 8-4, both ways up: every push as on live (single vines only there). At a vine's foot: slow swipe 19 to 72 of 72, sloppy flick 36 to 72 of 72, quick flick 72 and 72.
- Simulator, 1,200 short leaning strokes of a child, the same ones: 24 that fell on live climb now; the 1,175 others climb exactly as far.

**1:10 PM, on `dca4c34c26` (the lead took it at 1:02 PM; the lead's own thumb on 1-4: 60 of 60):** 144 touch files, 2,048 tests, 0 fail; lock 103 of 103 against ff10a71fee; draw check PASS; tsc.
- 9-8 on the page, live to new, both ways up: short and quick pushes that lift at once 0 to 48 of 48 in the middle; held pushes, edges and the top otherwise as on live; taps, twitches, rests: he never lets go. One calm lifted push of 24 stayed (live 24 of 24), while other work ran on the machine; not explained. A thing to try: `liftPush` takes a push said over 40 ms before the lift as heard; on a page slower than that no step may have heard it. Ask `steps` instead.
- A 32 px push that takes 0.4 s or more and is then held is caught only sometimes (on live too).
- Ten strokes of a child up every climb: 1-4 slips 28 to 0, hearts 52 and 52 (pods); 9-8 slips 6 to 0; 5-9 nothing on either. 9-3 has no vine.

NOT CHECKED: the recorded touches on this state (the lead decides whether the sheet is read again); the whole test list.

---

(Below: Wednesday's turnover, for the duck and the rest.)

## ENG-W5D: turnover, Wednesday 12/30, 9:48 PM ET

Branch `t-eng-w5d`. 9-8 is finished and in 0.10.31. What is open is the quicker touch for the whole game. Take the hashes below, not the branch's tip: the tip also holds older touch work and carrier merges.

| What | Hash | State |
|---|---|---|
| The duck: a quick pull down ducks him, any thumb, also while he runs | `5ffe30826baadfbe8f0ea1504a40ee54a651305b` | two commits on f0f7c66c3f; taken by the lead for 0.10.32, in ENG-W6MUD's join |
| The let-gos: vines | `0068348159d8fb2c3f6eec0d1e1a3503c673b55b` | one commit on the duck; four checks green; NOT in tonight's join, waits for the lead's word |

## Green on both hashes, each run on that hash
- 114 touch test files, 1,464 tests, 0 fail. (`src/game/touchStrokes.test.ts` is new in the let-gos, is not among the 114, and passes by itself.)
- Lock against f0f7c66c3f: 102 of 102 stages unchanged. Generality check. Draw check: PASS, 20 minutes each.

## The duck
- Built page, 9-6, 9-8, 8-7, upright and sideways, he runs: live 0 of 36 pulls, new 36 of 36 (`fresh-pull.cjs`).
- 100 levels, about 797 places, live to new: right thumb 10 to 782, second thumb 10 to 768, running thumb 12 to 760; seven strokes that mean no duck: no more than live. 400 runs without a pull: the same to the pixel.
- "Right thumb 10" is a pull in 120 ms. At 180 to 270 ms the live game ducks a standing sloth with either thumb.
- Limit for a running thumb: 44 px at 0.17 px/ms or faster (50 px in about 0.29 s). The lead looked at it and it stays. Matt's thumb on 9-3 decides after the release.
- Two silent pulls in the lead's script on 9-6 are at x 1220, in the ocelot's scene, where the game takes no input.

## The let-gos (page on 1-4, upright and sideways alike, 12 to 18 strokes a row: `speed/vines-*.txt`)
- Calm and short push to a neighbouring vine: 0 to 12 of 12 each. No vine that way: he stays, as before.
- At a vine's foot: slow swipe 6 to 18 of 18, sloppy flick 6 to 12 of 12.
- Recorded touches, replayed on this very hash: 152 of 154 live let-gos kept, none added; the 2 missing are climbing strokes 9 and 12 degrees over, 56 and 151 px long.
- Letting go otherwise stays as live: freer rules let go 35 times more, and 21 of those players climbed on.

## Tried and out
- Keeping Chrome's first 15 px: a 60 px flick answered after 233 ms instead of 139. Closed by the lead.
- A quicker turn: saved real thumbs nothing (middle 0 ms), 7 wrong turns.

## Left to do
1. The let-gos are the first commit on the joined hash on Thursday morning, after the lead's own thumb on 1-4: then the three nearest touch files and the whole list there.
2. FIRST THING THURSDAY (the lead): on 1-4's page a quick full push at the edge, with no vine that way, leaves him on his vine (12 of 12, duck build and let-gos build alike), while the lead's rule and climbPush.test.ts say it lets go.
3. ALSO THURSDAY, the full table: 3 levels a world, both ways up. Vines on the page only on 1-4 so far. READ-2 has the hash for the AFTER half still to come.
4. The whole test list has not run on either hash. ENG-W5H's half (661 files, 0 red) was on f562f311cf, the duck's first commit.
5. After the release: 9-8 "My stair" upright (late thumb 52 s, slow hand 99 s, 6 catches), child 5 upright 9 catches.

## The recorded touches
Replayed for the last time tonight; my decoded copy and everything made from it is deleted. Whoever needs them again reads the sheet anew, under the lead's rule.
