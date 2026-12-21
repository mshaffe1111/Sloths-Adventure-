# Release 0.10.16: World 4's eighth level, Her Cliff, Floor by Floor (4-8), and Dot's queue

**Candidate:** `release-0.10.16`, frozen at **FREEZE 2 `311950c38fdcaecd6ca55cbc0e52d6c231f30d21`** (12-20). Commits after it are report-only
(`[skip ci]`). Its full candidate run: **50673011713, "completed success", 31 of 31 jobs** (head_sha 311950c38, 3:00 PM-3:53 PM ET 12-20).
FREEZE 1 `afe3ef320` (12-19; CI 50563798450, 31 of 31) plus two lines: main's 0.10.15 merge `da950469e` (PR #92) merged in as a merge
commit whose tree is exactly the branch's own (main's tree is `15964ab45`'s, already inside), and ENG-SLITCUE (4-5's tear). Built on
release-0.10.15 `15964ab45` (0.10.15 FREEZE 2 `fdf87b203`, CI 50535780640, 31 of 31).

## What's new for a player, in plain words
- **4-8, Her Cliff, Floor by Floor** (World 4, Mist Cascades). Pokey climbs the Sky Sovereign's cliff one floor at a time, five
  terraces, each stair numbered I to V, and every floor has one of the General's capuchin lookouts to get past: the collared lookout
  (knock its fruit down and slip up while it eats), the guard (the gust lane knocks it aside along its ledge), the winch-gate on the
  horn's clock, a guard and a lookout on one ledge, and the horn lookout watching a long stretch from the top (hide behind the
  falling veils while it looks). As he climbs the last stair it fumbles its horn into the mist. A rest at the top of stair III:
  Pokey "Five floors of his lookouts. And we're only on three." Dot "Then we're over halfway. I'm counting that as winning." At the
  top Dot sees her spire across the gap. (`src/game/direct/level48.ts`; its pieces in `src/game/direct/` and `pieces/`; the painted
  set in `src/assets/w4-48/`.) Meeca's clue: "Eaglets" ("Her chicks peek over the nest. They've never seen a sloth before.").
- **Dot says a level's own line at its place** (ENG-DOTQ, `dotGuide.ts`): a level's laid line not yet heard comes in at once over a
  kit tip, a lesson, the goal line, an aside or a help tip; those wait behind it. A must, a warning or danger still go first.
- **4-5's tear is easy to find** (ENG-SLITCUE, `w4Net.ts`, `w4Play.ts`, `engine.ts`): on the slit net, the hold place shows the knot
  spot's glowing mark, Dot waits at the tear, and a player who hangs still in the wrong place for 2 s sees the view ease over to the tear
  and Dot's "Not there! Hang still here, by the tear." once a stage; the card comes down the moment the far knot is free.
- **Dot's cards live their full time** (ENG-CARDLIFE, `dotGuide.ts`): a warm card ends by its own hold time; a card cut by a must
  comes back once in full only while its place is still near (no more a card coming back long after he has passed its spot).
- **The view's backdrop stops where the painted ground covers it** (ENG-47DRAW job 1, `protoArt.ts`, `scenery.ts`, `engine.ts`):
  less drawn per frame where the ground fills the screen; 4-5's fall foot, over the draw limit in 0.10.15, now passes the gate.
- **The horn lookout's off-screen edge glows** while it watches him from off the screen (4-8's horn lookout; `w4Play.ts`).
- **The eaglets' road card retires** with its pictures (no stage has eaglets since 4-8 went direct); a save that already holds it
  still loads; the Naturalist medal counts the 18 cards left.
- **What's New, 0.10.16, "Five floors up her cliff"** (approved by the lead 4:35 PM ET): "New stage: Her Cliff, Floor by Floor. I
  climb five floors past the General's lookouts." / "When Dot has something new to tell me about a place, she says it right there." /
  "When the horn lookout watches me from off the screen, that edge of the screen glows."
- **Nothing else in the game moves** (the checks below): the lock builds every stage, 16 layouts on both settings, against
  0.10.15's own record: **101 of 102 stages identical**, only 4-8. The bot-tool lane (ENG-BOTS1) changes how the checks
  play, not the game (proved on 4-1 and 4-2 by putting the old bot back: 108/108 identical).

## Merged into this branch (by hash, never rebased; each line by SQUASH, one commit whose only parent is the head before it; no level-branch history and no report picture reaches main)
release-0.10.15 `15964ab45` (0.10.15 FREEZE 2 `fdf87b203` + its report-only commits) ->
- **M1** `8bf7f7b4a`: ENG-DOTQ `ec1c74a37` (report tip `7148a2036`), base `60e9d8e5a`, 0 conflicts; code patch-id equal to the lane's.
- **M2** `f58aa94ad`: 4-8 t-direct-48 `76da216d5` (report tip `389ce333e`), base **`da6d54f1d`** (ENG-48A's base B; both its parents
  already in the release by 4-3's and 4-4's squashes, so the diff is 4-8's own work), **21 files in conflict**, each read on both
  sides and both kept unless named (the two different lookout toys each in its own harness file; one `TipOpts` bag gains 4-8's
  `must`; dives beside notches/views/winch-gates; patience, dives and the horn in every time model; every registry row both; the
  catalog both rows and the inventory re-emitted; the gorge's ends A, the lead's word). Each in REPORT.md. 506 report pictures and 3
  files over 1 MiB left off (STILLS-OFF-MAIN.md in DIRECT-48, ENG-48A, ENG-48C, ENG-48F).
- Tests and data found again at their root (the lead's rulings): K `4a0d61ed1`, N `977f3bde9`, E `15c7a2958`, W1 `a31f9fea6` then
  W2 `f0aef5788`; `8f1557d5c` and `26f20bee8` (timecheck). VERSION `388604286` (0.10.16, What's New).
- **B** `ec9c0bfc7`: ENG-BOTS1 `ffac882c8` (report tip `c23f1ec7f`), base `f0aef5788`, 0 conflicts, bot files only (firsttimer.ts,
  botsLikePerson.test.ts); patch-id equal. **C** `78d078115`: ENG-CARDLIFE `39c14ac83` (report tip `7d24f2618`), base `f0aef5788`,
  0 conflicts (dotGuide.ts and two tests); patch-id equal. Each lifted once its darkBots alone was green (the lead 7:34, 7:52 PM).
- **D1** `10633baa7`: ENG-47DRAW job 1 (the backdrop's stop row), its nine named commits in order, each clean (4793c33c0 c526883d9
  cb5b164d0 060fb6a7c 24f54faac 5535f1825 c79c81a05 7a48c0f2e 50e7ae4c8; the lead 7:32 PM). **D4** `97a44a072`: ENG-47DRAW job 4,
  the knot toy 4-39 (`9dc6eafdf`), 3 files in conflict, both kept. Its jobs 2-3 (4-7's) are not here.
- **FREEZE 1** `afe3ef320` (12-19; reference/ only; its tree outside reference/ is `97a44a072`'s; CI 50563798450, 31 of 31).
- **MERGE** `3838f5a26` (12-20, the lead's ruling): main `da950469e` (0.10.15 as merged, PR #92) as a merge commit; its tree is exactly
  `7f1839c39`'s, so `git diff da950469e 3838f5a26` = `git diff 15964ab45 7f1839c39` (the release's own changes, nothing else).
- **S** `ad0936804`: ENG-SLITCUE (4-5's tear), its three code commits 78d5e4a57, 7ae59b41e, 3a6b44868 cherry-picked in order, each
  clean; src equals the lane's 3a6b44868 exactly (6 files).
- **FREEZE 2** `311950c38` (reference/ only): the head that ships.
- Report pictures and files over 1 MiB of every squash are left out, each named in its folder's `STILLS-OFF-MAIN.md`.

## Fixed on the candidate, at its root (the lead's rulings)
| | What | Found by | Fix |
|---|---|---|---|
| K | dotOutKnot, netKnotTeach and w4Runtime's knot test pinned the old 4-8's vine knot (4-8 went direct, no knots) | the union (meeting) | `4a0d61ed1`: found by property over every shipped stage; D4 adds the knot toy as the fallback |
| N | paintcheck's known list still named the old 4-8's fixed id `4-8\|moss_stone\|h87\|ground` | paintcheck part 2 on the union | `977f3bde9` (the list only shrinks) |
| E | artUse: eagletFly and nestEaglet packed, never drawn (no stage lays eaglets) | the union (meeting) | `15c7a2958`: the eaglets' road card retires whole; an old save holding it loads; the medal counts 18 |
| G | the gorge's mist ends: the release's ENG-CAM39 soft ends vs ENG-48G's open-air fade (each side's tests fail under the other) | M2 | A (the lead 4:35 PM): ENG-CAM39's kept; 48G's fade and its 2 tests retired; 4-8's lip end looked at both shapes |
| W | 4-8's collar say (laid x 2850) landed before the lookout showed, then the keeper's must cut it | the page trace | W2 `f0aef5788`: at x 3960, where the second collared lookout first shows whole upright |
| R | 3 bot rescues on floor V's veils (kid E s39, child N s7, child N s22) | castBots 4-8 on the union | ENG-BOTS1 (B): 0 rescues on the freeze's tree; the same seeds on the real page reached the shrine with 0 rescues |
| L | a card cut by a must came back long after its place (4-8 kid E's rocks teach at x 3,300) | the W2 re-trace | ENG-CARDLIFE job 3 (C) |
| - | timecheck: four undated 12-17 times in DIRECT-48's squashed report; ENG-CARDLIFE's budget end read as a stamp | the union; the first freeze try | `8f1557d5c`; `26f20bee8` |

## The checks (FREEZE 2 `311950c38`, the head that ships; FREEZE 1's set is in REPORT.md)
| Check | Counts line | Result |
|---|---|---|
| CI candidate 50673011713 | "completed success", **31 of 31 jobs** (head_sha 311950c38): test shards 949 / 968 / 1056 / 1145 / 1015 / 1022 = **6,155**, "# fail 0" each, 1 todo (as before); by name vs FREEZE 1's run 50563798450 (6,139): **+16 / -0**, all 16 ENG-SLITCUE's new tests; vs 0.10.15's run 50535780640 (6,050) FREEZE 1 was +110 / -21, every name in a test file this release changed. Gates: tsc, art 1148 images, chunkcheck PASS, knowncheck, generality 26/26, coveragecheck, roadmap 508/62, timecheck PASS, clipcheck "PASS (83 known)", kbdcheck PASS; drawcheck "played 50 of 50" PASS; paintcheck 0-2 PASS; slotcheck 0 slots; rolled 1-10 PASS; seedlists 1-7 every listed stage PASS. Result lines in `reference/qa-reports/REL-48/ci-50673011713/` | **success** |
| lock vs 0.10.15's own record (`fdf87b203`), 16 layouts x both settings | "lock: 101/102 stages unchanged" (only 4-8) | EXIT 0 |
| registrycheck | "registrycheck: PASS (18 stages ... 15 hand-made levels' sheets: 3-2 ... 4-6, 4-8 ...)" | EXIT 0 |
| castBots 4-5 s1-40 both settings, every tier | 360/360: every tier PASS 40/40, **0 rescues**, quickest 148.9 s; every tier line identical to before ENG-SLITCUE | EXIT 0 |
| castBots 4-8 s1-40 both settings, every tier | 360/360: every tier PASS 40/40, **0 rescues**, 0 strands, none under 2:00 (quickest 131.7 s); 360/360 runs identical to FREEZE 1 | EXIT 0 |
| live 4-1..4-6 s1-12 both | every line PASS 12/12; 648/648 runs identical to FREEZE 1 (beside 0.10.15's own rows: 4-3..4-6 identical; 4-1 and 4-2 move in time and hits only, from the bot tool: with the old bot, 108/108 identical) | the game unchanged |
| drawcheck ALONE, the gate's scenarios (4-5-falls added) | "played 50 of 50 asked", "PASS (1159 s)" | EXIT 0 |
| buildcheck ALONE | "PASS"; normal p95 123 ms, easy p95 93 ms (budget 150) | EXIT 0 |
| clipcheck; build:store; BASE_PATH build + chunkcheck | "PASS (83 known)"; "Store build check passed"; "chunkcheck: PASS" | EXIT 0 x3 |
| 4-5's tear on the real page (fresh save, Normal and Easy, both shapes) | Dot's "Not there! Hang still here, by the tear." on the card 2.13-2.2 s after he hangs still where Matt did (bar: within 3 s); the far knot free 2.7-4.1 s after he hangs on the mark; the card gone once it is free; he never leaves the screen; stills looked at | PASS x4 |
| page plays of 4-8, fresh saves, lessons ON, every card tapped after its read time, a still every 0.3 s | upright 139.1 s / sideways 139.2 s: both to the SHRINE, 0 lives lost, 0 hits, 0 rescues, 0 page / 0 console errors; **every still looked at** (455 stills, 10 sheets) | SHRINE x2 |
| Dot's queue on 4-8 (ENG-DOTQ's queue spy; FREEZE 1, the same 4-8 code) | every laid line within its 600 px bar, FLICKER 0, both shapes | LAID PASS x2 |
| test page build + smoke, from the pushed head | "test link: 433 files (limit 480, 47 free; largest file 7.8 MB, limit 13)"; "smoke: OK" | EXIT 0; NOT published (the lead publishes) |
| seedlist 4-8 --check | a hand-made level: no listed seeds | CANNOT RUN, not a pass; the lock and registrycheck stand in |

## Carried, named (the lead's rulings)
- **8-2 kid Easy** fails 7/12 on the base and on the head (carried from 0.10.15; not this release's).
- **4-2's first updraft:** hovering at its very top his head is in the HUD band (4-2's level height; carried from 0.10.15).
- **The World 4 props sheet** still holds the pixels of the retired nestEmpty, eagletFly and nestEaglet frames until the art lane
  re-packs it (their catalog rows and draws are gone).
- **The climb-down lesson** ("Slide your thumb down to climb down.") can come where he can't act on it: 4-8 upright, on floor IV's flat
  after he drops a lip (x 13,450-14,225, about 5 s, on FREEZE 2's play), and at the top of a vine he just came up (x 14,741 on a floor-V
  play); 4-6's first wind in 0.10.15. The lessons.ts item, queued for an engine lane.
- **4-8's off-screen door label** "Touch the door!" is clamped top right just under the menu leaf on one upright timing, legible and
  not covered (the labelSafe item).
- **4-8's spire line** ("Her spire. That's where we're going, isn't it?") is said as the stage ends and carried by the end card: its
  spot is 85 px before the door, and no place shows the spire in both shapes 2.5 s before the door clear of the flag lesson.
- **4-8's fern story card** comes back once, +1,916 px past its spot (its find is still ahead).

## Google Play: PLAY-STORE-RULES §6
What 0.10.16 changes in the app (`git diff 15964ab45 311950c38 -- src`: 106 files): one stage and its pieces, its painted pictures
in the bundle, Dot's card queue and card life, the backdrop's stop row, a retired journal card, 4-5's tear cue. A grep of the added lines for fetch,
XHR, beacon, socket, http(s) address, wake lock, visibility, back/history, indexedDB, AudioContext, navigator, storage writes,
notifications, location, camera, vibrate: **0 hits in game code** (1 in a test that restores its own storage;
`reference/qa-reports/REL-48/logs/fz/playstore-scan-15964ab45-97a44a072.txt`; ENG-SLITCUE's 6 files: 0 hits,
`logs/fz2/playstore-scan-afe3ef320-311950c38.txt`); build:store on FREEZE 2 "Store build check passed".
| # | Item | Proof / not checked, and why |
|---|---|---|
| 1 | Nothing under the bars, notch, camera hole or nav bar, both ways | clipcheck "PASS (83 known)" locally and in CI; the page plays' 491 stills at 390x844 and 844x390, every one looked at |
| 2 | Back does something sensible | No new menu screen; no back/history code added (0 hits) |
| 3 | Nothing new sent off the phone | build:store "Store build check passed"; 0 hits in the diff |
| 4 | Nothing loads from the web; airplane mode | The new pictures are in the bundle; no new address. **Not checked:** airplane mode on a real phone (no phone here) |
| 5 | Sound stops in the background; nothing keeps the phone awake | No new sound engine code or AudioContext (0 hits); no wake lock |
| 6 | Leaving and coming back (and rotating) keeps the place | No save write added in game code (0 hits); the eaglet card's retirement keeps old saves loading (badges.test); 4-8 played to the shrine upright and sideways on the page |
| 7 | No dead ends or placeholder screens | Every page play of 4-8 on both freezes (6) and every bot run on FREEZE 2 (360 on 4-5, 360 on 4-8, 648 on 4-1..4-6) reached the shrine |
| 8 | Saves survive everything | **NOT RUN:** the "kill it at the worst moment" check needs a real phone |

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01FhBbYKvCmKYgQhbm8kEEFt
