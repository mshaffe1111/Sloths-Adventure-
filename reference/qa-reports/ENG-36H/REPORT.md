# ENG-36H: the plaque on a fern-things stage shows that stage's own things; one counter; Dot's line only when it is true

Start 3:05 PM ET, first FINAL 3:35 PM, follow-up end 3:55 PM (all from `date`; the container clock checked against `date -u` at 3:36). 50 minutes against the 1 h 15 budget (45 min for job 1-3, then +15 for job 4 and the
lead's new 1 h 15 for all five). Base a8f7e6d27, branch t-eng-36h, code head 6d9caa47e (later commits: one test line, logs and this page).
Engine builder, Opus 5.5, high.

## What changed (file:line)
1. **The plaque's slots** (job 1). `src/components/hud/goalInfo.ts:107,144-149`: `goalInfo(..., fern)`. On a relic hunt whose things are in
   search ferns, slot i is the i-th thing he found (new GoalIcon kind `'thing'`), the same id and picture as the count chip and the end card
   (`thingUrl`, thingArt.ts). The order comes from the engine: `engine.ts:747,3689` (`fernOrder`, pushed at the find), `engine.ts:7739`
   (`countChip().order`). `VineHud.tsx:122-129` hands it over; `hudArt.tsx:88` draws it. The card's and the count's one picture
   (`info.icon`) is the stage's first thing, the one on the path.
2. **An empty slot** (job 2). `hudArt.tsx:88-99`: one plain round hollow, the same in every slot, under the slots' usual empty look
   (`.vh-slot:not(.on)`). Why: World 3's other empty slots are silhouettes of their keepsakes, but here a silhouette would name the thing
   that is still hidden. A plain dent names nothing and still reads as "a place for one". It is a small drawn touch, not a major look.
3. **The sweep** (job 3). `relicArt` is called from exactly two places (grep): goalInfo.ts (job 1) and `vectorArt.ts:1156`.
   `vectorArt.ts:1044`: `drawCollectible` paints nothing for a thing in a search fern (its fern and its find draw it). The engine already
   skipped those (`engine.ts` collectibles loop, `if (item.searchFern) return`), so this guards every caller of drawCollectible. Stages
   without fern things go the same way as before (3-7 stills below).
4. **goal.done** (job 4). `goals.ts:190` `goalDoneSaid(cur, target, hides)`: "That's all of them! The sanctuary's open." is said only
   when `hides` (what the stage hides for the goal) is unknown or no more than the target. `engine.ts:7745` `goalHides()` = the stage's right
   search ferns, otherwise undefined (the goal's count is everything). `DotGuide.tsx:1575` uses it. No new words. 3-4 and 3-5 have no search
   ferns on this base (`grep searchFerns src/game/direct/level3*.ts`: none), so they go the same way as before; the test shows it.
5. **One counter; nothing covers Dot** (job 5). My call: in play, **the plaque is the one counter** (the goal, in the stage's own
   pictures). The "Grandma's things N of 5" box shows only for `CHIP_SHOW` = 3.5 s after a find (`VineHud.tsx:108,130-148,455`). While it
   shows, it counts as part of the HUD: `hudLayout.ts:151-160` (`CHIP`, `chipW`, `chipRect`, `chipTop`), `hudSafeRect` (:198) puts it
   in `bandBottom`, and the new `dotRoom` (:212) is what VineHud hands Dot (`setGuideSafeArea`). Her card is placed inside that room, and
   her hover spot is too (`dotGuidePerch.ts:495`: never above the room's top + 20, her middle). So she and her card are both below the box.
   The end card is unchanged. Why: the plaque is what opens the way (2 of 2), and "N of 5" is a moment at a find. With no box standing
   all stage, nothing sits on her for the whole stage. **Honest gap:** for those 3.5 s the box's "1 of 5" and the plaque's 1 of 2 are both
   on screen. If you want, the box can leave play entirely; it is one line.

## The proof
| Bar | Result (counts line from the log) | Log |
|---|---|---|
| a. RED before | base a8f7e6d27 with the new tests: `# pass 1  # fail 5` (the fern slots and the drawCollectible guard fail; chipRoom and goalDone fail to load: no `chipRect`, no `goalDoneSaid`; the 3-2/3-7 "as before" control passes) | red-base.txt |
| a. GREEN after | the same three files on head: fernPlaque 4/4, chipRoom 3/3, goalDone 2/2 (inside the touched run below) | tests-touched-1.txt |
| a. planted fault | slots read `fern.things[i]` instead of `fern.found[i]`: `# pass 2  # fail 2  EXIT 1` (both fern-slot tests catch it) | planted-slots.txt |
| a. planted overlap (b) | chipRoom.test "catches a planted overlap": the box left out of Dot's room is caught at all 8 sizes (clipcheck's 390x844, 844x390, 412x915, 915x412 with their insets; dotBox's 360x740, 740x360, 344x882, 673x841), goals 1-5 of 1-7 things | tests-touched-1.txt |
| b. tsc | WRONG as first reported: run before 553dd089f, with no log. On b02077a8c it exits 1 (fernPiece.test.ts:211 TS2339, my line; found by the lead). Fixed in a4ca0d22e; see the follow-up for tsc on the final head | tsc-*.txt |
| b. touched test files whole | hud/*.test.ts, goalDone, goalLine, goalsEasy, goalsGathers, petalDraw, stagePlanGoals, dotBox, dotCardHit, dotTips, passLines, fern*.test.ts: `# tests 99  # pass 99  # fail 0  EXIT 0` | tests-touched-1.txt |
| b. lock | `lock: 102/102 stages unchanged`, EXIT 0 (2 layouts x both settings, as ENG-36Z ran it; base recorded on a8f7e6d27). The "gen2 gained verdicts" note is the same as ENG-36Z's: inherited | lock-base.txt, lock-head.txt |
| b. drawcheck 3-88 both ways | `played 2 of 2 asked` `PASS (64 s)` | drawcheck-388.txt |
| b. clipcheck | `PASS (83 known) (474 s)`, EXIT 0 | clipcheck.txt |
| b. generality | `97 engine files ... 26 literals, 26 known  PASS` | generality.txt |

One existing test changed: `fernPiece.test.ts:205` pinned the chip's exact shape; it now expects `order: []` and, after a real crouch
at the door fern, `order: ['locket']` (a stronger check, not a looser one).

## Stills (stills/, 390x844 and 844x390 at 2x, the real game, `plaqueshoot.mjs`)
- `3-88-{up,side}-1-none`: the plaque with one plain hollow, no box.
- `3-88-{up,side}-2-find-dot`: the locket in the slot with the tick, the box "Grandma's things 1 of 2" under it with its pictures.
- `3-88-{up,side}-3-full`: both found, the box "2 of 2". `-4-after`: 4.5 s later, the box gone, the plaque alone.
- `3-7-{before,after}-{up,side}-1-none`: a World 3 hunt without fern things, base vs head: the same six keepsake silhouettes, the same
  plate rect (only the moving background behind it differs). (3-2 on this base is a trail stage, not a hunt: `3-2-*`, also unchanged.)

What looks rough, plainly: (1) **Dot's card is not in my find shots.** On the toy, the line I queued (`guide`, the wrong fern's own
words) never reached her card, with lessons on or off. So the "Dot speaking" proof is the code check (chipRoom.test at 8 sizes) and
her rect in stills-388.txt shows why: on the toy Dot is not on screen at all (`.dg-dot` 0x0, off the page), so no find shot there can
 hold her. A Dot-speaking still needs a fern stage with Dot: 3-6 once DIRECT-36 lays it. (2) The toy's goal is 1, so "one find" and "full" plaque are the same picture; 3-6 (goal 2)
is DIRECT-36's to shoot. (3) The empty hollow is a flat grey dent: finished, but plain.

## Found, not mine
- The count box's pictures show the not-yet-found things dimmed (ENG-36F's design): during the 3.5 s it shows what is still hidden.
  The lead's call.
- 3-2 on this base is a trail stage; the brief's "3-2's hunt" is 3-7 here.

## Follow-up (3:36 PM on): Dot eases out from under the box and back (the lead's condition)
What was wrong (DotGuide.tsx, CHECKED): a card or a hover already up was not placed again when her room's top moved. Her card was clamped
to the room's top each frame, so it would JUMP down in one frame, and her sprite did not move at all. Her room was also read at most
every 400 ms (a cached read).
- `src/game/dotRoomEase.ts` (new): `easeRoomTop` (her rest ease, 1 - exp(-dt/160), the same as DotGuide's rest in the light; held while her
  card is pressed; NaN on the first frame sets it straight) and `roomPush`.
- `DotGuide.tsx`: each frame `run.roomTop = easeRoomTop(run.roomTop, room.y0, dt, cardDown.current)`. Her card's top is kept under
  `run.roomTop` (it was the room's own top), and her sprite and perch are pushed by `roomPush(her top, run.roomTop)`. Her room is read
  again at once when the HUD hands her a new one (`dotGuidePerch.ts` `guideSafeVersion`).
- `hudLayout.ts` hudSafeRect: while the box shows, the band ends BUBBLE_TAG_H lower. The first strip (a4ca0d22e) showed her card's
  "Dot" name tag sitting on the box's pictures after the glide. The tag is part of her card; chipRoom.test and dotRoomEase.test now count it.
- `fernPiece.test.ts:211`: the tsc error fixed (a cast, as the file's other reads do).

| Follow-up bar | Result | Log (first line names the head) |
|---|---|---|
| (1) RED before | on b02077a8c: dotRoomEase.test cannot load (no module). On a4ca0d22e the tag-inclusive checks: `# pass 5  # fail 2  EXIT 1` | red-ease-b02077a8c.txt, red-tag-a4ca0d22e.txt |
| (1) GREEN, planted | dotRoomEase.test: a card and a hover placed before the box clear it (tag included) by 0.5 s and are under the room's top by 1 s, at 4 sizes, back where they were 1 s after it leaves. A planted "no push" is caught (under the box) and a planted snap is caught (jumped) | tests-touched-c2bc363bc.txt |
| (2) never faster than her rest ease; held while pressed | per-frame step at most her rest ease's (checked every frame in the test); pressed: the card stays put, then eases | the same |
| (3) the strip | 6 frames about 0.1 s apart (+48 to +542 ms) as the box appears with her card up: card top 114, 115, 135, 146, 152, 155 px; its tag clears the box (bottom 138) at 0.44 s and stays clear; back at 114 after the box. Her sprite (lower down) does not move. Rough, plainly: for the first ~0.3 s of the glide her card lies over the box's picture row (the box comes up at once, she eases). The plaque reads 0/42 in frames 0-4: the harness raised the count under the screenshot, not the game | strip-c2bc363bc.txt, stills/strip-1-2-up-*.jpg |
| (3) the strip, sideways | strip-1-2-side-0..5.jpg, -after.png, sheet strip-1-2-side-sheet.jpg: frames +49..+546 ms; card top 88, 102, 133, 143, 149, 152 px; its tag clears the box (bottom 135) at 0.45 s; back at 88 after; her sprite is at the left edge, nowhere near the box. Rough: in frames 0-2 the box is drawn over the card's top edge (over the "Dot" tag in frame 0) | strip-side-c2bc363bc.txt |
| (4) tsc | `EXIT 0` | tsc-c2bc363bc.txt |
| (4) touched tests whole (54 files: every test of a changed file or importing one) | `# tests 401  # pass 401  # fail 0  EXIT 0` | tests-touched-c2bc363bc.txt |
| (4) clipcheck | `PASS (83 known) (461 s)  EXIT 0` | clipcheck-c2bc363bc.txt |
Not re-run: the lock and drawcheck (the follow-up changes no engine, generator or canvas code: DotGuide and the HUD are DOM).

The strip's stage: the fern toy never shows Dot (`.dg-dot` 0x0). So the strip plays 1-2, a petal stage where Dot talks, and the
harness (stripshoot.mjs, TEST ONLY) hands the engine a stand-in count chip in the page so the HUD shows the real box. Its frames are
1x JPEG, because 2x PNG takes over 0.15 s a frame. DIRECT-36 shoots it again on 3-6.

## Reopened (the lead, after the sideways sheet): the box waits for her, and draws under her
The fault (the lead, CHECKED on the sideways sheet): in frames 1-2 the box was drawn over her card's words and its "Dot" tag. The box
showed at once while she was still gliding, and the HUD's layer (z 35) is over hers (z 34).
- `dotRoomEase.ts`: `publishRoom` / `roomSettled` / `boxFade` (BOX_FADE_MS 150, GUIDE_GONE_MS 250). `DotGuide.tsx` publishes each frame
  which room it has seen (guideSafeVersion) and how far its eased top still has to go. `VineHud.tsx` holds the box at opacity 0 until
  the room it handed her is reached, then fades it in over 150 ms. With no guide running, nothing waits.
- `VineHud.tsx`: the box is rendered in its own layer (a portal, z 33), under Dot's (z 34), so her card always draws over it.
- clipcheck on f1e41126b (the lead asked for it: the box now has a layer of its own): `PASS (83 known) (464 s)` EXIT 0, clipcheck-f1e41126b.txt.

| Bar | Result | Log (first line names the head) |
|---|---|---|
| RED before | on c2bc363bc: `does not provide an export named 'GUIDE_GONE_MS'`, `# pass 0  # fail 1` | red-box-c2bc363bc.txt |
| no frame with the box seen over her card or tag, 4 sizes; planted "box at once" caught; it first shows after the glide and its fade takes 100-200 ms | dotRoomEase.test 7/7 (inside the touched run); the box first shows when her tag is clear (within ROOM_CLEAR_PX, 6 px: her room starts 6 px under the band), not when her glide settles (that was ~0.86 s at aa6da3dbd: the first try, strip-up-aa6da3dbd.txt) | tests-touched-f1e41126b.txt |
| tsc | `EXIT 0` | tsc-f1e41126b.txt |
| touched tests whole (54 files) | `# tests 404  # pass 404  # fail 0  EXIT 0` | tests-touched-f1e41126b.txt |
| strip upright | 9 frames +56..+838 ms: box opacity 0 through frame 4 (card top 115..152, tag clear of the box bottom 138 at frame 4), 0.555 at +542 ms, 1 from +661 ms; never over her card or tag (sheet strip-1-2-up-sheet.jpg); back to 114 after | strip-up-f1e41126b.txt |
| strip sideways | 9 frames +104..+867 ms: box opacity 0 through frame 4 (card top 102..148), 0.333 at +582 ms with the tag at 138, clear of the box bottom 135; 1 from +678 ms; never over her card or tag (sheet strip-1-2-side-sheet.jpg); back to 88 after. The first sideways run lost its log when an old chain started over it; this log is a clean re-run on the same head | strip-side-f1e41126b.txt |

## Learned
- A shooter that spawns `npx vite` must `process.exit` at its end: `vite.kill()` leaves npx's child alive, and the run hangs (stripshoot.mjs fixed).
- `lockall --layouts 16` takes far over an hour; the packets use `--layouts 2` (ENG-36Z final-fast.sh). Say the layouts in the brief.
- Every check runs on the exact head it is reported for, with a log whose first line is `git rev-parse HEAD`. My first tsc ran before
  a test commit and was reported clean; it was not.
- Read `date` before you write a time: my checkpoint (a) said 3:17 PM, written at about 3:10 without reading the clock.

Hours and cost: about 50 min of one Opus 5.5 high session (get_session gives no dollar figure).
