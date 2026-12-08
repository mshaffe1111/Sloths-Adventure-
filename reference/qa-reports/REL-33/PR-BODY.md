# Release 0.10.7: a new World 3 stage, Footprints in a Circle (3-3)

**Candidate:** `release-0.10.7` @ `e7924ecf825727b36fb18b67dbad934bdcc05824` (the frozen head, freeze 5). Commits after it on the branch are
report-only (`reference/qa-reports/REL-33B`, `[skip ci]`). Its full candidate run, **48135360811, is success: 29 of 29 jobs**, with head_sha =
that commit. 0.10.7 went on hold on 12-07 at 10:11 PM: Matt played freeze 4 on his phone and could not finish 3-3 ("I can't finish the
level. I'm stuck on a wall.") and asked "why are we drawing such ugly art?". Freeze 5 adds the fix for both: ENG-33R (the ending) and
ENG-33T (the painted giant).

## What changed, in plain words
- **New stage 3-3, Footprints in a Circle.** Something huge walks in the dark. On the ledge, before the drop, Dot says the rule in Matt's
  words, on every setting: "When it walks, we walk. When it stops, we freeze." Pokey follows its footprints. When it stops to listen, a
  snowflake sign shows over his head. If it hears him it stamps, and he is put back on an earlier footprint, with no heart lost. After his
  2nd put-back on a stretch, and every 3rd after, the rule is said again. Little cave frogs live in its prints, and glowworm threads swing
  when it walks. At the end it comes up behind him, its last stamp breaks the packed mud wall, and Dot says what it really was (the
  level's surprise, so it is left out of What's New).
- **The ending fix (ENG-33R, new since freeze 4).** On freeze 4 the closing giant only stood still for Pokey at one fixed spot on the
  floor; a player who walked on to the wall waited there and nothing came, for good. Now **it comes to him wherever he stops**, from where
  it sets off to the wall's face, stands with its head over him, and once he has held still it sniffs, walks on over him, and its stamp
  breaks the wall. Before that stamp it walks on to the wall whatever he does, so the wall always breaks. Its feet never come down on
  him from its sniff on, and a foot that gains no ground (marking time) waits while he is under it. Proven by a new **true new-player
  bot** that knows only the snowflake sign (hold right, stand still while the sign shows, jump when blocked): **3-3, every tier, Normal
  and Easy, upright and sideways, 16 seeds each: 320 of 320 runs reach the shrine on their own feet, no rescue, no harm, never stuck,
  0 put-backs at the closing** (`gaitBare.test.ts`, 5 of 5, run here on the frozen head and in CI). The same test plants the old closing
  (its stand fixed at the old spot) and the bot finishes no tier clean on it; ENG-33R measured freeze 4's own code at 0 of 320.
- **The painted giant (ENG-33T, new since freeze 4).** The giant, its footprints, the ring under its head and the mud wall (whole and
  broken) are now painted pictures (13 pieces in `src/assets/w3-33/`, 407,008 B, the largest 811x532), replacing the code-drawn stand-in
  shapes. The body is drawn by head pose (walking, head up, turned to him, sniffing) with four hinged legs that stand every planted foot
  on its print, and its own picture lying down. Nothing in how it moves changed (`gait.ts` untouched by ENG-33T: `git diff a9eba451b a460fa682
  -- src/game/gait.ts` is empty).
- **What's New, 0.10.7, "Something huge in the dark"** (dated 2026-12-08, the lead's word): "New stage: Footprints in a Circle. Something
  huge is walking in the dark." / "I follow its footprints. When it walks, I walk. When it stops to listen, I hold still." / "If it hears
  me, it stamps, and I land back on an old footprint. No hearts lost." / "Little cave frogs hop along in its footprints and freeze when it
  stops." / "Its last big stamp breaks the mud wall, and the way out opens." Each claim was re-checked against the code on the merged head
  by file and line (`REL-33B/logs/whatsnew-checks.txt`); the fifth is truer now than on freeze 4 (the wall always breaks).
- **Nothing else in the game changes.** The lock compares every stage, 16 layouts on both settings, against main: 3264 of 3264 builds,
  **101 of 102 stages identical; only 3-3 moved.** Against freeze 4's code, 3-3 moved only in its giants (`gaits`).
- **Behind the scenes (no player sees these):** CI's long tools test job runs as a planned matrix of 9 jobs (the CI split); drawcheck's
  time cap is 45 minutes. The new-player bot (`gaitBare.test.ts`) joins CI's rolled tool tests.

## Merged into this branch (each --no-ff, by hash, never rebased)
- origin/main `2c2a49d65` (0.10.6, PR #82): the base
- `t-eng-split31` `ab163dea3`: the CI split
- `t-direct-33s` `289a5417c` and `22a53e4ba`: 3-3 and its pieces (holds `t-eng-33k` `89f81a1e3`, the giant's frozen pieces), and one petal
  moved for petals.test
- Version 0.10.7 and What's New, then the drawcheck cap (30 -> 45)
- `t-eng-33q` `29b63409f` (ENG-33Q): the fix for Matt's 3-3 start (freeze 4)
- **`t-eng-33t` `a460fa682` (merge `a021fa6db`, freeze 5): ENG-33T, the painted giant, built on `t-eng-33r` `a9eba451b`, ENG-33R, the
  ending fix** (CHECKED with merge-base: a460fa682 holds a9eba451b and 115ed27b1). No conflicts; the merged tree is a460fa682's exactly.
- What's New dated 2026-12-08 (`e7924ecf8`)
- NOT merged: ENG-33N (a story line never lost at the exit). It changes how six shipped stages feel at the door, so it waits for Matt.

## The gate, on e7924ecf8 (candidate run 48135360811; the local checks on e7924ecf8 itself)
| # | Gate | Result |
|---|---|---|
| 1 | `npx tsc --noEmit` | PASS (CI gates job; and here on the merge a021fa6db) |
| 2 | the full suite, deploy.yml's 6 shards (759 files) | PASS: 855 / 896 / 805 / 816 / 881 / 716 = **4,969 tests**, 0 fail, 3 committed TODOs. Freeze 4's 4,961 + 8: 22 tests added and 14 replaced, every one in a file the two engine jobs changed (gaitNose, gaitDraw, gaitKeep, directLevel33, stageSheets), named test by test |
| 3 | `BASE_PATH=/Sloths-Adventure-/ npx vite build`, no asset over 4 MiB | PASS: largest file 2,814,618 B; index 802,847 B; cast 1,801,484 B |
| 4 | chunkcheck | PASS: 68 JS files, 22 at the start, every one under 3,994,304 B |
| 5 | `npm run build:store` | PASS: "no tracking, ads, collector, service worker or outside addresses" |
| 6 | artcheck | PASS (1027 images: freeze 4's 1014 + the 13 painted giant pieces) |
| 7 | knowncheck | PASS |
| 8 | clipcheck | PASS (83 known) |
| 9 | drawcheck | PASS in CI (17.8 of 45 min) and run alone here (48 of 48, 1142 s); 24 scenes incl. 3-3, upright and sideways. The painted giant's own drawing (body, legs, prints, wall) is among what it measured on 3-3 |
| 10 | roadmapcheck | PASS (507 open, 62 done) |
| 11 | timecheck | PASS |
| 12 | generalitycheck | PASS (26 literals, 26 known) |
| 13 | coveragecheck | PASS |
| 14 | kbdcheck | PASS |
| 15 | paintcheck, 3 parts | PASS (2218 / 2196 / 2096 builds) |
| 16 | the rolled tools tests and steps, 9 jobs (incl. tierBots, gaitBots, gaitLearn, **gaitBare (new: the true new-player bot)**, libstage in 3 parts, registrycheck, tipwalk, storyTipScan, teachFirstScan, buildcheck) | PASS: **560 tests** (freeze 4's 555 + gaitBare's 5: the expected count), 0 fail, 1 committed TODO |
| 17 | `seedlist --check`, every proven list incl. 1-1, 7 jobs | PASS; the slowest job 26.5 of 50 min; none within 20% of a limit |
| 18 | `lockall --layouts 16` vs main's lock | PASS: 3264 of 3264 builds, 101/102 identical, 3-3 only (on a021fa6db, the freeze's code but for the What's New date); vs freeze 4, only 3-3's giants (`gaits`) |
| 19 | gaitBare / gaitLearn / gaitBots, here on e7924ecf8 | PASS: 5/5 (3-3: 320 of 320 new-player runs clean), 3/3 (224 of 224 clean), 11/11 |
| 20 | sayspage 3-3 (Normal and Easy; default help, Tips and Skip tips; default and `all`) | PASS: every story line the stage lays, and every must (Dot's rule), came up on the card; 5 of 5 on each setting in the `all` run |
| 21 | test link build + smoke; the built page at 3-3, both settings, upright and sideways, with a walk to the giant | PASS: smoke OK; 0 page errors; the painted giant on screen (`REL-33B/stills/`) |
| 22 | validate.test + world1.test (pinned rolls; not in CI) | 50 tests, 12 fail: **the same 12 as main** 2c2a49d65 (inherited) |
| 23 | `npx tsx tools/validate/funcheck.ts` (World 1; not in CI) | **FAIL, inherited and identical to main**: "22 worse or new, 0 to lower or delete; 77 known". Every line matches main 2c2a49d65's. This release moves no World 1 build (the lock), so it changes nothing here. Old debt, carried since VAR-19 |

All the logs: `reference/qa-reports/REL-33B/` (`REPORT.md`, `ci-48135360811/` with every job's log, `final/` with the local checks,
`stills/`, `locks/`, `logs/`). Freeze 1-4's: `reference/qa-reports/REL-33/`.

## Google Play: PLAY-STORE-RULES §6
Freeze 1-4's table (main to d779ff6aa) stands; what freeze 5 adds (`git diff 115ed27b1 e7924ecf8 -- src`) is checked below. It touches no
file in `src/components/` or `App.tsx`, and its added lines hold no fetch, XHR, beacon, socket, URL, AudioContext, wake lock, visibility,
localStorage, sessionStorage or IndexedDB (a grep of the `+` lines: 0 hits) and no new sound call.
| # | Item | Proof / not checked, and why |
|---|---|---|
| 1 | Nothing under the bars, notch, camera hole or nav bar, both ways, foldable size | No new screen or menu in freeze 5 (no component change). clipcheck PASS on every menu, 412x915 and 915x412 (83 known, in run 48135360811). The 3-3 stills at 390x844 and 844x390 show nothing cut off (no notch or inset simulated in them) |
| 2 | Back does something sensible on the new screen | No new screen; Back's code is unchanged |
| 3 | Nothing new sent off the phone | build:store PASS ("no tracking, ads, collector, service worker or outside addresses"); 0 hits in the diff |
| 4 | Nothing loads from the web; airplane mode | The 13 new pictures ship inside the app: `giantArtData.ts` builds each address with `new URL('../assets/w3-33/…', import.meta.url)`, so the build emits them as its own files (12 in `dist/assets/`; the 3,918 B near hind leg is inlined into the `art-urls` chunk as base64, CHECKED byte for byte) and the deploy build has no outside address. **Not checked:** airplane mode on a real phone (no phone here) |
| 5 | Sound stops in the background; nothing keeps the phone awake | No new AudioContext, wake lock or visibility code; no new sound call (3-3 reuses slam, crumble, rock warning, landing) |
| 6 | Leaving and coming back (and rotating) keeps the place | No save or storage write added. 3-3 is a hand-made level, the same on every play. Both orientations were played and shot |
| 7 | No dead ends or placeholder screens in the store build | No new screen. The ending's dead end (stuck at the wall) is the bug this freeze fixes: the new-player bot finishes 320 of 320 |
| 8 | Saves survive everything | No save code touched. **NOT RUN:** the "kill it at the worst moment" check on a real phone (it needs a phone) |

## Rough spots, named
- **Pokey's last line can be missed by a fast player on Skip tips or Easy Help** (REPORTED by DIRECT-33S's played test and the lead;
  unchanged in freeze 5): "Standing still runs in the family." comes up about 7-13 s after it is said (sayspage on e7924ecf8: 12.4 s on
  Normal Tips), and a fast player on those settings can reach the shrine first. The cure is ENG-33N (the exit waits for the level's last
  story card): built, and held for the next release because it changes how six other stages feel at the door.
- **Dot's wall card stays up through the wait at the wall** (REPORTED by ENG-33R and ENG-33T; CHECKED in sayspage: "It's packed solid..."
  is on the card from 0.7 s to about 31 s after he reaches the wall). Sideways it covers the wall's top while the giant comes.
- **3-3's first screen, upright, is about 40% dark ground** below the floor (CHECKED, `REL-33B/stills/3-3-*-upright.jpg`). That is how
  the level frames upright, not a broken draw, but it is the first thing a phone player sees.
- **The dark hollow (x 5550-6250) hides most of the sleeping giant upright** (REPORTED by ENG-33T; level lighting; sideways shows it).
- **For Matt's eye:** the painted giant reads plainly as a big sloth the first time it walks into the light (`REL-33B/stills/3-3-normal-sideways-walk10s.jpg`),
  while the level's surprise is Dot's line at the end, "Pokey... it's a sloth." The art is the lead's cut set; this only names what a
  player sees first.
- **Fixed since freeze 4:** stuck at the wall (the ending fix) and the flat code-drawn giant (the painted giant).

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

https://claude.ai/code/session_01FhBbYMNy7q5jikd9JZpZsR
