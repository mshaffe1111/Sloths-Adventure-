# ENG-CARD: the Stage Cleared card sideways (12-15)

Branch `t-eng-card`, base `6f4d441e9` (release-0.10.13 freeze 2), code head `676c0f9b2`. Every commit `[skip ci]`.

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
  (headlessDom.ts, bossPlayDom.ts). That scan is the check that keeps the pattern from coming back anywhere.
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
| Touched run on 676c0f9b2 (61 files) | TOUCHED | logs/touched-676c0f9b2.txt |
| Lock, base record then head check | base `lock: wrote 3264 builds of 102 stages` EXIT 0; head `lock: 102/102 stages unchanged` EXIT 0 | logs/lock-base-6f4d441e9.txt, logs/lock-head-676c0f9b2-vs-base.txt |
| clipcheck FULL on 676c0f9b2 (all steps, 6 walks; the new step's 12 real-clear shots in clip-realclear-head/, looked at) | `PASS (83 known) (1067 s)` EXIT 0. (My log kept only its last 40 lines, so the sideways plants' own "caught" lines were cut; a missed plant pushes to the could-not-open list and fails the run, so PASS means all three were caught. Base fresh:side printed its line: 4 buttons caught.) | logs/clipcheck-full-676c0f9b2.txt |
| Acceptance `tools/team/accept.ts` | not run: the file is not on main, release-0.10.13 or the lead's branch ccr-30301e37-pzupmq | |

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

Hours and cost: HOURS.
