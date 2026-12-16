# ENG-CHIME: the chimes are taught once

Base 5008aae6453e9d44f63b6c3920771a517f111a15. Branch t-eng-chime. **Code head 2d383f4c4e4515f1da310c9e79902c35d671af31** (fix fceb5ddfe,
test f4b21331e, bot model 2d383f4c4; every commit [skip ci]). Started 5:54 PM ET; the times here come from `date`.

## The cause (checkpoint (a), CHECKED)
1. **The double line.** `dotLines.ts` took a line's thing (`mech`) only from FIRST_OF by id or by words. 'hint.4-2.gust' is not in FIRST_OF,
   so the row carried no thing. Shown, it marked nothing (`dotSay.ts` keep). The kit's tip ('w4.chime' -> FIRST_OF 'chimes') then
   still counted as the first time, and helpAllows let it through on Tips.
2. **The flaky kit tip.** Headless trace on the release line's freeze 2 (6f4d441e9) 4-2, Tips, cards tapped:
   - queued at 22.0 s, x 5110;
   - held by Tips' busy cap (`dotGuide.ts` 2 starts in 30 s; a mech line skips the gap but not the cap; only `soon` and `laid` do);
   - its 9 s wait as info ran out and it was dropped unseen at 31.0 s, x 6730;
   - the engine had marked it sent (`engine.ts` tip, markTipHeard), so it was never sent again that session.

## What changed (file:line on the head)
- `protoStage.ts:120` **StageHint.thing**: the thing a row teaches (a FIRST_OF thing). `direct/lay.ts:152,656` Say.thing is copied onto it.
  This is how a level marks its teach row: data only, no engine map edit per level.
- `engine.ts:542` GuideOpts.thing. `engine.ts:3708`: a hint's `thing` goes out with its line. `engine.ts:10711`: the W4 hook's
  `tip(key, text, s, thing)`. `w4Play.ts:132,457`: the chime tip names 'chimes'.
- The page path: `App.tsx` feed, `DotGuide.tsx` GuideFeed and engineLine pass `thing`. `realPlay.ts` shows and
  `tools/inspect/firsttimer.ts` (the bot's Dot model) pass it too.
- `dotLines.ts:239,269,314` (engineGuideLine): a named line's mech is its named thing (GuideLine.named), and it is kind 'teach' where it
  would have been info or goal. Named but not a stage row (the kit's tip): `soon` + TEACH_WAIT_MS, so it no longer waits out Tips' busy cap.
- `dotGuideHelp.ts:123` helpAllows: on Tips a named stageTeach line is said only while its thing is new.
- `dotSay.ts:53`: a named line is not let in while a line about the same thing is up or waiting (new `GuideQueue.holds`, `dotGuide.ts:432`).
  This one the test found: the row came 0.4 s after the kit's card, before that card had counted as heard.
- `dotTips.ts:226-265`: zoneLine and zoneLineWaits read `h.thing ?? FIRST_OF[h.text]` (hintThing).
- Help: `thingOf` uses mech, so 'mech:chimes' goes into stageThings and nothing more about the chimes is said in that stage.
- Rows that name no thing take every old path (the lock and the touched run below).

## Proof
| Bar item | Counts line | Log |
|---|---|---|
| tsc | 0 lines of output on 2d383f4c4 | (run in the editing tree before each commit) |
| chimeOnce test on head | `# pass 5 # fail 0`, EXIT 0 | logs/chime-head.txt |
| the same test on base | `# pass 2 # fail 3`, EXIT 1 (cases 2, 3, 5) | logs/chime-base-red.txt |
| plant 1: no named mech | `# pass 1 # fail 4`, EXIT 1 | logs/plant1-no-named-mech.txt, plant-wt-p1.diff |
| plant 2: no Tips-once rule, no same-thing rule | `# pass 3 # fail 2`, EXIT 1 | logs/plant2-no-tips-once.txt, plant-wt-p2.diff |
| plant 3: no soon/teach wait on the kit's tip | `# pass 4 # fail 1`, EXIT 1 (case 3) | logs/plant3-no-soon.txt, plant-wt-p3.diff |
| touched (tools/team/touched.ts, 369 test files, concurrency 2) | `# tests 3022 # pass 3016 # fail 4 # todo 2`, EXIT 1. The 4 fails are all `tools/validate/validate.test.ts` route/beats tests, **inherited**: alone on base 5008aae64 `# tests 43 # pass 39 # fail 4` EXIT 1, the same 4 by name, and the same on the head | logs/touched-2d383f4c4.txt (first line `# touched 2d383f4c4... base 5008aae64...`; the EPIPE at its top is my `\| head -1` on the list print), logs/validate-base.txt, logs/validate-head.txt |
| touched again in accept.ts's form (the lead, 7:25 PM: `# file` lines from b70dfd33d's `accept.ts --list touched 5008aae64`, 369 files, concurrency 3) | `# tests 3022 # pass 3016 # fail 4 # cancelled 0 # todo 2`, EXIT 1: the same 4 inherited validate.test.ts fails | logs/touched-accept-2d383f4c4.txt |
| lock 102/102 | `lock: wrote 3264 builds of 102 stages` (base), `lock: 102/102 stages unchanged` (head) | logs/lock-base-5008aae64.txt, logs/lock-head-2d383f4c4.txt |

Cases 1 and 4 are green on base only because cause 2 drops the kit's tip there. They guard the head.

The test is `src/game/chimeOnce.test.ts`: the real engine (RealPlay) on 4-9, a generated World 4 stage with chimed gusts, through the
page's own path (engineGuideLine, DotSay, GuideQueue), cards tapped at their reading time, fresh save, rows laid as data:
1. Tips, a row naming chimes laid 450 before the first chime: the chimes are said once, by the row.
2. Tips, the row laid after the first chime: the kit's tip says it and the row says nothing.
3. Tips, no row, two cards said and read before the first chime, nothing up when it rings, the busy cap full (the release 4-2 shape):
   the kit's tip reaches the card once, at the ring (14.1 s, x 2684).
4. Help, the row first: no second chime line.
5. Help, the kit first: the row says nothing.

## Page plays on the real page (vite dev, the code head; tools/pagebot.mjs = REL-42's pagebot42.mjs unchanged: real matchMedia, only pointer:coarse forced, every card tapped once read)
Upright 390x844. Each line is the trace as it was on the page. "+N" is the waiting count on the same card. A card's first frame is page/<play>/card-NN-x<x>.png.
- **4-2 adult Normal (Tips), cards tapped** (base's generated 4-2; the hand-made 4-2 is on the release line), on f4b21331e
  (the page code is identical to 2d383f4c4: `git diff f4b21331e 2d383f4c4 -- src` is empty). Shrine, 0 lives lost.
  Lines: 2.7 s x 608 the leaf story; 5.5 s x 1398 "Flick up, keep your thumb on the glass."; **13.9 s x 2649 "Chimes! Wind's
  coming."** (first chime x 2983); 19.3 s x 3728 "Flick up to hop up or over."; 25.2 s x 4760 the flag; 49.1 s x 9657 "Chimes swinging
  at you? That's a headwind." (the headwind's own teach, a different thing); 76 s x 11480 "Something shiny..."; 78.3 s x 12077 the trunk;
  215.8 s x 32066 the shrine. **One chime card.**
- **4-2 kid Easy (Help)**, on 2d383f4c4. Shrine, 0 lives lost. **19.7 s x 3832 "Chimes! Wind's coming."** once. Then the flag, the leaf
  story, the headwind teach at 47.1 s x 10361, the shrine. **One chime card.**
- **4-4 adult Normal (Tips)**, generated World 4 with gusts, on 2d383f4c4. **7.4 s x 1812 "Chimes! Wind's coming."** once. Then 12.7 s
  x 2651 "Gusts blow on a beat. Watch the leaves." (see Found). Ended stranded after water deaths at x 6300 and later: the bot's route,
  not a line.
- **4-9 adult Normal (Tips)**, generated, on 2d383f4c4. The bot was rescued 4 times off the start tower and put down at x 26034, past the
  first chimes, so this is weak evidence. **33.9 s x 29337 "Chimes! Wind's coming."** once. Ended stranded.

## The release line's real 4-2 (a local trial, never pushed)
Freeze 3 437d81643 + fceb5ddfe/2d383f4c4 cherry-picked. One conflict: the `w4Play.ts` hook interface, because the release has no say/keep; the merge takes the tip line.
Headless trace, Tips, cards tapped, the row's band removed for the walker:
- **As the row is now** (no `thing`): the kit's card at x 5110, the row cuts in at 5500, the kit's card comes back at 30.8 s. Still the double.
- **With `thing: 'chimes'` on the row**: the kit's card at x 5110, and the row is not let in. Once.

Logs: logs/trial-release42-thing-none.txt and logs/trial-release42-thing-1.txt.

## The row edit each level needs (not mine; the lead hands them to the level line)
- **4-2** (`src/game/direct/level42.ts`, release-0.10.13 :355), the gust row:
  `says: [{ x: g1.chime - X.gustSay, beforeX: g1.chime, text: LINES_42.gust, teach: true, thing: 'chimes', band: [h2.far - 50, h2.far + 50] }]`
- **4-4** (DIRECT-44): the row that lays ZONE_LINE.windChimes's words as a teach row gets `thing: 'chimes'`. If 4-4 instead leaves those
  words to the zone fallback, DIRECT-44's own FIRST_OF entry for them (`'gusts'` on t-direct-44 5990c0510) must be `'chimes'`, or the kit's
  tip will follow it as a first time.
- A merge onto release-0.10.13 conflicts only in `w4Play.ts`'s hook interface: keep the release's lines and add `thing?: string` to tip.

## Found, not mine
- `tools/validate/validate.test.ts`: 4 route/beats tests fail on base 5008aae64 too ("down at x 150: through the branch or past the trunk", "the middle ledge is on the way", the fall-zone respawn, rotten wood); inherited.
- `src/game/gen2/darkBots.test.ts` takes about 30 min in the touched run (green) and over 10 min alone on base (I stopped that timing run): slow, not mine.
- On 4-4 (page) and 4-9 (headless) the zone's "Gusts blow on a beat." is cut early (by a vine lesson, by a teach row) and comes back to be
  read in full: the card shows twice. That is the old cut-card return, and the zone line names no thing.
- The page bot is stranded on generated 4-4 (water) and 4-9 (start-tower rescues).

## Learned
- Before calling a queue rule the fix, test with the cards TAPPED: a card queued while another is up is waved through by the tap rule.
  My first test 3 passed on base for that reason.
- A line's "thing" must come from data the line carries, not from its words. A kit line and a level line about the same thing in
  different words only meet in `mech`.

Hours: 5:54 PM to 7:25 PM ET, 1 h 31 (budget 1 h 30); about 45 min of it was waiting on the touched run (darkBots). Cost: $3.62 at 6:35 PM ET (get_session).
