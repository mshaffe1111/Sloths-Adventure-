# Release 0.10.8: 3-3 for a quick player (no giant stretch can be skipped; one who keeps still is never stepped on)

**Candidate:** `release-0.10.8` @ `1dd2e361cdc66ea4e3939df3c08ff04f6932093f` (the frozen head). Commits after it on the branch are report-only
(`reference/qa-reports/REL-0108`, `[skip ci]`). Its full candidate run, **48218200099, is success: 29 of 29 jobs**, with head_sha = that commit.

0.10.7 (PR #83) shipped 3-3, Footprints in a Circle, with one rough spot named in its PR: a quick player could run under the giant and on
ahead of it, out of its sight where it hears nothing, and was through two of its stretches (the rhythm stretch and the under stretch)
before the next body of the creature was even up. He reached the shrine in 88 s; every stage must take at least 2 minutes. 0.10.8 fixes
that (ENG-33V) and nothing else.

## What changed, in plain words
- **He stays behind it.** On 3-3, when the huge thing in the dark walks the way Pokey is going, he can no longer walk through it or run on
  ahead: he stops a pace behind its back foot that is on the ground, against its leg, and goes on as its feet go on. When it walks, he
  walks after it; when it stops, he is stopped behind it. Over its back (a ledge higher than it is tall), after a put-back or a respawn,
  and once it is at the end of its path, the way is open. A closing and a body walking in out of the dark never hold him.
  (`gait.ts` `behindOf`, `pieces/gaitPiece.ts` `keepBehind`.)
- **One who keeps still is never stepped on.** When a body walks TOWARD him and he kept still through its last stop (it heard nothing),
  the foot it is about to put down where he is holds up high (95% of its lift) while he walks on under it, and comes down once he is
  clear. If he stops dead under it, it waits a step's time at most, then comes down (no wait without end). If he froze under its last
  foot just as it stopped to listen, it stops with that foot held up, and the foot finishes its step when it walks again. Moving in a
  stop is punished exactly as before (stamp, put back). (`gait.ts` the walk case, `towardHim`, `obeyed`, `HOLD_U`; drawn held high in
  `gaitDraw.ts`.)
- **The new-player bot plays the stage as before.** Its walk off a footprint between goes is honest now: it steps off only while it can
  still be at rest before the listen (`tools/inspect/firsttimer.ts`; a tool, not the game).
- **What's New, 0.10.8, "Right behind it"** (dated 2026-12-08; the lead's words, word for word): "In Footprints in a Circle, I stay right
  behind the huge thing in the dark." / "When it walks, I walk behind it. When it stops, I wait by its back foot." / "If it walks my way and
  I kept still, it holds its foot up high so I can walk under." Each line checked against the code by file:line (REPORT).
- **Nothing else in the game changes.** The lock compares every stage, 16 layouts on both settings, against main: 3264 of 3264 builds,
  **102 of 102 stages identical** (the two lock files are byte-identical). ENG-33V changes how the giant moves while you play, not any layout.

## Merged into this branch (--no-ff, by hash, never rebased)
- origin/main `bdd0b7720` (0.10.7, PR #83): the base
- **`t-eng-33v` `e188e6801` (merge `b9acccd60`): ENG-33V**, last code commit `be48b34d0`; after it the report only. No conflicts; the
  merged tree is `e188e6801`'s exactly (`git diff --name-only b9acccd60 e188e6801` empty).
- Version 0.10.8 and What's New (`1dd2e361c`, the frozen head).

## The gate, on 1dd2e361c (candidate run 48218200099; the local checks on 1dd2e361c itself)
| # | Gate | Result |
|---|---|---|
| 1 | `npx tsc --noEmit` | PASS (CI gates job; and here on the merge, EXIT 0) |
| 2 | the full suite, deploy.yml's 6 shards | PASS: 855 / 898 / 805 / 816 / 885 / 718 = **4,977 tests**, 0 fail, 3 committed TODOs (as before). 0.10.7's 4,975 + 2, both ENG-33V's new tests in `gait.test.ts` (:443, :472), named test by test |
| 3 | `BASE_PATH=/Sloths-Adventure-/ npx vite build`, no asset over 4 MiB | PASS: largest file 2,814,618 B; index 803,837 B (0.10.7: 802,851); cast 1,801,484 B |
| 4 | chunkcheck | PASS: 68 JS files, 22 at the start, every one under 3,994,304 B |
| 5 | `npm run build:store` | PASS: "no tracking, ads, collector, service worker or outside addresses" |
| 6 | artcheck | PASS (1027 images; no picture added) |
| 7 | knowncheck | PASS |
| 8 | clipcheck | PASS (83 known) |
| 9 | drawcheck | PASS in CI (19.6 of 45 min; 1083 s) and run alone here (48 of 48, 1016 s; 0.10.7: 1006 s). On 3-3, both ways, the giant's draw sites are the same 23 as 0.10.7: the foot held high is a pose, not a new canvas call |
| 10 | roadmapcheck | PASS (507 open, 62 done) |
| 11 | timecheck | PASS |
| 12 | generalitycheck | PASS (91 engine files, 26 literals, 26 known) |
| 13 | coveragecheck | PASS |
| 14 | kbdcheck | PASS |
| 15 | paintcheck, 3 parts | PASS (2218 / 2196 / 2096 builds) |
| 16 | the rolled tools tests and steps, 9 jobs (incl. tierBots, gaitBots, gaitLearn, gaitBare, libstage in 3 parts, registrycheck, tipwalk, storyTipScan, teachFirstScan, buildcheck) | PASS: **564 tests** (0.10.7's 561 + ENG-33V's 3 in `gaitBare.test.ts`: the quick bare player, a thumb held down, one who obeys is never trod), 0 fail, 1 committed TODO |
| 17 | `seedlist --check`, every proven list incl. 1-1, 7 jobs | PASS; the slowest job 23.0 of 50 min; none within 20% of a limit |
| 18 | `lockall --layouts 16` vs main | PASS: 3264 of 3264 builds, **102/102 identical**; the two lock files byte-identical |
| 19 | registrycheck, here | PASS (18 stages, 173 s) |
| 20 | gaitBare / gaitBots + gaitLearn, here on 1dd2e361c | PASS: 8/8 (3-3 bare: 320 of 320 clean, longest stuck 0.0 s; seeds 1-4: feet on one who obeyed, from a giant walking toward him: 0), 15/15 (careful player 3-3: 64 of 64 clean; new player: 224 of 224 clean, 0 put-backs) |
| 21 | sayspage 3-3 (Normal and Easy; default help, Tips and Skip tips; default and `all`) | PASS: every story line the stage lays, and every must (Dot's rule), came up on the card; 5 of 5 in each of the 6 `all` runs |
| 22 | test link build + smoke; the quick bare player (`bare33.mjs`) and the lead's careful player (`play33b.mjs`) on the built page, Normal and Easy, upright and sideways | PASS: 418 files, smoke OK; bare33 all four to the exit in 163-166 s (0.10.7: 88 s), 0 hits, 0 deaths, 0 feet on him, 0 page errors, and the 2nd and 3rd bodies walk while he is on their stretches; play33b all four to the exit in 179.7-188.5 s, 0 hits, 0 deaths, 0 put-backs, 0 feet on him, 0 page errors |
| 23 | validate.test + world1.test (pinned rolls; not in CI) | 50 tests, 12 fail: **the same 12 as 0.10.7** (inherited) |
| 24 | funcheck (World 1; not in CI) | NOT RUN: no World 1 build moved (the lock), and ENG-33V touches only the giant; 0.10.7's inherited FAIL stands as it was |

CI time caps (release.md 4b): no job within 20% of its limit (gates 20.6 of 30 min; seedlists 23.0 of 50; drawcheck 19.6 of 45).

All the logs: `reference/qa-reports/REL-0108/` (`REPORT.md`, `ci-48218200099/` with every job's log, `final/` with the local checks,
`stills/`, `locks/`, `logs/`).

## Google Play: PLAY-STORE-RULES §6
What 0.10.8 changes (`git diff bdd0b7720 1dd2e361c`: gait.ts, gaitDraw.ts, pieces/gaitPiece.ts, whatsNew.ts, package.json, a bot tool and
five tests) touches no file in `src/components/` or `App.tsx`, adds no picture or sound file, and its added lines hold no fetch, XHR, beacon,
socket, URL, AudioContext, wake lock, visibility, localStorage, sessionStorage or IndexedDB and no sound call (a grep of the `+` lines: 0
hits; `REL-0108/final/playstore-diff-1dd2e361c.txt`).
| # | Item | Proof / not checked, and why |
|---|---|---|
| 1 | Nothing under the bars, notch, camera hole or nav bar, both ways, foldable size | No new screen or menu (no component change). clipcheck PASS in run 48218200099. The 3-3 stills at 390x844 and 844x390 show nothing cut off (no notch or inset simulated in them) |
| 2 | Back does something sensible on the new screen | No new screen; Back's code is unchanged |
| 3 | Nothing new sent off the phone | build:store PASS; 0 hits in the diff |
| 4 | Nothing loads from the web; airplane mode | No new file or address. **Not checked:** airplane mode on a real phone (no phone here) |
| 5 | Sound stops in the background; nothing keeps the phone awake | No new AudioContext, wake lock or visibility code; no sound call added |
| 6 | Leaving and coming back (and rotating) keeps the place | No save or storage write added. Both orientations played to the exit on the built page |
| 7 | No dead ends or placeholder screens in the store build | No new screen. The way is never held for good: the hold lifts at the end of its path, and the foot held up waits a step's time at most; every bot run and page play reached the exit |
| 8 | Saves survive everything | No save code touched. **NOT RUN:** the "kill it at the worst moment" check on a real phone (it needs a phone) |

## Rough spots, named
- **Upright, while Pokey follows behind it, only its back half is on the screen** and its head is off to the right (CHECKED in the stills,
  `REL-0108/stills/bare33-*-upright-*.jpg`). The snowflake sign over Pokey is what tells him it stopped. The upright framing was outside ENG-33V's job.
- **At the closing stand, Easy upright, Dot's hummingbird sits on Pokey's head** while he stands under its nose (CHECKED in
  `REL-0108/stills/play33b-easy-upright-closing-stand.jpg`). The closing is not changed by this release; 0.10.7's still of the same stand
  (`REL-33C/stills/3-3-easy-upright-closing-stand.jpg`) has her hovering beside him, so this is one moment of her flight, not new.
- **Unchanged from 0.10.7** (not touched by this release): Dot's wall card covers the giant's head at the closing, sideways; Pokey's last line
  ("Standing still runs in the family.") comes up 6.8-12.3 s after it is said (sayspage on 1dd2e361c, as on 0.10.7) and a fast player on Skip tips or Easy Help can reach the shrine
  first; the dark hollow upright is near-black until the glowworms wake.

## After the merge
1. Three runs on the merge commit must pass: "Publish game to the gh-pages branch" (deploy.yml: 6 test shards plus gates.yml, then
   publish), "pages build and deployment", and "Build Sloths Adventure Android APK".
2. The APK doesn't wait for the tests: check that the site deployed AND that "Sloths Adventure v0.10.8 (<the merge day>)" is on
   the Releases page.
3. The live title shows 0.10.8, the testers' `?fresh=1#ctest` link opens the new build, and 3-3 plays on the live site. Matt taps
   Refresh on his phone (the PWA keeps the old copy until a reload).
4. Rebuild Matt's test link from the merge commit, so it and the live site are the same build.
5. Every live line takes main the same day (release.md 8): each `t-eng-*` / `t-kit-*` line active in the last 7 days must hold the new main.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01FhBbYM9yXW1Rb9Xrv4ttZR
