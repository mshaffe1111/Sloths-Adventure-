# Release 0.10.7: a new World 3 stage, Footprints in a Circle (3-3)

**Candidate:** `release-0.10.7` @ `4550e917d792c3753391ea67c08fb480625ec95d` (the frozen head, freeze 6). Commits after it on the branch are
report-only (`reference/qa-reports/REL-33C`, `[skip ci]`). Its full candidate run, **48166726158, is success: 29 of 29 jobs**, with head_sha = that
commit. 0.10.7 went on hold on 12-07 at 10:11 PM: Matt played freeze 4 on his phone and could not finish 3-3 ("I can't finish the
level. I'm stuck on a wall.") and asked "why are we drawing such ugly art?". Freeze 5 fixed both (ENG-33R, the ending; ENG-33T, the
painted giant) and was green, but the lead's own plays on 12-08 found the giant could stand still for good on Normal in front of a
careful player (2:26 PM). Freeze 6 adds that fix, ENG-33U, and nothing else.

## What changed, in plain words
- **New stage 3-3, Footprints in a Circle.** Something huge walks in the dark. On the ledge, before the drop, Dot says the rule in Matt's
  words, on every setting: "When it walks, we walk. When it stops, we freeze." Pokey follows its footprints. When it stops to listen, a
  snowflake sign shows over his head. If it hears him it stamps, and he is put back on an earlier footprint, with no heart lost. After his
  2nd put-back on a stretch, and every 3rd after, the rule is said again. Little cave frogs live in its prints, and glowworm threads swing
  when it walks. At the end it comes up behind him, its last stamp breaks the packed mud wall, and Dot says what it really was (the
  level's surprise, so it is left out of What's New).
- **The ending (ENG-33R, since freeze 5).** On freeze 4 the closing giant only stood still for Pokey at one fixed spot on the floor; a
  player who walked on to the wall waited there and nothing came, for good. Now **it comes to him wherever he stops**, from where it sets
  off to the wall's face, stands with its head over him, and once he has held still it sniffs, walks on over him, and its stamp breaks the
  wall. Before that stamp it walks on to the wall whatever he does, so the wall always breaks. Its feet never come down on him from its
  sniff on. Proven by the **true new-player bot** that knows only the snowflake sign (hold right, stand still while the sign shows, jump
  when blocked): **3-3, every tier, Normal and Easy, upright and sideways, 16 seeds each: 320 of 320 runs reach the shrine on their own
  feet, no rescue, no harm, longest stuck 0.0 s, 0 put-backs at the closing** (`gaitBare.test.ts`, 5 of 5, run here on the frozen head).
- **The giant never freezes (ENG-33U, new in freeze 6).** On freeze 5, a careful player who stood still a step behind the giant's back
  foot just as it did its half-step (a foot lifts and comes straight back down on its own print) made it wait for him, while he, keeping
  Dot's rule, waited for it: both stood still for good (the lead's careful-player bot: 7 of 64 runs on Normal). A second way to the same
  stall: standing still behind the closing's nose. Now **the giant never waits for him**: where a foot that gains no ground could come
  down on him, it does not lift at all (all four feet stay down for that one step, then it walks on, so it never shows a frozen
  mid-step); one he is set down under takes a whole step on instead. At the end, his stillness behind its nose counts as the hold, and a
  stand for a follower far back lasts the hold at most, so the closing always walks on and stamps. Proven by the **careful-player bot**
  (Dot's rule kept exactly, a pace behind its hind foot) on 3-3, Normal and Easy, upright and sideways, 16 seeds: **64 of 64 reach the
  exit**, and a **never-stuck guard** now on every bot run: no giant near him may stand unchanged longer than its own longest pause plus
  one step (7.4 s on 3-3). On freeze 5's engine it named all 7 stalls (ENG-33U); on freeze 6 it finds none (checked here).
- **One head at a time, and Pokey seen at its feet (ENG-33U, added by the lead).** The painted body's head poses are whole pictures, and
  the old cross-fade between them showed two heads for a moment every time it lifted or turned its head; now it changes pose in one
  cut at half way. And a near leg Pokey stands behind is drawn see-through (down to 45%, eased as he walks by), so he is never hidden
  under its hind claws. Both are new drawer tests, red on the old drawer.
- **The painted giant (ENG-33T, since freeze 5).** The giant, its footprints, the ring under its head and the mud wall (whole and broken)
  are painted pictures (13 pieces in `src/assets/w3-33/`, 407,008 B, the largest 811x532), drawn by head pose (walking, head up, turned
  to him, sniffing) with four hinged legs that stand every planted foot on its print, and its own picture lying down.
- **What's New, 0.10.7, "Something huge in the dark"** (dated 2026-12-08, the lead's word): "New stage: Footprints in a Circle. Something
  huge is walking in the dark." / "I follow its footprints. When it walks, I walk. When it stops to listen, I hold still." / "If it hears
  me, it stamps, and I land back on an old footprint. No hearts lost." / "Little cave frogs hop along in its footprints and freeze when it
  stops." / "Its last big stamp breaks the mud wall, and the way out opens." Each claim re-checked against the code on the frozen head by
  file and line (`REL-33C/logs/whatsnew-checks.txt`); ENG-33U makes the fifth surer (the closing can no longer stand for good).
- **Nothing else in the game changes.** The lock compares every stage, 16 layouts on both settings, against main: 3264 of 3264 builds,
  **101 of 102 stages identical; only 3-3 moved.** Against freeze 5 the lock file is byte-identical: ENG-33U changes how the giant moves
  and is drawn while you play, not any layout.
- **Behind the scenes (no player sees these):** CI's long tools test job runs as a planned matrix of 9 jobs (the CI split); drawcheck's
  time cap is 45 minutes. The new-player bot (`gaitBare.test.ts`), the careful-player bot and the never-stuck guard (`gaitBots.test.ts`,
  `tools/inspect/gaitCareful.ts`) run in CI's rolled tool tests.

## Merged into this branch (each --no-ff, by hash, never rebased)
- origin/main `2c2a49d65` (0.10.6, PR #82): the base
- `t-eng-split31` `ab163dea3`: the CI split
- `t-direct-33s` `289a5417c` and `22a53e4ba`: 3-3 and its pieces (holds `t-eng-33k` `89f81a1e3`, the giant's frozen pieces), and one petal
  moved for petals.test
- Version 0.10.7 and What's New, then the drawcheck cap (30 -> 45)
- `t-eng-33q` `29b63409f` (ENG-33Q): the fix for Matt's 3-3 start (freeze 4)
- `t-eng-33t` `a460fa682` (merge `a021fa6db`, freeze 5): ENG-33T, the painted giant, built on `t-eng-33r` `a9eba451b`, ENG-33R, the
  ending fix; then What's New dated 2026-12-08 (`e7924ecf8`)
- **`t-eng-33u` `9c9594092` (merge `4550e917d`, freeze 6): ENG-33U, engine head `2d61079d6`** (after it, ENG-33U's report only). CHECKED
  with merge-base: it holds `e7924ecf8` (freeze 5) and `2d61079d6`. No conflicts; outside `reference/qa-reports/` the merged tree is
  `9c9594092`'s exactly.
- NOT merged: ENG-33N (a story line never lost at the exit). It changes how six shipped stages feel at the door, so it waits for Matt.

## The gate, on 4550e917d (candidate run 48166726158; the local checks on 4550e917d itself)
| # | Gate | Result |
|---|---|---|
| 1 | `npx tsc --noEmit` | PASS (CI gates job; and here, EXIT 0) |
| 2 | the full suite, deploy.yml's 6 shards (759 files) | PASS: 855 / 898 / 805 / 816 / 883 / 718 = **4,975 tests**, 0 fail, 3 committed TODOs (as before). Freeze 5's 4,969 + 6: 8 tests added and 2 rewritten, every one in a test file ENG-33U changed (gaitKeep, gaitNose, gaitDraw), named test by test |
| 3 | `BASE_PATH=/Sloths-Adventure-/ npx vite build`, no asset over 4 MiB | PASS: largest file 2,814,618 B; index 802,851 B; cast 1,801,484 B |
| 4 | chunkcheck | PASS: 68 JS files, 22 at the start, every one under 3,994,304 B |
| 5 | `npm run build:store` | PASS: "no tracking, ads, collector, service worker or outside addresses" |
| 6 | artcheck | PASS (1027 images; no picture added since freeze 5) |
| 7 | knowncheck | PASS |
| 8 | clipcheck | PASS (83 known) |
| 9 | drawcheck | PASS in CI (18.6 of 45 min; 1019 s) and run alone here (48 of 48, 1006 s; freeze 5: 1142 s); 24 scenes incl. 3-3, upright and sideways. On 3-3 it measured the painted leg and the one body frame both ways; the see-through leg is an alpha change inside the leg's own draw, no new canvas call |
| 10 | roadmapcheck | PASS (507 open, 62 done) |
| 11 | timecheck | PASS |
| 12 | generalitycheck | PASS (91 engine files, 26 literals, 26 known) |
| 13 | coveragecheck | PASS |
| 14 | kbdcheck | PASS |
| 15 | paintcheck, 3 parts | PASS (2218 / 2196 / 2096 builds) |
| 16 | the rolled tools tests and steps, 9 jobs (incl. tierBots, gaitBots with the careful player and the never-stuck guard, gaitLearn, gaitBare, libstage in 3 parts, registrycheck, tipwalk, storyTipScan, teachFirstScan, buildcheck) | PASS: **561 tests** (freeze 5's 560 + the careful player in gaitBots: the expected count, named), 0 fail, 1 committed TODO |
| 17 | `seedlist --check`, every proven list incl. 1-1, 7 jobs | PASS; the slowest job 26.8 of 50 min; none within 20% of a limit |
| 18 | `lockall --layouts 16` vs main's lock | PASS: 3264 of 3264 builds, 101/102 identical, 3-3 only (on 4550e917d itself); vs freeze 5's lock, byte-identical |
| 19 | registrycheck, here | PASS (18 stages, 150 s) |
| 20 | gaitBots + gaitLearn / gaitBare, here on 4550e917d | PASS: 15/15 (careful player 3-3: 64 of 64 clean, guard bound 7.4 s; new player: 224 of 224 clean, 0 put-backs), 5/5 (3-3 bare: 320 of 320 clean, longest stuck 0.0 s) |
| 21 | sayspage 3-3 (Normal and Easy; default help, Tips and Skip tips; default and `all`) | PASS: every story line the stage lays, and every must (Dot's rule), came up on the card; 5 of 5 in each of the 6 `all` runs |
| 22 | test link build + smoke; the lead's careful player (`play33b.mjs`) on the built page, Normal and Easy, upright and sideways | PASS: 418 files, smoke OK; all four reach the exit (x 15054-15058), 0 hits, 0 deaths, 0 put-backs, 0 feet on him, 0 page errors (181.6-188.6 s each) |
| 23 | validate.test + world1.test (pinned rolls; not in CI) | 50 tests, 12 fail: **the same 12 as main** 2c2a49d65 and freeze 5 (inherited) |
| 24 | funcheck (World 1; not in CI) | **FAIL, inherited and identical to main** on freeze 5 (REL-33B: "22 worse or new, 0 to lower or delete; 77 known", every line main 2c2a49d65's). Not re-run on freeze 6: no World 1 build moved (the lock), and ENG-33U touches only the giant |

CI time caps (release.md 4b): no job within 20% of its limit, but the gates job came close: **23.8 of 30 min** (its full-history checkout
took 5.8 min this run, 1.7 min on freeze 5; the checks themselves took 18 min as before). The publish runs the same job.

All the logs: `reference/qa-reports/REL-33C/` (`REPORT.md`, `ci-48166726158/` with every job's log, `final/` with the local checks,
`stills/`, `locks/`, `logs/`). Freeze 5's: `reference/qa-reports/REL-33B/`; freeze 1-4's: `reference/qa-reports/REL-33/`.

## Google Play: PLAY-STORE-RULES §6
Freeze 1-5's table stands; what freeze 6 adds (`git diff e7924ecf8 4550e917d -- src`: gait.ts, gaitDraw.ts, pieces/gaitPiece.ts and three
tests) is checked below. It touches no file in `src/components/` or `App.tsx`, adds no picture or sound file, and its added lines hold no
fetch, XHR, beacon, socket, URL, AudioContext, wake lock, visibility, localStorage, sessionStorage or IndexedDB and no sound call (a grep of
the `+` lines: 0 hits; `REL-33C/final/playstore-diff-4550e917d.txt`).
| # | Item | Proof / not checked, and why |
|---|---|---|
| 1 | Nothing under the bars, notch, camera hole or nav bar, both ways, foldable size | No new screen or menu (no component change). clipcheck in run 48166726158 (row 8). The 3-3 stills at 390x844 and 844x390 show nothing cut off (no notch or inset simulated in them) |
| 2 | Back does something sensible on the new screen | No new screen; Back's code is unchanged |
| 3 | Nothing new sent off the phone | build:store PASS; 0 hits in the diff |
| 4 | Nothing loads from the web; airplane mode | No new file or address in freeze 6. Freeze 5's 13 pictures ship inside the app (REL-33B, CHECKED byte for byte). **Not checked:** airplane mode on a real phone (no phone here) |
| 5 | Sound stops in the background; nothing keeps the phone awake | No new AudioContext, wake lock or visibility code; no sound call added |
| 6 | Leaving and coming back (and rotating) keeps the place | No save or storage write added. Both orientations played to the exit on the built page |
| 7 | No dead ends or placeholder screens in the store build | No new screen. The stall this freeze fixes (the giant waiting for good) is gone: careful player 64 of 64, new player 320 of 320, four page plays to the exit |
| 8 | Saves survive everything | No save code touched. **NOT RUN:** the "kill it at the worst moment" check on a real phone (it needs a phone) |

## Rough spots, named
- **Dot's wall card covers the giant's head at the closing, sideways** (CHECKED in this freeze's stills: `REL-33C/stills/3-3-normal-sideways-closing-stand.jpg`
  and `-walks-on-over-him.jpg`; sayspage: "It's packed solid..." is on the card from about 0.7 s to 31 s after he reaches the wall). Pokey and
  the snowflake sign stay clear below it; the giant's face is under the card while it stands over him.
- **Pokey's last line can be missed by a fast player on Skip tips or Easy Help** (unchanged): "Standing still runs in the family." comes up
  about 7-13 s after it is said (sayspage on 4550e917d: 12.4 s on Normal Tips), and a fast player on those settings can reach the shrine
  first. The cure is ENG-33N, held for the next release because it changes how six other stages feel at the door.
- **The head now changes pose in one frame** (by design, ENG-33U: no blend can show only one of two whole bodies). At 30 frames a second
  the head goes from low to up at the middle of its half-second lift. It reads as a quick turn, not a fade.
- **3-3's first screen, upright, is about 40% dark ground** below the floor (CHECKED, `REL-33C/stills/3-3-normal-upright-first-screen.jpg`).
- **The dark hollow (x 5550-6250) hides most of the sleeping giant upright** (REPORTED by ENG-33T; level lighting; sideways shows it).
- **Fixed since freeze 5:** the giant standing for good in front of a careful player (half-step, behind its nose, a follower far back);
  two heads in a head-lift; Pokey hidden under its hind claws. **Since freeze 4:** stuck at the wall; the flat code-drawn giant.

## After the merge
1. Three runs on the merge commit must pass: "Publish game to the gh-pages branch" (deploy.yml: 6 test shards plus gates.yml, with
   drawcheck capped at 45 min, then publish), "pages build and deployment", and "Build Sloths Adventure Android APK".
2. The APK doesn't wait for the tests: check that the site deployed AND that "Sloths Adventure v0.10.7 (<the merge day>)" is on
   the Releases page.
3. The live title shows 0.10.7, the testers' `?fresh=1#ctest` link opens the new build, and 3-3 plays on the live site. Matt taps
   Refresh on his phone (the PWA keeps the old copy until a reload).
4. Rebuild Matt's test link from the merge commit, so it and the live site are the same build.
5. Every live line takes main the same day (release.md 8): each `t-eng-*` / `t-kit-*` line active in the last 7 days must hold the new main.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01FhBbYLy2TDnLaRbNgq16Hn
