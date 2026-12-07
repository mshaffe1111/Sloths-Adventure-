# Release 0.10.7: a new World 3 stage, Footprints in a Circle (3-3)

**Candidate:** `release-0.10.7` @ `d779ff6aad8e10764294328e8002bafc1ed54a4a` (the frozen head, freeze 4). Commits after it on the branch are report-only
(`reference/qa-reports/REL-33`). Its full candidate run, **47908108529, is success: 29 of 29 jobs**, with head_sha = that commit. 0.10.7 was held at 12:59 PM: Matt could not get past the start of 3-3 on
his phone (a new player holding right was put back every 2 s). Freeze 4 adds the fix, ENG-33Q.

## What changed, in plain words
- **New stage 3-3, Footprints in a Circle.** Something huge walks in the dark. On the ledge, before the drop, Dot says the rule in Matt's
  words, on every setting: "When it walks, we walk. When it stops, we freeze." Pokey follows its footprints. When it stops to listen, a
  snowflake sign shows over his head. If it hears him it stamps, and he is put back on an earlier footprint, with no heart lost. After his
  2nd put-back on a stretch, and every 3rd after, the rule is said again. It keeps to him: if it gets ahead and out of his view, it stands and
  waits until he catches up, and it only hears him while its body is in his view. Little cave frogs live in its prints, and glowworm threads swing when it
  walks. At the end it comes up behind him and stands over him, and its last stamp breaks the packed mud wall. Dot then says what it really
  was (the level's surprise, so it's left out of What's New).
- **What's New, 0.10.7, "Something huge in the dark":** "New stage: Footprints in a Circle. Something huge is walking in the dark." / "I
  follow its footprints. When it walks, I walk. When it stops to listen, I hold still." / "If it hears me, it stamps, and I land back on
  an old footprint. No hearts lost." / "Little cave frogs hop along in its footprints and freeze when it stops." / "Its last big stamp
  breaks the mud wall, and the way out opens." Each claim was checked against the code by file and line (`logs/whatsnew-checks.txt`).
- **Nothing else in the game changes.** The lock compares every stage, 16 layouts on both settings, against main: 3264 of 3264 builds,
  **101 of 102 stages identical; only 3-3 moved.**
- **Behind the scenes (no player sees these):** CI's long tools test job now runs as a planned matrix of 9 jobs instead of one runner
  (the CI split). drawcheck's time cap went from 30 to 45 minutes, because it took 23.9 minutes once on a slow runner and the deploy runs
  that same job. No check got looser: only the time it is allowed to take changed.

## Merged into this branch (each --no-ff, by hash, never rebased)
- origin/main `2c2a49d65` (0.10.6, PR #82): the base
- `t-eng-split31` `ab163dea3`: the CI split
- `t-direct-33s` `289a5417c`: 3-3 and its pieces. It holds `t-eng-33k` `89f81a1e3`, the giant's frozen pieces (CHECKED with merge-base).
  Its one conflict, gates.yml, was resolved by taking the split's file and adding `tools/inspect/gaitBots.test.ts` as one rolled unit
- `t-direct-33s` `22a53e4ba`: one petal in 3-3 moved from 11950 to 12200. The full set caught a gap too long for petals.test.
- Version 0.10.7 and What's New, then the drawcheck cap (30 -> 45)
- `t-eng-33q` `29b63409f` (ENG-33Q, built on this branch at ad36ad591; no conflicts): the giant keeps to him, hears only what is on his
  screen, shows the sign over him, and has its rule said again on put-backs; 3-3 has Dot say the rule (Matt's pick, 12:56 PM) instead of
  the threads line; the new tests gaitKeep (src) and gaitLearn (a rolled unit, 2 min). The fix for Matt's 3-3 start
- NOT merged: ENG-33N (a story line never lost at the exit). It changes how six shipped stages feel at the door, so it waits for Matt.

## The gate, on d779ff6aa (candidate run 47908108529; the local checks on d779ff6aa itself)
| # | Gate | Result |
|---|---|---|
| 1 | `npx tsc --noEmit` | PASS |
| 2 | the full suite, deploy.yml's 6 shards | PASS: 855 / 894 / 805 / 816 / 880 / 711 = 4,961 tests, 0 fail, 3 committed TODOs (4,952 before ENG-33Q + its gaitKeep's 9 = 4,961: the expected count) |
| 3 | `BASE_PATH=/Sloths-Adventure-/ npx vite build`, no asset over 4 MiB | PASS: largest file 2,814,618 B; index 802,238 B |
| 4 | chunkcheck | PASS: 68 JS files, 22 at the start, every one under 3,994,304 B |
| 5 | `npm run build:store` | PASS: "no tracking, ads, collector, service worker or outside addresses" |
| 6 | artcheck | PASS (1014 images) |
| 7 | knowncheck | PASS |
| 8 | clipcheck | PASS (83 known) |
| 9 | drawcheck | PASS, 17.8 of 45 min (24 scenes incl. 3-3, upright and sideways) |
| 10 | roadmapcheck | PASS |
| 11 | timecheck | PASS |
| 12 | generalitycheck | PASS (26 literals, 26 known) |
| 13 | coveragecheck | PASS |
| 14 | kbdcheck | PASS |
| 15 | paintcheck, 3 parts | PASS (2218 / 2196 / 2096 builds) |
| 16 | the rolled tools tests and steps, 9 jobs (65 units incl. tierBots, gaitBots, gaitLearn, libstage in 3 parts, registrycheck, tipwalk, storyTipScan, teachFirstScan, buildcheck) | PASS: 555 tests, 0 fail, 1 committed TODO (552 before + gaitLearn's 3: the expected count) |
| 17 | `seedlist --check`, every proven list incl. 1-1, 7 jobs | PASS; the slowest job 27.1 of 50 min |
| 18 | `lockall --layouts 16` vs main's lock | PASS: 101/102 identical, 3-3 only (on 6dfabdca6, the freeze's code); vs freeze 3, only 3-3 `gaits` and `proto.hints` |
| 19 | sayspage 3-3 (Normal and Easy, Tips and Skip tips; default and `all`) | PASS: every story line the stage lays, and every must (Dot's rule), came up on the card; 5 of 5 on each setting in the `all` run |
| 20 | test link build + smoke; the built page at 3-3, both settings, upright and sideways | PASS: smoke OK; 0 page errors |
| 21 | `npx tsx tools/validate/funcheck.ts` (World 1; not in CI) | **FAIL, inherited and identical to main**: "22 worse or new, 0 to lower or delete; 77 known". main 2c2a49d65 prints the same lines (`diff`: identical, re-run on d779ff6aa). This release moves no World 1 build (the lock), so it changes nothing here. Old debt, carried since VAR-19 |

All the logs: `reference/qa-reports/REL-33/` (`REPORT.md`, `ci-47908108529/` with every job's log, `refreeze4/` with the local checks and stills, `logs/`).

## Google Play: PLAY-STORE-RULES §6
| # | Item | Proof / not checked, and why |
|---|---|---|
| 1 | Nothing under the bars, notch, camera hole or nav bar, both ways, foldable size | No new screen or menu (App.tsx adds only the dev-only `?fixture=` thread route; DotGuide.tsx passes one flag). clipcheck PASS on every menu, 412x915 and 915x412. The 3-3 stills at 390x844 and 844x390 show nothing cut off (no notch or inset simulated in them) |
| 2 | Back does something sensible on the new screen | No new screen; Back's code is unchanged |
| 3 | Nothing new sent off the phone | build:store PASS; no new fetch, XHR, beacon, socket or URL in the diff |
| 4 | Nothing loads from the web; airplane mode | No new remote load in the diff; build:store found no outside address. **Not checked:** airplane mode on a real phone (no phone here) |
| 5 | Sound stops in the background; nothing keeps the phone awake | No new AudioContext, wake lock or visibility code; 3-3's sounds reuse existing ones (slam, crumble, rock warning, landing) |
| 6 | Leaving and coming back (and rotating) keeps the place | No save or storage write added. 3-3 is a hand-made level, the same on every play. Both orientations were played and shot |
| 7 | No dead ends or placeholder screens in the store build | The new fixture route is dev-only, like the chase/wheel/home ones; clipcheck walks every menu |
| 8 | Saves survive everything | No save code touched. **NOT RUN:** the "kill it at the worst moment" check on a real phone (it needs a phone) |

## Rough spots, named
- **Pokey's last line can be missed by a fast player on Skip tips or Easy Help** (REPORTED by DIRECT-33S's played test and the lead):
  "Standing still runs in the family." comes up about 7-13 s after it is said, and a fast player on those settings reaches the shrine
  first (by 0.4-2.1 s). On default Tips on Normal it is always up in time. The cure is ENG-33N (the exit waits for the level's last story
  card). It is built, and waits for the next release because it changes how six other stages feel at the door.
- **3-3's first screen, upright, is about 40% dark ground** below the floor (CHECKED, `stills/3-3-*-upright.jpg`). That is how the
  level frames upright, not a broken draw, but it is the first thing a phone player sees.
- **The giant is flat until its painted art arrives**: the giant, its prints, the mark, the wall and the rubble are still code-drawn
  stand-ins (REPORTED by DIRECT-33S's report).

## After the merge
1. Three runs on the merge commit must pass: "Publish game to the gh-pages branch" (deploy.yml: 6 test shards plus gates.yml, with
   drawcheck now capped at 45 min, then publish), "pages build and deployment", and "Build Sloths Adventure Android APK".
2. The APK doesn't wait for the tests: check that the site deployed AND that "Sloths Adventure v0.10.7 (<the merge day>)" is on
   the Releases page.
3. The live title shows 0.10.7, the testers' `?fresh=1#ctest` link opens the new build, and 3-3 plays on the live site. Matt taps
   Refresh on his phone (the PWA keeps the old copy until a reload).
4. Rebuild Matt's test link from the merge commit, so it and the live site are the same build.
5. Every live line takes main the same day (release.md 8): each `t-eng-*` / `t-kit-*` line active in the last 7 days must hold the new main.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01FhBbYNsnVYeNjsit3kqNV4
