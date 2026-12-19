# REL-41: the 0.10.12 candidate (4-1 "Out of the Gorge", World 4's first level on the new maker)

**NEXT STEP (REL-41, then the lead):** every check is run and the CI run is green on freeze 2 `16c682c73`; the branch tip holds main (`c34c423ba`, PR #87 + #88) with the code unchanged. The lead plays the built page to the shrine (my test link is built and smoke-tested at `a70929554`, NOT published: the lead publishes), then, on Matt's word "push", opens the PR `release-0.10.12` -> `main` with `reference/qa-reports/REL-41/PR-BODY.md` (not a draft). Nothing else is open against main from this release.

**FROZEN HEAD (freeze 2): `16c682c73432d762297cdfdae24fbe884f97b0e4`** on `release-0.10.12`, pushed 10:27:55 AM ET 12-15 (from `date`), no
[skip ci]. Its candidate run: **49576203929** (head_sha 16c682c73, CHECKED via the runs API): **completed success, 31 of 31 jobs** (15:28:00Z-16:19:40Z; test 1-6, gates, drawcheck, slotcheck, paintcheck 0-2, rolledplan, rolled 1-10, seedplan, seedlists 1-7; every log in `ci-49576203929/`).
Every commit after it is report-only, [skip ci] (CHECKED: the branch's runs list holds no run after 49576203929); then **main's tip `c34c423ba`** (PR #87 0.10.11 + PR #88 the stamp fix; report files only) merged by hash with [skip ci] = `a70929554` (11:38 AM, the lead's ruling A): `git diff --stat 16c682c73 a70929554 -- . ':!reference'` is EMPTY (`git diff --quiet` EXIT 0; `logs/mainmerge-a70929554.txt`), so freeze 2's run stands for it.
**0.10.11 is merged (PR #87, `a0fed2e2a`, 10:03 AM ET 12-15)**; its deploy's timecheck red is fixed by PR #88 (`edcbe8724`, below).

**Clock** (all from `date`): cut 11:20 PM 12-14; M1 11:21; freeze 1 12:05 AM 12-15; the night stop (Matt) 12:45 AM: 1 h 24 used; resumed
9:46 AM; title 9:47; the local set 9:48-10:41 AM; freeze 2 10:27; the page plays 10:49-11:07; held for #88 11:23-11:38 by `date` (the lead: the clock paused); main merged 11:38; test link + smoke 11:38-11:39. About 3 h 10 of the 5 h used.

## Freeze 1's two reds (CI 49468104602 on `7b9eff36f`: FAILURE, 29 of 31 jobs green; every job log in `ci-49468104602/`)
| # | Where | The line | Fix (the lead's ruling) | On freeze 2 |
|---|---|---|---|---|
| a | test (2), src/game/playerText.test.ts:220 | "player text: What's New items: differ only in a number or name": the title 'Out of the gorge' is the stage's name, masked like 0.9.9's 'Down to the river' | the lead's words: title 'Up out of the mist' (`eb918b9fa`, whatsNew.ts line 25 only); playerText + whatsNew "# tests 86 # pass 86 # fail 0" | test (2) success, "# fail 0" |
| b | gates / rolled (4), tools/inspect/rescueWait.test.ts:16 | "Cannot read properties of null (reading 'rooms')": it pinned the OLD 4-1's seed-10 knot-pulley room; the hand-made 4-1 lays none | ENG-CAM39 job 18 `e4909c3c5` (accepted, the lead's message received 10:27 AM by `date`: touched 1/1, lock 102/102), merged `--no-ff` = freeze 2; rescueWait on 16c682c73 "# tests 1 # pass 1 # fail 0" | rolled (4) success |

**Why my local set and DIRECT-41's touched set missed them (CHECKED by the workflows and the logs):** (a) needs 0.10.12's What's New entry,
which only the release adds (DIRECT-41's branch had none); I ran whatsNew.test alone (4/4), and the cross-release "differ only in a name"
rule lives in playerText.test.ts, which my chain queued after 3-1's seed list and the night stop killed before it ran. (b) rescueWait.test.ts
is a unit of gates.yml's `rolled` job (tools/engine/rolledplan.ts), not of deploy.yml's six shards; DIRECT-41 ran the six shards (deploy.yml's
src globs) and its touched files; I did not run the CI tool line in the first wave (release.md 4c says to), and left it to CI.

## What is in it (never rebased; each step by hash; `git log d0d425734..16c682c73`)
release-0.10.11 FREEZE 3 `d0d425734` (= PR #87's tree outside reference/) ->
- **M1** `2ac88b9aa`: `git merge --squash de0212a0e` (t-direct-41's final code head: 4-1, the World 4 base ae51d398c, ENG-FALL, ENG-CAM39
  12-14 and 14b, ENG-W4 job 1). The brief's diff check `git diff --name-only de0212a0e HEAD -- . ':!reference'` = EXACTLY job 16's six files,
  nothing else (`logs/m1-log.txt`). t-direct-41's tip 2e9d28ded (one 21 KB petals-map.png, report only) is not in it.
- **M1b** `7c02ac6b0`: 57 files over 1 MiB that M1's tree brought back outside public/ are left out, each named with its size and source
  commit in its folder's `STILLS-OFF-MAIN.md` (30 ENG-39A/B stills REL-1213 already named; 27 new: ENG-41A pics 9, pics-claw 12, logs 2;
  ENG-42A logs 1; ENG-FALL logs/1212 1; ENG-W4 logs 2; 7 of the 27 are lock/log files). Identity vs de0212a0e: `git diff --quiet` EXIT 0
  outside job 16, freeze 3's own reports and the 57 (`logs/m1b-identity.txt`).
- **M2** `2372c48dd`: ENG-43A's own change `git diff --binary ae51d398c 243d75e68 | git apply --index --3way` (the lead's ruling A, 11:28 PM
  12-14: `--no-ff 243d75e68` conflicted in 10 files after M1's squash and would have carried 292 commits / 266 MiB of pictures); its tree ==
  `git merge-tree --write-tree --merge-base ae51d398c <pre-M2> 243d75e68` = `3083bc201` (`logs/m2-delta.txt`).
- **What's New** (package.json 0.10.12) = freeze 1 `7b9eff36f`; the title `eb918b9fa`; **ENG-CAM39 job 18** `--no-ff` = **freeze 2 `16c682c73`**.
- **The ruled diff proof** (the lead: the batches on the title head stand for the final head): `git diff --stat eb918b9fa 16c682c73 -- .
  ':!reference'` = ` tools/inspect/rescueWait.test.ts | 59 ... 1 file changed, 45 insertions(+), 14 deletions(-)` ONLY (`logs/freeze2-16c682c73.txt`).

## The check table (on the title head `eb918b9fa` = freeze 2's code but rescueWait.test.ts, unless named; every log's first line names its head)
| Check | Counts line | Result |
|---|---|---|
| CI candidate 49576203929 (freeze 2) | "completed success", 31 of 31 jobs; gates job: tsc; "art check: 1095 images"; "chunkcheck: PASS"; knowncheck; "generality check: ... 26 literals, 26 known"; "coveragecheck: PASS"; "roadmap: 508 open, 62 done"; timecheck; clipcheck; kbdcheck; rolled 1-10 (rescueWait in rolled 4), seedlists 1-7 (every listed stage, 3-1 included), paintcheck 0-2, drawcheck, slotcheck | success |
| CI suite by name vs REL-1213's 5,574 | "# tests" 891 / 963 / 1028 / 983 / 945 / 874 = **5,684**, "# fail 0" each, 3 todo (R-165.312 roost boa; the two boulder wall-check todos, as REL-1213). vs REL-1213's 5,574: **+114 / -4**, all 118 located in a test file this release changed (`final/namediff-located-16c682c73.txt`: directLevel41 11, stagePanel 9, fallsBots 8, shelterCamera 8, clawPitch 7, sprayRow 7, ...); the 4 removed are renames in firstTimerBot, darkBots, w4Puzzles, w4Runtime (the lift and frond tests moved to their toys) | every name located |
| tsc after M1, M2, freeze 1, freeze 2 | 2ac88b9aa, 2372c48dd, 7b9eff36f, 16c682c73 | EXIT 0 each |
| registrycheck (7c02ac6b0; eb918b9fa) | "PASS (18 stages ...; 9 hand-made levels' sheets: 3-2, ..., 3-9, 4-1; 18 lists checked in CI; 172 s / 206 s)" | EXIT 0 x2 |
| lock vs e0b7ba89a's own record (built here, 3264 builds) --intended 4-1,1-1,3-1,4-6 (7b9eff36f; eb918b9fa) | "lock: 98/102 stages unchanged" both; 1-1 8 builds (platforms, collectibles, proto.dress; layouts 3, 4, 11, 14), 3-1 19, 4-6 18, 4-1 32; 3-9 IDENTICAL | EXIT 0 x2 |
| quick sight on M2's code: w4Runtime, stageQuality, climbTime, stageTimeLaid, directLevel41 | "# tests 61 # pass 60 # fail 0 # todo 1" (the known boulder wall-check todo) | EXIT 0 |
| whatsNew.test + playerText.test (the title) | "# tests 86 # pass 86 # fail 0" | EXIT 0 |
| rescueWait.test.ts (16c682c73) | "# tests 1 # pass 1 # fail 0" | EXIT 0 |
| seedlist 1-1 --check (7b9eff36f) | "the verdicts refuse 0 of 161 listed seeds"; "PASS (161 seeds, each clean on both settings)" | EXIT 0 |
| seedlist 3-1 | CI 49468104602 seedlists: "seedlist 3-1 part 1/4 ... 4/4: PASS" (102 seeds); the local run was KILLED at the night stop (`logs/seedlist-3-1-7b9eff36f-KILLED.txt`) | PASS (CI) |
| seedlist 4-1, 4-6 --check | 'seedlist: no listed stage "4-1"' / '"4-6"' | CANNOT RUN (no list; the lead's ruling), not a pass |
| castBots 4-1 s1-40 both, every tier | 360/360 to the shrine, 0 rescues, 0 strands, 0 under 100 s, every tier's median >= 110 (quickest adult Easy 114.7 s); 9 runs lost a life (child Normal, rocks) | EXIT 0 (RED 0) |
| castBots 3-9 s1-12 both | 108/108, 0 rescues, RED 0; lives 3 rows | EXIT 0 |
| castBots 1-1 s1-12 both | 7 rescues: kid N s1, 7, 11; kid E, adult N, adult E s11; child N s1 = EXACTLY main's own seeds (ENG-FALL's db2b3351a run; `final/castBots-1-1-vs-main-eb918b9fa.txt`) | main's own (ruled) |
| castBots 3-1 s1-12 both, BESIDE main db2b3351a | every run rescued on both trees (main 497 rescues, candidate 474), 0 off the shrine either side (`final/castBots-3-1-vs-main-eb918b9fa.txt`) | main's own (ruled) |
| castBots 4-6 s1-12 both, BESIDE main db2b3351a | out of time 51 main / 52 candidate (its 1200 s cap); see "Found, not shipped" (`final/castBots-4-6-vs-main-eb918b9fa.txt`) | about even (ruled) |
| validate + world1 (the files CI does not run) | "# tests 50", 41 pass, 9 fail: IDENTICAL to REL-1213's known list (ENG-ROUTE) | known |
| sayspage 4-1 and `all` | "no engine, or the stage's last giant is no closing" x4 / x6 | CANNOT RUN (as 3-9), not a pass; the page plays stand in |
| drawcheck ALONE, the gate's 24 scenarios (4-1 among them) | "played 48 of 48 asked", "PASS (1058 s)" | EXIT 0 |
| BASE_PATH vite build + chunkcheck | "chunkcheck: PASS" (68 JS, 22 at the start; largest cast 1,809,786 B, 2,184,518 spare) | EXIT 0 |
| npm run build:store | "Store build check passed: dist has no tracking, ads, collector, service worker or outside addresses." | EXIT 0 |
| clipcheck | "PASS (83 known) (450 s)" | EXIT 0 |
| Play Store §6 diff scan d0d425734..16c682c73 -- src | 101 files; fetch, XHR, beacon, socket, http(s), wake lock, visibility, back/history, indexedDB, localStorage, AudioContext, navigator: 0 hits each | 1-7 by the diff and the checks; 4 and 8 NOT RUN (no phone) |
| test link build + smoke | "test link: 430 files (limit 480, 50 free; largest file 7.8 MB, limit 13)", "429 new/changed, 0 removed"; "smoke: OK" (title, 1-1, 2-5: load 590-761 ms, 0 problems each) | EXIT 0 x2 at `a70929554` (the merge of main, code = freeze 2); NOT published (the lead publishes) |
| timecheck --range origin/main..HEAD | "time-stamp check over origin/main..HEAD: 55 commits, 10 files, 886 lines they wrote, 61 stamps" / "PASS" (on `66105d304`; re-run on the final head after this line, its result in the hand-off message) | EXIT 0 (the first run FAILED: see Owned) |
| page plays (vite dev at eb918b9fa, fresh saves: `?autostart=1&level=<stage>&layout=1`, only sloth_difficulty and World 3's story flag stored) | 4-1 adult N upright SHRINE 121.7 s (lost 0, hits 2, rescues 0); adult N sideways 122.1 s (0, 3, 0); kid E upright 118.0 s (0, 0, 0); middle E sideways 145.5 s (0, 1, 0); each 0 page errors, 0 console errors. 1-1 adult N upright SHRINE, 1 rescue (see "Found, not shipped") | 4-1 x4 PASS |

**The page player (harness only):** a fresh save opens World 4's story (Act II, "The Cost") before 4-1, and DIRECT-36's player taps no story
card: play 1 stood on the first card 6.5 min (KILLED, kept: `final/pagebot-4-1-adult-normal-upright-eb918b9fa-KILLED.txt`). The plays ran
on `tools/pagebot41.mjs` = DIRECT-36's player + it reads each story card 2 s and taps its own Next/Continue (12 lines added; the game is
not touched). Lines said (4-1): the three World 4 story cards; Dot's tips ("Grit falling means a rock's coming. Under the ledge, quick!" at
x536-617, the climb tips, "A flag! Fall, and you start again here.", "Shaky branches drop. Don't stop on them!", "Reach the shrine...");
each play ends on the NEW SKILL! card (Leaf Glide), its sign on the carved log (sideways the card drops its footnote by design: index.css:583,
on main since 10-19).

## Found, not shipped as a fault (the lead's rulings; his messages reached me at 9:58 AM and 11:14 AM ET by `date`)
- **4-6, castBots s1-12, main db2b3351a vs the candidate:** out of time 51 / 52 (the stage's 1200 s cap; ENG-FALL's s1-40 read it "about
  even" the same way). Shrine -> out of time on the candidate: adult Easy s1 (fall-backs at x782, x1668, x2403), kid Easy s8 and kid Normal
  s12 (the pinwheel-lift puzzle at x2320-2706 and fall-backs). Out of time -> shrine: child Easy and middle Easy (one each). Rescues per tier
  in `final/castBots-4-6-vs-main-eb918b9fa.txt`.
- **3-1:** every bot run is rescued on main too (its tower; on the carried list).
- **1-1, castBots:** the 7 rescues are main's own seeds.
- **1-1 page play (adult Normal upright, layout 1):** the page bot stuck at 1-1's opening climb (x447, "the way on is 298 px up", 7.8 s);
  its put-past jumped him to x25793; shrine at 47.4 s of play. The SAME play on main's 0.10.11 code `a0fed2e2a` (a 2nd worktree): IDENTICAL
  (stuck x447 at 7.9 s, the same rescue, 47.4 s); 1-1 Normal layout 1 is identical in the lock (ENG-FALL moved layouts 3, 4, 11, 14 only).
  The live game's own (`final/pagebot-1-1-adult-normal-upright-eb918b9fa.txt`, `-main-a0fed2e2a.txt`).

## 0.10.11's deploy (the lead's urgent job; his message reached me at 10:41 AM ET by `date`)
Deploy run 49570793192 on main `a0fed2e2a` failed gates at timecheck ("REL-1213/REPORT.md:3 "12:45 AM" is 21:49 after its commit"). Branch
`fix-0.10.11-stamp` from `a0fed2e2a`: ONE commit `edcbe87246c3a8cbd7d1174f9651de4a3330dd62`, that line only; `timecheck --range
a0fed2e2a..HEAD` and plain: "1 commits, 1 files, 1 lines they wrote, 2 stamps" / "PASS" both. The lead opened PR #88; Matt merges.

## Stills (`stills/`, the page plays at 390x844 / 844x390; each looked at)
`pagebot-<shape>-sheet-eb918b9fa.jpg` (every 15 s) and `-end-` for 4-1 x4 and 1-1: World 4's story card, Dot's tips above Pokey, the
in-stage panels low and to the side clear of the climb, the horn panel, the NEW SKILL! card upright and sideways.

## Owned
- The brief's M2 `--no-ff` could not work after M1's squash; caught on the first try, aborted, ruled by the lead in 2 minutes.
- Freeze 1 went red twice in CI where my local set had not reached: playerText (queued, killed by the night stop) and the CI tool line (I
  did not start it in the first wave, release.md 4c). Next release: the CI tool line and the full playerText/whatsNew pair run before the freeze.
- My first launch of the page batch ran an `rm -rf` of a scratch folder; the safety check stopped it (nothing removed); new folder per attempt since.
- The batch's own log commits read "on the freeze eb918b9fa": eb918b9fa is the title head, not a freeze.
- I froze freeze 1 before 3-1's local seed-list check ended (told the lead at once); CI's seedlists passed it.
- timecheck on my own branch first FAILED: REPORT.md:79 cited the lead's "11:20 AM" ruling in a commit made 11:15 by `date` (his message
  stamps run about 6 min ahead of this machine). Every lead time in this report is now the time his message reached me by `date`.
- I pushed `fix-0.10.11-stamp`, a branch outside release-0.10.12, on the lead's explicit order (received 10:41 AM by `date`).
Read: RULES.md, cards/release.md, methods/release.md (steps 0-6b), methods/gates.md, STAGE-RULES.md:84, REL-1213's REPORT.md and PR-BODY.md,
the day brief briefs-1215/rel-41-day.txt.
