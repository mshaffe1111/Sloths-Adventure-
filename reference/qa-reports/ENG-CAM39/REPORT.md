# ENG-CAM39: a wanting animal kept under the HUD, sideways (3-9's release)

Code head **35045c1b2** on t-eng-cam39 (base ee47a6465). Brief: reference/handoffs/briefs-1213/eng-cam39.txt (ccr-30301e37-pzupmq).

## The fault, confirmed in the code
- engine.ts frames a box between the HUD band and the view's foot only when a piece asks (camFrame, cleared before the pieces step at
  engine.ts:2165; applied in updateCamera through focusY / keepInView / frameWide). The want kit (wantPlay.ts, stepped from engine.ts
  stepWants) never asked, so sideways the usual follow (his head kept under the band) left a cub on a high ledge, and the bat over its
  hook, above the band. On the real page, base, sideways: the 3-9 cub's rim top at css 13 and the bat's top at css 51, against a band of 112.

## What changed (one rule, the engine's own)
- `src/game/engine.ts` stepWants (after the want step): every want not yet calmed, whose drawn box is near him across, is handed to
  camFrame, unioned with him (and with a frame a piece already asked for this step). By HEIGHT only: across stays his own box, as the
  friends' chimney does (friendsPiece.ts). No new camera code; focusY, keepInView and GIANT_FRAME are untouched.
- `src/game/cameraFollow.ts` **WANT_NEAR = 640** with its reason (the most a sideways phone shows ahead of him, less the animal's
  half-width), plus `nearAcross`. The want kit has no reach that fits: the cub's sit r is 150, but in 3-9 the cub stands about 460 ahead
  when it is first seen.
- `src/game/wantArt.ts` wantBox: a body's box is its rim (`dangerRim.ts` rimBox, from RIM_SIZE 0.8 and `readable.ts` AURA_RING 1.5, the
  numbers the engine already draws the rim with, now named once). The bodyless hanging bat's box is `batArt.ts` hangBatBox, worked out
  from its roost frames at ROOST_K. A led want (the salamander) has nothing drawn at its post, so it gets no box: it walks beside him.
- Every wanting animal on every stage gets the frame by rule. There is no stage id or x anywhere in the change (generalitycheck PASS).
- New test `src/game/wantCamera.test.ts`: toys 3-81 and 3-80, both settings, 390x844 / 844x390 / 780x360, him standing at three spots.
  The test works out the subject's drawn top from the art's own numbers, not from the fix. Far across there is no frame.

## Proof
| bar | result | log |
|---|---|---|
| test first | base ee47a6465 `# tests 12 # pass 4 # fail 8` (every sideways case red; upright green); fix `# tests 12 # pass 12 # fail 0` | logs/wantCamera-on-base-ee47a6465.txt, logs/wantCamera-on-fix.txt |
| 1 numbers + pictures | sideways base→fix, subject top in css px vs band 112: toy bat 60→118, toy cub 22→118, 3-9 bat 51→118, 3-9 cub 13→118; him whole in every still; upright identical to base. The STOP case did not arise: the widest view was zoom 0.704 against 0.722 usual (about 1.03 wide; GIANT_FRAME.max is 1.65) | NUMBERS.md, sheet-sideways.jpg, sheet-upright.jpg, pics/, logs/shoot.txt (`no page errors` x4) |
| 2 drawcheck 3-9 alone (scratch merge 9d3bc27f1) | `[land] 3-9 land 37s 4 spots, 32 counted frames, 126 sites`, `[port] 3-9 port 37s 4 spots, 32 counted frames, 133 sites`, `PASS (54 s)`, EXIT 0 | logs/drawcheck-3-9.txt |
| 3 tsc / generalitycheck | `EXIT 0` / `generality check: 97 engine files ..., 26 literals, 26 known` PASS | logs/tsc-35045c1b2.txt, logs/generality-35045c1b2.txt |
| 4 touched set vs ee47a6465 (45 files, one a process) | `# tests 234 # pass 234 # fail 0`, EXIT 0; no red | logs/touched-35045c1b2.txt |
| 5 lock vs db2b3351a | `lock: 102/102 stages unchanged` on both checks (EXIT 0 each); recorded on db2b3351a, `lock: wrote 3264 builds of 102 stages`. A camera change moved no level | logs/lock-35045c1b2.txt (record: logs/lock-record-db2b3351a.txt) |
| 6 accept.ts --kind engine | `accept: PASS ENG-CAM39 engine head 35045c1b2: touched logs/touched-35045c1b2.txt (45 files, # tests 234 # pass 234 # fail 0); lock logs/lock-35045c1b2.txt (lock: 102/102 stages unchanged)` | (run from t-eng-accept's tools/team/accept.ts: it is not in this base) |

## Polish check (looked at on the phone-size stills)
- 3-9 sideways, the cub (sheet-sideways.jpg, row 4): base shows the cub and its ledge under the meter. After: the cub, its ledge and
  the fruit are all in the clear view, he stands whole on the ground, and the view widens by a hair (0.722 → 0.704), so he still reads.
- 3-9 sideways, the bat (row 3): base has its top against the meter's foot. After: it hangs well under the meter, beside its hook and the
  thorn post.
- Toys (rows 1-2): the same.
- Upright: no change (sheet-upright.jpg). At these upright cub spots the cub is off the narrow view across, so the upright cub number
  checks only its height. That is the brief's rule (framed by height; across the view follows him).
- Named, not checked: a teach card (Dot's line along the lower middle) while the view sits lower sideways. On the toy stills his feet
  reach css 314 of 390. The stills here were shot with cards cleared, so how a card sits over him then is not shown.

## The card check (the lead, 5:18 PM ET): FAIL, stopped, no code change
Dot's card SHOWING on 3-9, base vs fix, both shapes (NUMBERS.md second table, cards/, logs/cards.txt). 5 of 6 pass; upright identical.
FAIL: sideways, Dot's point at the bat ("The empty hook! Hang there next to it."). On the base her card sits low, over the rock
(y 256..303). With the fix he stands lower (feet 223 → 290) and the card is placed high (16..303 x 145..192): it covers the empty
hook and her point ring, the answer the line names (cards/card-02-bat-point-sideways-fix.jpg). By box it overlaps the bat by 2 px.
Cause, from reading the code (not proven): dotGuidePerch.ts:337 placeBubble keeps the card clear of the HUD, the thumbs, Pokey and the
animals (`avoid`), but not a want's answer (the hook, her point ring) or a bodyless want (the bat is no Enemy). On the base it was low
by luck of room under his feet; with less room there it takes the spot above. The likely fix is in the card placer: keep the want's
answer and its drawn box out. That is the lead's call.

## Found, not mine
- accept.ts is on t-eng-accept (b70dfd33d), not in this base; I ran it from a scratch copy.

## Learned
- A want's camera box should be what is DRAWN (the rim, the art's frames), read from the drawing's own constants. Then the test can
  work the box out independently of the fix.

## Hours and cost
About 0.8 h (16:28 to 17:18 ET; time from GO 16:30). Cost $9.62 (get_session, 17:18 ET). No Hugging Face spend.
