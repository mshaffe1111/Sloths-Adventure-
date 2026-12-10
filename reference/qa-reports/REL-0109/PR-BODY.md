# Release 0.10.9: two new World 3 stages, The Humming Glowworms (3-4) and Sleeping Vines (3-5), and Dot's help when you're stuck

**Candidate:** `release-0.10.9` @ `bd07a3db5171a5ae66c82fbb8e6a8afabb0a0f48` (the frozen head). Commits after it on the branch are report-only
(`reference/qa-reports/REL-0109`, `[skip ci]`). Its full candidate run, **48453927816, is success: 30 of 30 jobs**, with head_sha = that commit.
The freeze before it (`50c78ed41`; only 3-4's data and its test differ) had its own full run, 48448210839: success, 30 of 30 jobs.

**Built on 0.10.8** (`release-0.10.8` @ `6cfa973e8`, PR #84). If #84 is merged first, this PR shows only 0.10.9's changes; if not, it carries
0.10.8 too (ENG-33V, the giant's gait on 3-3), which has its own green candidate run (48218200099).

## What's new for a player, in plain words
- **New stage 3-4, The Humming Glowworms.** Glowworm threads hang in the cave and hum when Pokey bumps them. On a glowing ledge he stands
  still and they show him their tune, low to high; then he creeps along and plays it back, one hum a step. Hum a phrase right and its
  threads turn gold; the clear card shows each phrase's tally, gold or pale. Lianas swing on the stage's beat; the fall home ends in front
  of a painted grotto, where Pokey says "I didn't hurry once." and Dot answers at the shrine. Dot's and Pokey's lines are Matt's, word for
  word. (`src/game/direct/level34.ts`, the hum pieces `thread.ts`, `phrase.ts`, `ledgeGlow.ts`, `humArt.ts`; the tally `HumTally.tsx`.)
- **New stage 3-5, Sleeping Vines.** An old thorn vine sleeps along the cave roof. Its head drifts along its rail with its eyes shut; a
  noise wakes it. Pokey hides in moss curtains, creeps over dry leaves (every step on them is a noise), runs for the lanterns (it will not
  come into their light) and tosses a pebble to send it to look somewhere else. Matt's lines, word for word. A keepsake hides by a fern in
  the warm hollow; its clue (chosen by the lead with Matt's permission): "Sleeping Vines: where the glowworms are still awake." (`src/game/direct/level35.ts`; the head
  `predators/rail.ts`, `railArt.ts`; the hunted ground `hush.ts`, `hushArt.ts`.)
- **Dot helps when you're stuck, on every stage.** If Pokey is set back three times at the same spot (a fall, a splash, a lost life),
  Dot says, once, the line the game already teaches for that move. No new words. (`helpRung.ts`; 1-1 keeps its own help ladder.)
- **What's New, 0.10.9, "Glowworms and sleeping vines"** (dated 2026-12-09; the lead's words): "New stage: The Humming Glowworms. They hum
  when I bump them." / "I stand still on a glowing ledge, and they show me their tune." / "Then I creep along and play it back. Hum it right
  and they turn gold." / "New stage: Sleeping Vines. An old thorn vine sleeps on the cave roof." / "I hide in the moss, creep over dry leaves
  and run to the light." / "I toss a pebble, and the vine goes to look where it landed." / "If I slip up three times in one spot, Dot
  reminds me how to get past it." Each line checked against the code by file:line (REPORT).
- **Nothing else in the game moves.** The lock builds every stage, 16 layouts on both settings, against 0.10.8: 3264 of 3264 builds,
  **100 of 102 stages identical**; only 3-4 and 3-5 change.

Matt played both stages on his test link, built from this frozen head (the lead's, 9:16 PM): "Both ate good".

## Merged into this branch (--no-ff, by hash, never rebased)
- `release-0.10.8` `6cfa973e8` (0.10.8 = main `bdd0b7720` + ENG-33V): the base
- `t-eng-help` `318f8c806` (ENG-HL1, Dot's help ladder) -> `4901eef12`
- `t-eng-grow` `39c9256e` (ENG-GROW: the growth check and climb times read the stages as played) -> `61ebb307a`
- `t-direct-34` `34833a217` (3-4) -> `bcddfe1ce`; its petal fix `f880f81f8` (code `b6e45cbb6`) -> `37fdc3d7f`; its ending `36f5f1036`
  (code `08107bf10`: the three closing lines about 1,500 px apart, the shrine 1,150 px past Dot's last; data and its test only) -> `bd07a3db5`
- `t-direct-35` `1c3746363` -> `624e7de21`, then its later heads on top, each data only (`level35.ts`): `2413f4448` -> `c38d1a11a`,
  `369eb79d6` -> `b9ec0b2a3`, `64f660fe2` -> `3cdcaaa0b`, `6c561ccc9` -> `4592d9ad2`, **`627fbf902` (FINAL)** -> `0029c62a8`
- Conflicts: only list unions, both sides kept (`direct/registry.ts` 3-4 and 3-5 rows; `stageSheets.ts` 3-4 and 3-5 rows).
  `tools/inspect/firsttimer.ts` auto-merged each time; CHECKED it is the other side's file plus exactly 0.10.8's one ENG-33V hunk.
- Version 0.10.9 and What's New (`634363850`); the keepsake's clue, chosen by the lead with Matt's permission (`50c78ed41`).

## Fixed on the candidate, each at its root, one commit each (each a red a check found; the lead's rulings)
| Commit | What | Found by |
|---|---|---|
| `f9b19f639` | thread.test holds 3-4 to its own hum threads, no fuse, no eye pair (stricter) | thread.test, '3-4 lays one' |
| `4564bafaf` | realPlay.test checks every direct level as the game builds it (it read 3-4's dead sinkhole plan) | realPlay.test, flowers past a shrine at 2390 |
| `1bb8f0e12` | 3-4's preload row: its painted threads, drips, grotto and caps (it still named the old stage's sheet) | stageSheets.test (blank waits) |
| `db8963488` | the Old Thorn's painted pieces preload under their own key `rail`, as the giant's `giant` | stageSheets.test, `foe:oldThorn` |
| `1da030ebc`, `caadf0f8a` | the fork-mix test measures the old generator's own population, fixed to 0.10.7's 31 stages | stageQuality.test, 5 of 9 lone forks |
| `1e3d3ab80` | w3Puzzles' two awake-vine cases play the old hand-built 3-5 explicitly | w3Puzzles.test |
| `9b79720d9` | paintcheck.known.json loses the old 3-5's breach (shrink-only list) | paintcheck part 0 |
| `13186c5aa` | hushArt's dev labels in the game's UI face | fonts.test |
| `313ab41db` | meter-coverage.json gains the Old Thorn | coveragecheck |
| `bc559954f` | the quick-route time model knows a sleeping roof-rail head over dry leaves (`railTime.ts`, like `gaitTime.ts`) | rollGuard, 3-5 at 107 s |
| `2f842ed92` | a direct level's find is hidden or plain by its own kind (the keepsake by a fern) | finds.test |
| `aaa906c41` | DIRECT-34's report heading dated the day it happened | timecheck |

## The gate, on bd07a3db5 (candidate run 48453927816; the local checks on bd07a3db5 unless the row says otherwise)
| # | Gate | Result |
|---|---|---|
| 1 | `npx tsc --noEmit -p .` | PASS (CI gates job; here on bd07a3db5, EXIT 0; and after every merge) |
| 2 | the full suite, deploy.yml's 6 shards | PASS: 824 / 916 / 841 / 996 / 852 / 740 = **5,169 tests**, 0 fail, 3 committed TODOs (as before). 0.10.8's 4,977 + 194 names - 2 (the 2 renamed, their new names among the 194: ENG-GROW's growth check "AS PLAYED", stageSheets' World 3 test naming 3-4's threads), named test by test, each found in a test file a merged branch changed (`final/suite-namediff-0.10.8-vs-bd07a3db5.txt`, `final/suite-names-located-50c78ed41.txt`); identical by name to 50c78ed41's run |
| 3 | `BASE_PATH=/Sloths-Adventure-/ npx vite build`, no asset over 4 MiB | PASS: largest file 2,814,618 B; index 844,597 B (0.10.8: 803,837); cast 1,801,791 B |
| 4 | chunkcheck | PASS: 68 JS files, 22 at the start, every one under 3,994,304 B (CI and here) |
| 5 | `npm run build:store` | PASS: "no tracking, ads, collector, service worker or outside addresses" |
| 6-13 | artcheck, knowncheck, clipcheck, roadmapcheck, timecheck, generalitycheck, coveragecheck, kbdcheck (CI gates job) | PASS: artcheck 1044 images (0.10.8: 1027; + the 17 new pictures), none over 4096 px; knowncheck PASS; clipcheck PASS (83 known, as 0.10.8); roadmapcheck PASS (507 open, 62 done); timecheck PASS; generalitycheck PASS (92 engine files, 26 literals, 26 known); coveragecheck PASS; kbdcheck PASS |
| 14 | drawcheck | PASS in CI (48 of 48, 1096 s; 20.6 of 45 min); run alone here on 634363850 (48 of 48, 1039 s; 0.10.8: 1016 s; it stands: its list holds neither 3-4 nor 3-5) and on 3-4 + 3-5 alone (4 of 4, 104 s, on bd07a3db5) |
| 15 | paintcheck, 3 parts | PASS: 2218 / 2196 / 2096 builds, 0 new (the old 3-5's one known entry deleted, `9b79720d9`) |
| 16 | the rolled tools tests and steps, 10 jobs (incl. tierBots, gaitBots, gaitLearn, gaitBare, libstage, registrycheck, tipwalk, storyTipScan, teachFirstScan, buildcheck) | PASS: **572 tests** (0.10.8's 564 + 8 new, none removed, named one by one: 5 in `plainBots.test.ts` (the new and the careful player on 3-4's two toys, the bar and the hum, with and without the child's thumb, and its plant) and 3 in `barBots.test.ts` (3-4's drips and caps, with their plants); both files came with t-direct-34), 0 fail, 1 committed TODO |
| 17 | `seedlist --check`, every proven list incl. 1-1, 7 jobs | PASS; the slowest job 24.8 of 50 min (0.10.8: 23.0) |
| 18 | `lockall --layouts 16` vs 0.10.8 | PASS: 3264 of 3264 builds, **100/102 identical**: only 3-4 and 3-5 (32 builds each). Against the head before DIRECT-34's ending (2f842ed92) 101/102: only 3-4 |
| 19 | castBots, seeds 1-40, both settings, every tier | 3-4 (bd07a3db5): 9 of 9 PASS 40/40, 0 hits, 0 lives. 3-5 (50c78ed41; 3-5 identical since, by the lock): 8 PASS 40/40, middle Easy 39/40 (seed 32 rescued once: bot policy, below), 0 lives |
| 20 | huntedBots, the toy and `--pebbles` (50c78ed41) | PASS: every tier 3 of 3 to the door, 0 strands, 0 rescues; child Normal caught 7 times with the toy (1 life lost), 3 with pebbles; middle Normal once with pebbles; every other tier 0 (ENG-35Z's shipped numbers) |
| 21 | gaitBare + gaitLearn + gaitBots (firsttimer.ts merged) | PASS: 23 of 23 (50c78ed41) |
| 22 | test link build + smoke; the lead's pagebot on vite dev, 4 shapes a stage (adult Normal upright and sideways, kid Easy upright, middle Easy sideways) | PASS: 424 files, smoke OK; 3-4 (bd07a3db5) all four to the shrine in 152.5-179.2 s, 3-5 (50c78ed41) in 227.8-271.9 s; 0 lives, 0 hits, 0 rescues, 0 page or console errors |
| 23 | validate.test + world1.test (pinned rolls; not in CI) | 50 tests, 12 fail: **the same 12 as 0.10.8** (inherited) |
| 24 | sayspage 3-4, 3-5 | NOT APPLICABLE: it plays only a stage whose last giant is a closing (`sayspage.mjs:62-64`); neither has a giant. Its question (does every line come up) answered by the pagebot line traces: rough spots below |

CI time caps (release.md 4b): no job within 20% of its limit (gates 14.8 of 30 min; drawcheck 20.6 of 45; seedlists 24.8 of 50; paintcheck 10.5 of 25; rolled 9.0 of 30; the test shards have no cap).

All the logs: `reference/qa-reports/REL-0109/` (`REPORT.md`, `ci-48453927816/` with every job's log, `final/` with the local checks,
`stills/`, `pagebot/`, `locks/`, `logs/`).

## Google Play: PLAY-STORE-RULES §6
What 0.10.9 changes in the app (`git diff 6cfa973e8 bd07a3db5`; `REL-0109/final/playstore-diff-bd07a3db5.txt`): two stages, their pieces and
17 painted pictures (`src/assets/w3-34/`, `src/assets/w3-35/`, bundled through `new URL(..., import.meta.url)`), a hum voice, Dot in the
light and her help line, and on screens only: a per-phrase tally row on the existing clear card (`HumTally.tsx`, nothing on a stage with no
hum) and 3-4's best kept with its phrases. A grep of the added lines for fetch, XHR, beacon, socket, http(s) address, AudioContext, wake
lock, visibility, localStorage, sessionStorage and IndexedDB: 0 hits besides the three asset URLs and one dev-only check (`import.meta.env.DEV`).
| # | Item | Proof / not checked, and why |
|---|---|---|
| 1 | Nothing under the bars, notch, camera hole or nav bar, both ways, foldable size | No new screen or menu; the tally is one row inside the clear card's own box (`cleared.css`). clipcheck PASS in run 48453927816. The stills at 390x844 and 844x390 show nothing cut off (no notch or inset simulated in them) |
| 2 | Back does something sensible on the new screen | No new screen; Back's code is unchanged |
| 3 | Nothing new sent off the phone | build:store PASS; 0 hits in the diff |
| 4 | Nothing loads from the web; airplane mode | The new pictures are in the bundle; no new address. **Not checked:** airplane mode on a real phone (no phone here) |
| 5 | Sound stops in the background; nothing keeps the phone awake | The hum voice plays through the game's one shared sound core (`humVoice.ts` takes the `AudioCore`); no new AudioContext, wake lock or visibility code |
| 6 | Leaving and coming back (and rotating) keeps the place | The one save change: a stage's best gains an optional `hum` (each phrase's best, `stageBest.ts`) under the same key; absent on every other stage, so every old save reads as before. Both orientations played to the shrine on the page |
| 7 | No dead ends or placeholder screens in the store build | No new screen. Every bot run and page play reached the shrine; the one rescue (castBots 3-5 seed 32) is a bot's, below |
| 8 | Saves survive everything | **NOT RUN:** the "kill it at the worst moment" check on a real phone (it needs a phone) |

## Rough spots, named
- **Dot's lines can come late, or one can be lost, on a FRESH save** (every lesson still to teach). On 3-5 the hidden keepsake's fern
  lines at the start hold Dot's card for about 22 s, so the border line comes late on every save; on a fresh save, middle tier Easy
  sideways, it comes after the moss line. On 3-4, a fresh save on Normal loses Dot's last line at the end. With the lessons learned (the
  real case for a player who reaches World 3) 3-4's ending is whole (CHECKED: `final/trace-3-4-bd07a3db5.txt`, BAR PASS) and 3-5's border
  line comes before the moss (the lead's trace). The fix is the first engine job after this release: a line the level lays at a spot
  outranks a wayside or tip line, and a tip about something already passed is dropped.
- **The new-player bot is rescued once on 3-5** (middle Easy, seed 32 of 40): it creeps on the leaves under a sleeping head inside its
  reach, is seen, hides, comes out and is seen again. A bot policy follow-up, not a stage fault (every other run of every tier passes).
- **The hunted bots' child tier on Normal** is caught 7 times with the toy (ENG-35Z's known follow-up).
- **Both stages read very dark upright, and Pokey is small in 3-4's grotto** (the lead's note; DIRECT-34's own rough spot).
- **Tools, not the game:** sayspage does not play a stage without a giant; the time model for stage length (`stageTime.ts`) does not yet
  read the new rail time (only the quick-route guard does); the dead hand-built plans of the direct stages (3-2 to 3-5) are still in the code.

## After the merge
1. Three runs on the merge commit must pass: "Publish game to the gh-pages branch" (deploy.yml: 6 test shards plus gates.yml, then
   publish), "pages build and deployment", and "Build Sloths Adventure Android APK".
2. The APK doesn't wait for the tests: check that the site deployed AND that "Sloths Adventure v0.10.9 (<the merge day>)" is on
   the Releases page.
3. The live title shows 0.10.9, the testers' `?fresh=1#ctest` link opens the new build, and 3-4 and 3-5 play on the live site. Matt taps
   Refresh on his phone (the PWA keeps the old copy until a reload).
4. Rebuild Matt's test link from the merge commit, so it and the live site are the same build.
5. Every live line takes main the same day (release.md 8): each `t-eng-*` / `t-kit-*` / `t-direct-*` line active in the last 7 days must
   hold the new main.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01FhBbYKE5Ga9Yqo4dGpnbgp
