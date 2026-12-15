# Release 0.10.11: World 3's last level, Everyone Who Hurried (3-9)

**Candidate:** `release-0.10.11` @ `d0d425734efbf3cc346c3a031dcd0acef5b8f7d6` (FREEZE 3: freeze 2 + the pup fix). Commits after it on the branch are
report-only (`reference/qa-reports/REL-1213`, `[skip ci]`). Its candidate run: **49460573502** (head_sha = that commit; at 12:22 AM ET 12-15:
22 of 31 jobs success, 0 red, the rest running: CHECK it reads `completed success` before this PR is opened). Freeze 2 (`e0b7ba89a`, run
49394878716: success, 31 of 31) is the same code less the pup fix. Freeze 1 (`7e4cb3b59`, run 49367300156: 26 of 31 jobs green) and the local
checks found ten reds, each fixed at its root before freeze 2 (below).

**Built on 0.10.10** (main `db2b3351a`, PR #86). It carries no other release.

## What's new for a player, in plain words
- **3-9, Everyone Who Hurried.** Every animal in the dark is running the other way, and each one wants something. Pokey helps each with a
  move of his own: he hangs on the empty hook beside a lonely fruit bat until it copies him; he carries a pangolin's pup down from its bank
  to its mother; he walks slowly so a blind salamander can follow his footsteps home past the sleepy spores, and leads its sibling across a
  stranger's rolling lane; he climbs back up and sits beside a scared jaguar cub until it calms (it wears a collar: "He's only little").
  Nothing is beaten, only helped. Then his friends come back for him up the chimney, and he walks on into the dark the others are leaving.
  **The pup is easy to find:** it glows until Pokey picks it up, an arrow at the screen's edge points to it while it is off screen, and it is
  drawn bigger (ENG-CAM39 job 16, `edgeMarker.ts`, after Matt could not find it on 12-14).
  (`src/game/direct/level39.ts`; the want kit `src/game/wants/`, `wantPlay.ts`; `lead.ts`, `parade.ts`, `friends.ts`; 19 painted pictures
  in `src/assets/w3-39/`.)
- **Walking off a ledge's end no longer pulls him back onto it** (ENG-LIP, `engine.ts` lipL/lipR): the step-help hoist used to put him back
  on a ledge he was walking off, every other frame (ENG-LIP traced bot runs on live 1-1 and 2-1 that leaned on it).
- **World 4's falling rocks never read past their frame list** (ENG-W4GRIT, `w4Grit.ts` gritOf): a rock that had not fallen yet threw an
  error every frame it was in view (the frame guard caught it; on a test toy a sideways screen froze); a scan of every World 4 stage
  found none in its opening view.
- **What's New, 0.10.11, "Everyone wants something"** (the lead's word, 1:51 PM ET 12-14; each line checked against the code, REPORT):
  "New stage: Everyone Who Hurried. Every animal wants something, and I help." / "I hang by a lonely bat, carry a pup to its mum, and walk
  slow for one who can't see." / "When I walk off the end of a ledge, I step down. I don't get pulled back up."
- **Nothing else in the game moves.** The lock builds every stage, 16 layouts on both settings, against 0.10.10: 3264 of 3264 builds,
  **101 of 102 stages identical**; only 3-9 changes.

## Merged into this branch (by hash, never rebased)
`9649a7bfd` ENG-CI (--no-ff: 14 test files onto CI's test line; the "no workflow runs it" list down to 2, validate and world1) ->
`4f2b1f74e` ENG-W4GRIT (--no-ff) -> t-direct-39 `7d034fe98` by SQUASH (3-9 with ENG-39A/B/C, ENG-LIP, ENG-BAT, ENG-CAM39 1-10; its
history is not brought in) -> What's New = freeze 1 -> DIRECT-39's change since `7d034fe98` to `303b8e1ed` -> ENG-CAM39's change since
`7d034fe98` to `5f75e81d8` = freeze 2. One conflict (stageSheets.ts '3-9'), ruled by the lead: route39's row. 30 report stills over 1 MiB in
t-direct-39's tree are left out (each named in its folder's `STILLS-OFF-MAIN.md`); no file over 1 MiB is added outside public/.

## Fixed on the candidate, at its root (freeze 1's reds; the lead's rulings)
| What | Found by | Fix |
|---|---|---|
| groundwork's count and thread's 'what it lays' did not know 3-9 | CI 49367300156 test (2) | DIRECT-39 `b0b5e3613`: 3-9 registered in both tests |
| 3-9's quick-player clock 97 s (needs 120): the route model walked through every want's wall | CI test (2) rollGuard | ENG-CAM39 11: `wantTime.ts`, the least each want's own test holds him (97 -> 130 s) |
| the pangolin mum had no meter-coverage row | CI gates coveragecheck | ENG-CAM39 11b: its row |
| a 6,030 px stretch of 3-9 with no petal | CI test (5) petals | DIRECT-39 job 5: petals in 3-9's data |
| ringKillsCounted pinned to the OLD 3-9's ring | CI test (5) | ENG-CAM39 11d: the test builds its fixture from the ring plan |
| two bot runs went over a rim at x 19250 with its landing dark | castBots 3-9 s1-40 | DIRECT-39 job 5: a glow pool under the lit ledge's rim, in data |
| Pokey's "Meeca said be kind to them." 768-972 px late on the page | the page plays' lines traces | DIRECT-39 job 5: his reply laid where the cub's walk ends (x 15800), in data |
| zones.test did not read a hand-made level's own spore puffs | CI test (3) | ENG-CAM39 11c: the reader reads every zone kind a direct level lays |
| 3-9's preload asked for 'foe:pangolinMum', which no sprite sheet has; its painted creatures were not preloaded | CI test (6) stageSheets | ENG-CAM39 11e: preload keys 'w39' and 'friends', read from what a stage lays |

## The checks (REPORT.md has every row with its log; on freeze 3 `d0d425734` unless the row says freeze 2)
| Check | Counts line | Result |
|---|---|---|
| CI candidate run 49460573502 (freeze 3) | at 12:22 AM: 22 of 31 jobs success, 0 red (test 1-6, gates, drawcheck, slotcheck, paintcheck 0-2, rolledplan, seedplan); rolled and seedlists running | RUNNING: check before the PR |
| CI candidate run 49394878716 (freeze 2, the same code less the pup fix) | "completed success", 31 of 31 jobs | success |
| CI suite, 6 shards (freeze 3) | 859 / 904 / 1087 / 796 / 913 / 1018 = **5,577** tests, 0 fail, 3 todo (the same three as 0.10.10); by name vs 0.10.10's 5,374: +204 / -1 (freeze 2's +201 / -1, all 202 located, plus the pup fix's 3 in wantThing.test.ts) | PASS |
| CI gates (freeze 3: success) | tsc; "art check: 1091 images"; "chunkcheck: PASS"; knowncheck PASS; generality 26/26 known; "coveragecheck: PASS"; "roadmap: 508 open, 62 done"; timecheck PASS; clipcheck "PASS (83 known)"; kbdcheck PASS | success |
| lock vs 0.10.10 (main `db2b3351a`), 16 layouts x both settings | "101/102 stages unchanged", only 3-9; vs freeze 2: 102/102 identical (the pup fix moves no layout) | EXIT 0 |
| registrycheck | PASS (8 hand-made levels' sheets, 3-2 ... 3-9) | EXIT 0 |
| castBots 3-9 seeds 1-40, both settings, every tier | 360/360 to the shrine, 0 rescues, 0 under 120 s, 0 unlit; 3 runs lost a life to the pangolin mum's roll; row for row identical to freeze 2 | EXIT 0 |
| castBots 2-1, 2-7 seeds 1-12 (ENG-LIP moved them) | 216/216 to the shrine, 0 rescues; identical to freeze 2 | EXIT 0 |
| drawcheck alone + 3-9 | "played 48 of 48", "PASS (1180 s)"; 3-9 "PASS (70 s)" | EXIT 0 |
| clipcheck; vite build + chunkcheck; build:store | "PASS (83 known)"; "chunkcheck: PASS"; "Store build check passed" | EXIT 0 |
| validate + world1 (not in CI, on its known list) | 41/50, the 9 ENG-CI named (route rules, World 1 level findings) | known |
| page plays (fresh saves): adult Normal upright, adult Normal sideways, kid Easy upright, middle Easy sideways | all four to the SHRINE (170.6-200.5 s), 0 lives lost, 0 rescues, 0 page errors, 0 console errors; lines traces BAR PASS x4 | EXIT 0 x4 |
| the pup, on the page (ENG-CAM39 job 16's measures, upright and sideways) | by the mum: an edge marker points at it; on the bank: it glows; carried: on screen. The same as job 16's green in all 6 moments, 0 errors | EXIT 0 |
| test page build + smoke | "428 new/changed, 0 removed"; "smoke: OK" | EXIT 0; not published (the lead publishes) |
| sayspage 3-9; seedlist 3-9 | no closing giant; no seed list (a hand-made level) | CANNOT RUN, not a pass; the page traces and registrycheck stand in |

## Google Play: PLAY-STORE-RULES §6
What 0.10.11 changes in the app (`git diff db2b3351a e0b7ba89a -- src`, 114 files, `final/playstore-scan-e0b7ba89a.txt`; freeze 3 adds the pup fix's
6 files, draw code only: a glow, an edge marker, a bigger picture): one stage and its pieces, 19 painted pictures (`src/assets/w3-39`, bundled), Dot's card logic (`DotGuide.tsx`), one `App.tsx` line (a lesson's place).
A grep of the added lines for fetch, XHR, beacon, socket, http(s) address, wake lock, visibility, back/history, indexedDB, localStorage,
AudioContext, navigator: **0 hits**.
| # | Item | Proof / not checked, and why |
|---|---|---|
| 1 | Nothing under the bars, notch, camera hole or nav bar, both ways, foldable size | No new screen or menu. clipcheck "PASS (83 known)" here and in CI. The page plays' stills at 390x844 and 844x390 |
| 2 | Back does something sensible | No new screen; no back/history code added (0 hits) |
| 3 | Nothing new sent off the phone | build:store "Store build check passed" EXIT 0; 0 hits in the diff |
| 4 | Nothing loads from the web; airplane mode | The new pictures are in the bundle; no new address. **Not checked:** airplane mode on a real phone (no phone here) |
| 5 | Sound stops in the background; nothing keeps the phone awake | No sound code changed (0 AudioContext hits; no file under src/audio); no wake lock |
| 6 | Leaving and coming back (and rotating) keeps the place | No save code changed (0 storage hits); 3-9 played to the shrine upright and sideways on the page |
| 7 | No dead ends or placeholder screens | No new screen. Every 3-9 page play and all 360 bot runs reached the shrine |
| 8 | Saves survive everything | **NOT RUN:** the "kill it at the worst moment" check needs a real phone |

## Found, not shipped as a fault
- **3-9's lives:** 3 of 360 bot runs lose one life to the pangolin mum's roll (child Easy seed 10, middle Easy seeds 2 and 7); every run
  reaches the shrine.
- **validate + world1** (on the known list, not in CI): the route rules ENG-ROUTE owns (after this release) and World 1's level findings.

## Rough spots, named
- **3-9 is a dark cave by design**; Pokey reads small in it upright.
- **sayspage cannot play 3-9** (it plays only a stage whose last giant is a closing); the page plays' line traces stand in.
- **Play Store items 4 and 8** need a real phone: NOT RUN.

## After the merge
The three runs on the merge commit (publish, pages, APK); the live title shows 0.10.11; the testers' #ctest link opens it; the APK on
Releases. Matt's test link rebuilt from the merge commit.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01FhBbYKGMhEiSFyTNh8tAy5
