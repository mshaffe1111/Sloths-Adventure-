# Release 0.10.12: World 4's first level, Out of the Gorge (4-1)

**0.10.11 is already merged (PR #87, `a0fed2e2a`); this PR carries only 0.10.12.** This branch holds main's tip `c34c423ba` (0.10.11 and PR #88), merged by hash; its code is freeze 2's exactly.

**Candidate:** `release-0.10.12`, frozen at `16c682c73432d762297cdfdae24fbe884f97b0e4` (FREEZE 2). Commits after it are report-only (`[skip ci]`), and main's tip `c34c423ba` merged by hash = `a70929554` (report files only: `git diff --stat 16c682c73 a70929554 -- . ':!reference'` is EMPTY).
Its full candidate run: **49576203929, success, 31 of 31 jobs**, with head_sha = that commit. Freeze 1 (`7b9eff36f`, run 49468104602: 29 of 31
jobs green) found two reds, each fixed at its root before freeze 2 (below).

## What's new for a player, in plain words
- **4-1, Out of the Gorge.** The ledge fell away: Pokey hangs from a vine over the white mist with Dot holding on to his claw, and climbs
  back up out of the gorge, pitch by pitch. Danger comes from above (loose rocks: grit falls first, and Dot tugs him under the overhang),
  never from a fall: under every climb lies the mist with a soft catch ledge, so a miss costs a little, never a life. One creep under a
  broken ledge's lip, hop gaps, one crumbling ledge, a horn far above, and the story told on the ledges in five panels; at the clear,
  the Leaf Glide card. (`src/game/direct/level41.ts`; World 4's pieces: `clawHold.ts`, `stagePanel.ts`, `gorgeArt.ts`, the horn in
  `src/audio/sfx.ts`; 4 painted pictures in `src/assets/w4-41/`.)
- **Where a low ledge meets a higher one, Pokey steps up; he no longer slips under it and falls** (ENG-FALL, `gen2/pipeline.ts`
  fallJoints, run on every finished stage: 1-1's finale was the worst; the lock moves 1-1, 3-1 and 4-6 by it).
- **The NEW SKILL! card's sign sits on its carved log and reads cleanly** (ENG-W4 1c, `SkillLearned.tsx` ClrRibbon): on 0.10.10 the old
  banner and the words sat side by side and ran over each other, upright and sideways.
- **What's New, 0.10.12, "Up out of the mist"** (the lead's words): "New stage: Out of the Gorge. I climb out of the mist with Dot
  hanging on my claw." / "Where a low ledge meets a higher one, I step up. I don't slip under it and fall." / "When I learn a new skill,
  its sign sits on a carved log and is easy to read."
- **Nothing else in the game moves.** The lock builds every stage, 16 layouts on both settings, against 0.10.11's own record: 3264 of
  3264 builds, **98 of 102 stages identical**; only 4-1 (the new level) and 1-1, 3-1, 4-6 (ENG-FALL's ledge splits) change; 3-9 is identical.

## Merged into this branch (by hash, never rebased)
release-0.10.11 FREEZE 3 `d0d425734` (= PR #87's tree) -> t-direct-41 `de0212a0e` by SQUASH (4-1 with the World 4 base, ENG-FALL,
ENG-CAM39 12-14 and 14b, ENG-W4 job 1; its history carries ~266 MiB of report pictures, not brought in) -> 57 report files over 1 MiB that
its tree brought back left out (each named in its folder's `STILLS-OFF-MAIN.md`) -> ENG-43A (t-eng-frond41) as its own change
`ae51d398c..243d75e68` (the lead's ruling: a `--no-ff` conflicted after the squash) -> What's New = freeze 1 `7b9eff36f` -> the title
`eb918b9fa` -> ENG-CAM39 job 18 `e4909c3c5` `--no-ff` = freeze 2 `16c682c73` -> main's tip `c34c423ba` by hash, [skip ci] = `a70929554` (report files only). No file over 1 MiB is added outside public/.

## Fixed on the candidate, at its root (freeze 1's reds; the lead's rulings)
| What | Found by | Fix |
|---|---|---|
| What's New's title 'Out of the gorge' was the stage's own name: it masks to "<name>" like 0.9.9's 'Down to the river' | CI 49468104602 test (2), playerText.test.ts:220 | the lead's words: 'Up out of the mist' (`eb918b9fa`) |
| rescueWait.test.ts pinned the OLD 4-1's seed-10 knot-pulley room; the hand-made 4-1 lays none (null rooms) | CI 49468104602 rolled (4), rescueWait.test.ts:16 | ENG-CAM39 job 18 (`e4909c3c5`): the test finds its puzzle room by what a stage lays |

## The checks (REPORT.md has every row with its log)
| Check | Counts line | Result |
|---|---|---|
| CI candidate run 49576203929 (freeze 2) | "completed success", 31 of 31 jobs (test 1-6, gates, drawcheck, slotcheck, paintcheck 0-2, rolledplan, rolled 1-10, seedplan, seedlists 1-7), 10:28-11:19 AM ET | success |
| CI suite, 6 shards | 891 / 963 / 1028 / 983 / 945 / 874 = **5,684** tests, 0 fail, 3 todo (the same three as 0.10.11); by name vs 0.10.11's 5,574: +114 / -4, all 118 in a test file this release changed | PASS |
| CI gates | tsc; "art check: 1095 images"; "chunkcheck: PASS"; knowncheck; generality 26/26 known; "coveragecheck: PASS"; "roadmap: 508 open, 62 done"; timecheck; clipcheck; kbdcheck | success |
| lock vs 0.10.11's own record (`e0b7ba89a`), 16 layouts x both settings | "98/102 stages unchanged": only 4-1, 1-1, 3-1, 4-6; 3-9 identical | EXIT 0 |
| registrycheck | PASS (9 hand-made levels' sheets, 3-2 ... 3-9, 4-1) | EXIT 0 |
| castBots 4-1 seeds 1-40, both settings, every tier | 360/360 to the shrine, 0 rescues, 0 under 100 s (a climb), quickest tier's median 114.7 s (adult Easy); 9 runs lost a life to a rock (child Normal) | EXIT 0 |
| castBots 1-1, 3-1, 4-6 seeds 1-12 (ENG-FALL moved them), beside main | 1-1's 7 rescues = main's own seeds; 3-1 rescued on every run on both trees; 4-6 out of time 51 main / 52 candidate | main's own (the lead's ruling) |
| castBots 3-9 seeds 1-12 | 108/108, 0 rescues | EXIT 0 |
| drawcheck alone | "played 48 of 48", "PASS (1058 s)" (4-1 among the gate's scenarios) | EXIT 0 |
| clipcheck; vite build + chunkcheck; build:store | "PASS (83 known)"; "chunkcheck: PASS"; "Store build check passed" | EXIT 0 |
| validate + world1 (not in CI, on its known list) | 41/50, the 9 ENG-CI named | known |
| page plays (fresh saves): 4-1 adult Normal upright, adult Normal sideways, kid Easy upright, middle Easy sideways | all four to the SHRINE (118-146 s), 0 lives lost, 0 rescues, 0 page errors, 0 console errors | EXIT 0 x4 |
| page play 1-1 adult Normal upright | SHRINE with 1 rescue at its opening climb: IDENTICAL on 0.10.11's code | main's own (the lead's ruling) |
| test page build + smoke | "test link: 430 files (limit 480, 50 free; largest file 7.8 MB, limit 13)", "429 new/changed, 0 removed"; "smoke: OK" (title, 1-1, 2-5: load 590-761 ms, 0 problems each) | EXIT 0 x2 at `a70929554` (the merge of main, code = freeze 2); NOT published (the lead publishes) |
| sayspage 4-1; seedlist 4-1, 4-6 | no closing giant; no seed list (a hand-made level; 4-6 has none) | CANNOT RUN, not a pass; the page plays and registrycheck stand in |

## Found, not shipped as a fault (the lead's rulings)
- **4-6** (castBots s1-12 beside main): out of time 51 / 52 at its 1200 s cap; on the candidate adult Easy s1 (fall-backs at x782, x1668,
  x2403), kid Easy s8 and kid Normal s12 (the pinwheel-lift puzzle at x2320-2706) went from the shrine to out of time, and child Easy and
  middle Easy one each the other way. "About even", as ENG-FALL read it on s1-40.
- **3-1**: every bot run is rescued at its tower on main too. **1-1** castBots: the 7 rescues are main's own seeds.
- **1-1 page play** (adult Normal upright, layout 1): the page bot sticks at 1-1's opening climb (x447) and is put past; identical on
  0.10.11's code `a0fed2e2a`, and 1-1 Normal layout 1 is unchanged in the lock.

## Google Play: PLAY-STORE-RULES §6
What 0.10.12 changes in the app (`git diff d0d425734 16c682c73 -- src`, 101 files, `final/playstore-scan-16c682c73.txt`): one stage and
its pieces, 4 painted pictures (`src/assets/w4-41`, bundled), one synthesized sound (the horn, on the game's own sound core), the skill
card's heading, the in-stage story panel (`StagePanel.tsx`). A grep of the added lines for fetch, XHR, beacon, socket, http(s) address,
wake lock, visibility, back/history, indexedDB, localStorage, AudioContext, navigator: **0 hits** (over main too).
| # | Item | Proof / not checked, and why |
|---|---|---|
| 1 | Nothing under the bars, notch, camera hole or nav bar, both ways | clipcheck "PASS (83 known)" here; the page plays' stills at 390x844 and 844x390 |
| 2 | Back does something sensible | No new menu screen; no back/history code added (0 hits) |
| 3 | Nothing new sent off the phone | build:store "Store build check passed" EXIT 0; 0 hits in the diff |
| 4 | Nothing loads from the web; airplane mode | The new pictures are in the bundle; no new address. **Not checked:** airplane mode on a real phone (no phone here) |
| 5 | Sound stops in the background; nothing keeps the phone awake | The horn plays through the existing sound core (no new AudioContext, 0 hits); no wake lock |
| 6 | Leaving and coming back (and rotating) keeps the place | No save code changed (0 storage hits); 4-1 played to the shrine upright and sideways on the page |
| 7 | No dead ends or placeholder screens | Every 4-1 page play and all 360 4-1 bot runs reached the shrine |
| 8 | Saves survive everything | **NOT RUN:** the "kill it at the worst moment" check needs a real phone |
