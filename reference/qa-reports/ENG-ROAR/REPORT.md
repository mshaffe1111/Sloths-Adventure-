# ENG-ROAR: is 2-9's roar TEACH line shown to the player?

**EXACT NEXT STEP (12:35 PM ET, Sat 11/28): none for this lane; the lead decides. 2-9's roar line needs no engine or UI fix. If
the lead takes it: (1) shoot 2-9's roar with `reference/qa-reports/ENG-ROAR/roar.mjs`, not stills-s/roar.mjs; (2) take the 4 tool fixes
below (each is the in-repo pattern: zero the timer, 120 ms, shoot); (3) add the lesson line proposed at the end.**

Branch t-eng-roar, from 725838998 (origin/t-build-29-q). Started 12:25 PM ET.

## Answer: SHOWN. The harness was wrong.

On a fresh browser profile (no storage), a phone (touch), default settings (Dot's help "Just reminders", story on), no query, 2-9 Normal
and Easy, upright and sideways: the engine raises the roar line and Dot's bubble says it 1.6 to 1.9 s after the raise ("That's the
king! Now the drum's twice as fast!", her queue's line up = `engine:That's the king!...`, kind teach, stageTeach). 4 of 4 SHOWN.

| Shot (412x915 / 915x412, dsf 2) | Raised at x | Words in page after | File |
|---|---|---|---|
| Normal upright | 14284 (tip 14237, feet 830, band 114-967) | 1878 ms | stills/roar-2-9-normal-upright.jpg |
| Normal sideways | 14275 | 1736 ms | stills/roar-2-9-normal-sideways.jpg |
| Easy upright | 14685 (tip 14665, feet 818, band 102-955) | 1911 ms | stills/roar-2-9-easy-upright.jpg |
| Easy sideways | 14703 | 1603 ms | stills/roar-2-9-easy-sideways.jpg |

## Why BUILD-29-s saw nothing

`stills-s/roar.mjs` (and stills-m, -n, -r) set `player.invincibleTimer: 30` when it placed Pokey on the bank. That timer is in
**seconds** (engine.ts:2110 counts it down by dt). Dot's view reads any of it as hurt (engine.ts:7242
`out.hurt = p.invincibleTimer > 0 && ...`). While he is hurt:
- her clock stands still (DotGuide.tsx:945-948: `if (!v.hurt) run.clock += dt`), and
- she is in danger (dotGuideWatch.ts:90 `inDanger`: `if (v.hurt) return true`), and her queue starts no plain line in danger
  (dotGuide.ts:620 `if (env.danger && !isUrgent(b.line) && !b.line.anyway) return null`).

So the engine raised the line (hint.shown = true, onGuide with `{teach:true}`, stageHint set), Dot's queue took it and held it as
`waiting` (logged: `cur null, waiting [engine:That's the king!...], clock frozen at 1366, danger true, view.hurt true`), and both looks
(0.45 s and 4 s after) fell inside the 30 s. guideN 1 = only the line it raised; the court's STORY line rendered because that shot
placed him with the timer at 0.

The harness's other misses (fixed in ENG-ROAR/roar.mjs): its 'seen' was the engine's own `shown` flag, which is set before tipHeard is
even checked (engine.ts:3359), not Dot's words; its context was not a phone (no hasTouch: `lessonInputMode` picks words by input,
lessons.ts:287; same words here, but not the real path); and its comment says the words are drawn on the canvas: they are DOM text
(her bubble is in `document.body.innerText`).

**Plant:** `PLANT=1 node roar.mjs ...` puts the 30 s back: it reports NOT SHOWN on both orientations and exits 1 (queue: nothing up,
the roar waiting). Without it: 4 of 4 SHOWN, exit 0. The script fails on the old trap and passes on the real page.

Step 1's control on main 49fdc8cb6 was not run: the roar shows on 725838998 itself, so the page path is proven on the build in question.

## The trap across every harness (the lead's ask)

Full list with file:line: `HITS.md` (80 files set a nonzero invincibleTimer). Only files that ALSO read Dot's words can fake a "not
shown":
- reference/qa-reports/BUILD-29/stills-m/roar.mjs:15, stills-n/roar.mjs:29, stills-r/roar.mjs:29, stills-s/roar.mjs:31: **the trap
  (30 s, then judge Dot)**. Their "roar not shown" results are void.
- reference/qa-reports/BUILD-29/stills-m/shoot.mjs:31: not the trap (its roar check places him at `invincibleTimer: 0`, line 22; the 9
  is for art spots that clear Dot every frame).
- reference/qa-reports/WARN-412/waterstill.mjs:32: zeroes at :39 then reads the words at :41 at once: can only fake a FAIL, never a
  pass; its recorded pass stands.
- Every other reference/ hit (dated records, named in HITS.md, not changed) and every tools/ hit reads no Dot words.

tools/ (live), what each does at its shot:
| Tool | Timer at the shot | Done here |
|---|---|---|
| art/shot-levels.mjs:41 (3 s) | on (waits 1.2 s) | **fixed**: zeroed + 120 ms before the shot |
| art/w3b/tour.mjs:19 (99 s) | on | **fixed**: same |
| art/w3b/t35.mjs:12 (99 s) | on | **fixed**: same (he stands 220 px from the thorn) |
| art/walk-8-4.mjs:35 (99 s) | on | **fixed**: same; run for real on 8-4 at 12:35 PM ET on this branch: 61 sideways frames, Pokey drawn solid (frame 005 looked at) |
| art/hfbosses/bossshots.mjs:21 (5 s) | on | left: it keeps him alive mid-boss-fight between frames; the shot is the boss. He is drawn blinking (heroBlink.ts:16) |
| art/hazard/shots.mjs:21,87, art/hazard/rec.mjs:16 (9 s, held by setInterval) | on | left: the hold keeps him alive beside the hazard being shot/recorded; zeroing would get him hit mid-recording |
| audio/sfxv1/capture.cjs:35 | on | left: an audio capture, no picture |
| shot-stage-art, hfprops/shoot, clipPress, engine/runs/*, engine/towerstills, validate/stills, validate/chaseshot | zeroed before the shot | nothing needed |

What the timer costs a still that is not about Dot: Pokey is drawn blinking (heroBlink.ts:16, alpha), and any Dot line due is held.

## Polish check (the four shots, looked at at phone size)
- The words are whole and readable on both orientations, in Dot's card with her name tab; upright at the top, sideways in the lower
  half clear of Pokey. Pass.
- The "+2" badge and "Tap here when you've read it" are the fresh profile's first card (the tap lesson) with the story line and the
  jump lesson queued: real on a fresh device, but this profile skipped 14,000 px of stage, so a real player would have heard both long
  before. Not a defect.
- Easy upright: Dot (the hummingbird) is drawn over Pokey's head, at the left edge: the camera is still easing in after the placement
  (he was set 380 px back 1.4 s earlier). Placement artefact, named, not judged.

## Seen in passing (not fixed, not in scope)
- A super heart sets invincibleTimer 3.5 (engine.ts:3544), so Dot's lines wait 3.5 s after one, as after a hurt. Likely fine; named.

## Lessons applied
Check the fact before acting (L3): the first probe looked like a page hold, so the queue state, the view's hurt flag and the clock were
logged before naming a root. Judge the real screen (L2): Dot's words read from the page and shot at phone size, both orientations.
Plant (L5 spirit): the fixed harness fails with the old trap put back.

**Proposed lesson (one line, for the lead):** a page harness that places Pokey must not leave `invincibleTimer` running when it judges
Dot or shoots him: it is seconds, Dot reads it as hurt (her clock stops, her lines wait) and he is drawn blinking; zero it, then let
120 ms pass before the shot. (ENG-ROAR)

## Files
- roar.mjs: the fixed harness (PLANT=1 for the plant). `PW=<playwright> node roar.mjs <port> <outdir> <normal|easy>`
- stills/: the four shots of record.
- HITS.md: every nonzero invincibleTimer placement in tools/ and reference/, file:line, marked DOT / zeroed.
- tools/art/{shot-levels,walk-8-4,w3b/tour,w3b/t35}.mjs: the four tool fixes.
