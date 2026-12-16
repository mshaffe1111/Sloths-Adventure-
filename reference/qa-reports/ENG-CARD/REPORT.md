# ENG-CARD: the Stage Cleared card sideways (12-15)

**STOPPED Tue 12/15 08:21 PM ET (the lead's word, accepted):** tip 97cdacf2e, code head 2a9832329. The lead's accept.ts: PASS (touched 61 files, 666 tests, 0 fail; lock 102/102 unchanged). Worktrees removed, no process of mine running.

Branch `t-eng-card`, base `6f4d441e9` (release-0.10.13 freeze 2), code head `2a9832329` (676c0f9b2 plus the scan fix below). Every commit `[skip ci]`.

## The cause (CHECKED by me, reproduced both ways)
The card was **not** broken for players. The page player's bot broke the page it played in.
`tools/inspect/firsttimer.ts:360-363` (base, the line at 362) ran on import and **replaced `window.matchMedia` for the whole page** with
`(q) => ({ matches: /coarse/.test(q) })`: every query but `pointer: coarse` answered no. The page players (REL-41's
`pagebot41.mjs:33`, also REL-1210's and ENG-DQ's) `import('/tools/inspect/firsttimer.ts')` into the live game page, so
`useShortScreen` (ClrParts.tsx:6) and `useUpright` (StageCleared.tsx:51) both read false while the CSS `@media (max-height: 520px)`
rules still applied: the hybrid tall card in REL-42's stills. The menu-page `__win` hook never loads the bot, so it looked right.
No player's phone loads `firsttimer.ts`, so "live since 0.10.12" is not so: the 0.10.12 run used the same page player.
`tools/inspect/dotPace.ts:28`, `tools/engine/teachFirstScan.ts:180` and `tools/engine/storyShown.ts:33` (base) had the same pattern
(answers **yes** to every query); those three are Node-only today, but the pattern was the same.

## What changed
- `src/game/phonePointer.ts` (new; the game never imports it): `phonePointer(rest)` makes `pointer: coarse` answer yes. In a real page
  (it has `MediaQueryList`) every other query keeps the browser's own answer. In Node every other query answers `rest`, exactly what
  each tool had, so no Node run changes.
- The four hand overrides replaced by it: `tools/inspect/firsttimer.ts:362` `phonePointer(false)`, `tools/inspect/dotPace.ts:28`,
  `tools/engine/teachFirstScan.ts:179`, `tools/engine/storyShown.ts:34` `phonePointer(true)`.
- `src/game/phonePointer.test.ts` (new; in CI's `src/game/*.test.ts` glob): firsttimer and dotPace imported into a page with a real
  matchMedia leave its answers alone (max-height, orientation, upright, reduced motion) and only force the pointer; Node answers are
  unchanged; and **no file in src/ or tools/ sets matchMedia by hand** except phonePointer.ts and the two no-screen stubs
  (headlessDom.ts, bossPlayDom.ts). That scan is the check that keeps the pattern from coming back anywhere. It reads line by line;
  only a line marked `(planted)` (a check's own planted failure, on purpose: clipcheck's real-clear step) is skipped.
- `tools/perf/clipcheck.mjs`, new step "a real clear": 4-2 played (`__play`), Pokey held at its door until the engine's own
  `onVictory` opens the card (its own stats and medals, not `__win`'s), judged with nothing scrolled at the walk's size and at
  390x844 / 844x390, on every save, both ways up. Its planted failure, on every sideways walk: the base bot's exact matchMedia line
  before a second clear; the buttons off the safe area must be caught. Play takes fullscreen (wideMode.ts; Playwright's evaluate
  counts as a tap), so the step leaves fullscreen before judging. No tap at the door (the closing lines end by themselves).

## Proof
| Bar item | Counts line | Log |
|---|---|---|
| tsc | `npx tsc --noEmit -p .` exit 0 | (run at each commit, no output) |
| phonePointer.test.ts RED on base (test + helper, the tools as on base) | `# tests 5 # pass 2 # fail 3` EXIT 1 | logs/red-base-6f4d441e9.txt |
| phonePointer.test.ts GREEN on the fix | `# tests 5 # pass 5 # fail 0` EXIT 0 | logs/green-head.txt |
| Plants | P1 helper ignores the real page: `# fail 3`; P2 base's hand line put back in firsttimer: `# fail 2`; both undone | logs/plants.txt |
| clipcheck real clear on BASE (fresh:side) | `planted (fresh side): ... 4 card buttons caught off the safe area` / `✓ no breaches` / PASS | logs/clipcheck-realclear-base-fresh-side.txt |
| Touched run on 676c0f9b2 (61 files) | `# tests 666 # pass 664 # fail 1` EXIT 1: MY miss, the scan flagged clipcheck's own plant line (I had run only phonePointer.test.ts before that clipcheck commit). Fixed in 2a9832329 | logs/touched-676c0f9b2-RED-scan-vs-clipcheck-plant.txt (an earlier try was stopped by my tool's 30 min limit with no counts: logs/touched-676c0f9b2-try1-KILLED-30min-limit.txt) |
| The scan fix | phonePointer.test.ts `# tests 5 # pass 5 # fail 0`; plant P3 (the mark removed from clipcheck's plant line): `# fail 1` | logs/green-scanfix.txt |
| clipcheck real clear on 2a9832329 (fresh:side, fresh:up) | `planted (fresh side): ... 4 card buttons caught off the safe area` / `✓ no breaches` / PASS EXIT 0 | logs/clipcheck-realclear-2a9832329.txt |
| **Touched run on the code head 2a9832329 (the same 61 files)** | `# tests 666 # pass 665 # fail 0 # todo 1` EXIT 0 (7:08-7:37 PM ET; a 6:31 PM run was lost to a container restart) | logs/touched-2a9832329.txt |
| Lock, base record then head check | base `lock: wrote 3264 builds of 102 stages` EXIT 0; head `lock: 102/102 stages unchanged` EXIT 0 | logs/lock-base-6f4d441e9.txt, logs/lock-head-676c0f9b2-vs-base.txt |
| clipcheck FULL on 676c0f9b2 (all steps, 6 walks; the new step's 12 real-clear shots in clip-realclear-head/, looked at) | `PASS (83 known) (1067 s)` EXIT 0. (My log kept only its last 40 lines, so the sideways plants' own "caught" lines were cut; a missed plant pushes to the could-not-open list and fails the run, so PASS means all three were caught. Base fresh:side printed its line: 4 buttons caught.) | logs/clipcheck-full-676c0f9b2.txt |
| Acceptance `tools/team/accept.ts` | the lead's tool (on b70dfd33d); the lead runs it: `npx tsx tools/team/accept.ts t-eng-card 2a9832329 --kind engine --lane ENG-CARD --base 6f4d441e9` | |

## Pictures (looked at by me; `stills/`, the card after a real clear of 4-2, probe `stills/probe.mjs`, log `logs/stills.txt`)
| | 844x390 sideways | 390x844 upright |
|---|---|---|
| base | `base-side844.png` card 41-371, buttons 293-339: all on screen | `base-up390.png` card 106-760, buttons to 724: fits |
| base, bot loaded (REL-42's state) | `base-side844-bot.png` card 34-468, buttons **390-436, below the screen** (REL-42's numbers) | `base-up390-bot.png` fits, but Pokey is gone from beside the stars (upright read false too) |
| head | `head-side844.png` 41-371, buttons 293-339 | `head-up390.png` 106-760, buttons to 724 (as base) |
| head, bot loaded | `head-side844-bot.png` 41-371, buttons 293-339: **fixed** | `head-up390-bot.png` 106-760, buttons to 724, Pokey beside the stars: **fixed** |
The smallest phones clipcheck judges are 390x844 and 844x390 (FIT_SIZES); its own shots of the real-clear card are in
`clip-realclear-base-fresh-side/` (base) and `clip-realclear-head/` (head, all 6 walks).

Polish check: sideways the whole card shows (ribbon, Pokey and Dot, stars, NEW MEDALS row, praise, six chips in one row, Meeca's
trail, all four buttons) with the frame's bottom edge visible; upright the same in two chip rows with Pokey beside the stars. The real
clear's score reads 0 and petals 0/36 because Pokey is put at the door (no run): that is the test's doing, not the card's.

## (4) What page plays have been seeing wrongly (the lead's ask, 12-15 5:02 PM ET; CHECKED by grep at 6f4d441e9)
With the bot loaded, every JS matchMedia question but `pointer: coarse` answered **no**. CSS `@media` rules were NOT affected (the
browser answers those itself). Every src reader, and what it got wrong in a page play (a Playwright phone: isMobile, touch,
no reduced-motion setting, a browser tab):

| Reads | file:line | Wrong in a page play? |
|---|---|---|
| `(max-height: 520px)` | `src/components/ClrParts.tsx:6,8` useShortScreen (only user: StageCleared.tsx:161) | **YES**: sideways the Stage Cleared card took the tall layout, all four buttons below the screen (REL-42) |
| `(max-width: 640px) and (min-height: 521px)` | `src/components/StageCleared.tsx:51,53` useUpright (only user: :162) | **YES**: upright the card lost Pokey beside the stars and laid its chips out the sideways way (still `stills/base-up390-bot.png`; it still fit) |
| `(prefers-reduced-motion: reduce)` | VineHud.tsx:104, hud/GoalCard.tsx:48, BossCards.tsx:135, TitleScreen.tsx:147, ScreenVeil.tsx:32, title/CarvedLogo.tsx:238, title/TitleScene.tsx:461, fx/exitGhost.ts:14, JournalDemo.tsx:17, StageCleared.tsx:116, DotFace.tsx:15, game/edgeMarker.ts:206, game/screenShake.ts:16 | no: the real answer there is also no |
| `(pointer: coarse)` / `(any-pointer: coarse)` | GameOverCard.tsx:15, BossCards.tsx:18, menuParts.tsx:73, StageCleared.tsx:25, game/lessons.ts:305, game/touchCoach.ts:90 | no: forced yes, the real answer is yes (touch context) |
| `(display-mode: fullscreen/standalone)` | game/fullscreen.ts:56-57, game/deviceInfo.ts:92, utils/usePWAInstall.ts:16 | no: the real answer in a tab is no |
| any query (the recording's env line) | game/deviceInfo.ts:110 envDetail `mq` | only the text of a recording's env line, if a page play recorded one |

So the only UI page plays saw wrongly is the **Stage Cleared card**, both ways up; on a sideways phone it hid its buttons.

**When it started.** The override is as old as the bot: `fb04bb278` (10-28 12:53 PM ET, "Inspector: the first-timer bot"), harmless
while the bot ran only in Node. It bit once a page player imported the bot into a real page. Every page player that does, first
commit (in the trees of the base 6f4d441e9 and release-0.10.13; other branches not searched). All import `firsttimer.ts`; none imports
`dotPace.ts`:

| Page player | First commit |
|---|---|
| `reference/qa-reports/ENG-DQ/tools/pagebot2.mjs` | f337282ea 12-10 11:45 AM ET |
| `reference/qa-reports/DIRECT-36/trace/pagebot.mjs` | b43c97a1f 12-10 02:47 PM ET |
| `reference/qa-reports/REL-1210/tools/pagebot.mjs` | c1365926e 12-11 11:17 AM ET |
| `reference/qa-reports/DIRECT-37/trace/pagebot.mjs` | 225208dd2 12-11 01:09 PM ET |
| `reference/qa-reports/DIRECT-38/trace/pagebot.mjs` | ce248192e 12-11 02:16 PM ET |
| `reference/qa-reports/REL-1211/trace/pagebot.mjs` | 251c62fd1 12-11 04:04 PM ET |
| `reference/qa-reports/DIRECT-39/trace/pagebot.mjs` | 10a098df2 12-12 08:33 PM ET |
| `reference/qa-reports/DIRECT-39/trace/pagebot-cards.mjs` | acc6b66ee 12-12 10:54 PM ET |
| `reference/qa-reports/ENG-CAM39/pagebot-cam39.mjs` | 51517f5eb 12-13 06:10 PM ET |
| `reference/qa-reports/ENG-CAM39/job8b/pagebot-queue-trace.mjs` | 7f5f110c8 12-13 09:21 PM ET |
| `reference/qa-reports/DIRECT-42/trace/pagebot.mjs` | 58233d1a2 12-14 10:42 PM ET |
| `reference/qa-reports/DIRECT-42/trace/pagebot-cards.mjs` | 58233d1a2 12-14 10:42 PM ET |
| `reference/qa-reports/ENG-WIND/job2/pagebot.mjs` | e7f4064a6 12-15 12:05 AM ET |
| `reference/qa-reports/REL-41/tools/pagebot41.mjs` | 676c6eb69 12-15 10:49 AM ET |
| `reference/qa-reports/REL-42/tools/pagebot42.mjs` | d2a67cb6d 12-15 04:52 PM ET |
| `reference/qa-reports/DIRECT-42/trace/pagebot-warm.mjs` | d1d1dc458 12-15 05:13 PM ET |

The first is ENG-DQ's `pagebot2.mjs` (12-10 11:45 AM ET): every page play's Stage Cleared card since then was the wrong one.
They all `import('/tools/inspect/firsttimer.ts')` from the repo, so each gets the fix with no edit.

## Found, not mine
- Every page-player result since the bot import began measured the card (and anything else reading matchMedia in JS: reduced motion,
  upright layouts, `deviceInfo`, `fullscreen.ts`'s standalone check) in a page that answered no to everything. REL-42's card finding and
  any page-player still of a JS-media-query screen from those runs should be read with that in mind.
- The page players live in `reference/qa-reports/*/tools/` (copies); they pick the fix up because they import the repo's
  `tools/inspect/firsttimer.ts`, not a copy.
- `clipcheck` with `CLIPCHECK_STEPS` reports every known entry of the steps it skipped as "stale" and exits 1: a one-step run cannot
  pass. Not changed (not mine).

## Learned
- Before fixing a screen a bot found, reproduce it without the bot: a test tool loaded into the real page can be the fault.
- Playwright's `page.evaluate` counts as a user gesture: `__play` goes fullscreen, and `setViewportSize` then fails.
- A scan test that forbids a pattern must allow the checks' own planted copies of it, marked: run it again after every later commit.

Hours and cost: 4:52 PM to 7:40 PM ET, about 2 h 50 of clock (budget 1 h 30, hard stop 3 h); about 1 h 05 of it was waiting on runs (a touched run cut by my tool's 30-min limit, one lost to a container restart, and one that found my own scan miss). Cost: get_session gives no cost figure.
