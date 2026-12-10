# ENG-36H: the plaque on a fern-things stage shows that stage's own things; one counter; Dot's line only when it is true

Start 3:05 PM ET, end 3:35 PM (both from `date`). 30 minutes against the 1 h 15 budget (45 min for job 1-3, then +15 for job 4 and the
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
| b. tsc | `npx tsc --noEmit -p .` clean | (run inline: no output) |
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

## Learned
- `lockall --layouts 16` takes far over an hour; the packets use `--layouts 2` (ENG-36Z final-fast.sh). Say the layouts in the brief.
- Read `date` before you write a time: my checkpoint (a) said 3:17 PM, written at about 3:10 without reading the clock.

Hours and cost: about 30 min of one Opus 5.5 high session (get_session gives no dollar figure).
