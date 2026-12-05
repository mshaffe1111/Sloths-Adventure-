# REL-31 FINAL: release 0.10.6 candidate (3-1 + 3-2), the full set on the frozen head

> Committed by the lead from REL-31's 4:40 PM ET message, as received. The lead's ruling on section e (4:42 PM ET): (ii), raise the
> cap now (seedlists 90 -> 120, gates 25 -> 30, CI_LIST_MINUTES 3-1 36 -> 73), because deploy.yml's publish needs [test, gates] on
> main and a cut there would block the live deploy. One commit on release-0.10.6, its affected checks, and a dist byte-compare against
> c57fcac6f. The lead published Matt's test link from the frozen head's build at 4:43 PM ET (live files = build, 416 of 417 by sha256;
> index.html carries the artifact server's base-style wrapper).

**EXACT NEXT STEP:** the lead's ruling on seedlists (1) at 81% of its cap (step 4b, section e); then the lead's own play of the frozen head, and Matt's "push". REL-31 opens no PR.

- **Frozen head:** `release-0.10.6` @ `c57fcac6f59df906b175446d1baa6c49bdaab669`.
- **Record run:** 47565268323 (candidate.yml): **completed, success, every job**; its head_sha c57fcac6f59d (checked).
- **How each line is known:** CHECKED by REL-31, from that job's GitHub log or from a local run in a detached worktree at the frozen head, unless it says REPORTED.
- **Before the freeze:** see the frozen `reference/qa-reports/REL-31/REPORT.md` (the merges, the 13-stage lock with the lead's rulings, What's New, the reds found and who fixed each).

## a. GitHub, run 47565268323 (deploy.yml's six test shards, byte for byte, and gates.yml)

**The six test shards.** Each line comes from its log; every shard names a test it holds.

| Job | Result | Counts | Holds e.g. |
|---|---|---|---|
| test (1) | success, 22.9 min | 718 tests / 717 pass / 0 fail / 1 todo | "the worlds fall into the story's three acts" |
| test (2) | success, 18.1 min | 785 / 785 / 0 | "calm: every part of the piece plays..." |
| test (3) | success, 34.5 min | 977 / 976 / 0 / 1 todo | "a fetch that fails (404, 500) is a failure..." |
| test (4) | success, 32.5 min | 676 / 675 / 0 / 1 todo | "a composed stage is valid notation for every world..." |
| test (5) | success, 25.3 min | 791 / 791 / 0 | "drum: a minute of hits on both settings..." |
| test (6) | success, 30.0 min | 813 / 813 / 0 | "the conductor's drum: every hit on its own bus..." |

- All six shards: 4,760 tests, 0 fail, 3 todo.
- That matches the expected count: run 47558867538's 4,755, plus glow.test.ts's 4 new tests and groundSeams.test.ts's 1 (the merges since then).

**The gates jobs.**

| Job | Result | Last lines |
|---|---|---|
| gates / gates | success, 19.0 min | every step, unless-cancelled: tsc; artcheck PASS; vite build (deploy's base); chunkcheck PASS; knowncheck PASS (paintcheck.known.json 378, 5 fewer than the base); generalitycheck PASS; coveragecheck 'PASS' (19 stages, 34 pieces, 5 known gaps); roadmapcheck PASS; timecheck PASS; clipcheck 'PASS (83 known) (754 s)'; kbdcheck 'PASS (137 s)' |
| gates / drawcheck | success, 19.4 min | 'PASS (1087 s)'; ✓ 3-1 and 3-1-sky, port and land |
| gates / paintcheck (0), (1), (2) | success, 7.2 / 9.7 / 6.9 min | |
| gates / seedplan | success | 6 shards (3-1 alone) |
| gates / seedlists (2)-(6) | success | 17 lists, every one 'PASS (N seeds, each clean on both settings)'; times in section e |
| gates / seedlists (1), 3-1 alone | success, 73.0 min | `seedlist.ts 3-1 --check`: the finish probe '0 of 100 listed seeds refused' (698 s); 'a closed floor whose only way down is a climb down: 100 of 100 (normal), 100 of 100 (easy)'; 'the verdicts refuse 0 of 100'; 'PASS (100 seeds, each clean on both settings)' |
| gates / rolled | success, 43.9 min of 60 (73%) | the engine tools' tests 508 / 507 / 0 fail / 1 todo (expected 508 = run 47558867538's 496 + darkChannel.test's 11 + the new registrycheck test); tipwalk PASS (1-4, 2-6, 2-7, 3-1); storyTipScan '0 laid tip line(s) dropped'; teachFirstScan '0 miss(es) over 720 roll(s)'; registrycheck PASS (18 stages); tierBots 9/9; buildcheck PASS (1-1 normal p95 131 ms, easy 83 ms; budget 150) |

## Watch item: drawcheck 3-1-sky upright
- Local run on the frozen head, alone: `DRAWCHECK_SCENARIOS=3-1-sky DRAWCHECK_VERBOSE=1 node tools/perf/drawcheck.mjs`, 'PASS (118 s)'.
- Upright drawImageScreens is 6.90 against a limit of 7.5 (92% of the limit). Sideways it is 6.69.
- CI's log prints no metric that is under its limit.

## b. Not used
candidate.yml started within a minute of the freeze push, so the local 12-shard fallback was not needed.

## c. The pinned-roll list (methods/release.md step 6)
- The grep finds 203 test files:
  - 182 src files, all in the suite glob above;
  - 19 tools files on rolled's CI line;
  - 2 tools files that NO CI line runs.
- Those 2: `npx tsx --test tools/validate/validate.test.ts tools/validate/world1.test.ts` gives '# tests 50 / # pass 38 / # fail 12', EXIT 1.
- **Known red, old (the lead's ruling, 3:31 PM ET):** the same 12, by name, fail on main d64312fb2 and on 0721eec5e. No CI line runs them, and this release does not change them.

## d. Build, store and Play Store (local, frozen head)

| Check | Result |
|---|---|
| `BASE_PATH=/Sloths-Adventure-/ npx vite build` | EXIT 0 |
| `node tools/perf/chunkcheck.mjs` | 'chunkcheck: PASS' EXIT 0; main JS 777,209 B (3,217,095 B under 4,194,304) |
| `npm run build:store` | 'Store build check passed: dist has no tracking, ads, collector, service worker or outside addresses.' EXIT 0 |

### PLAY-STORE-RULES.md section 6

| # | Item | Checked how / not touched, and why |
|---|---|---|
| 1 | Nothing under the bars or notch, both ways | clipcheck PASS on the record run (every menu and pop-up, 412x915 and 915x412, insets on); the 8 stage stills show the HUD clear. No new menu screen in this release |
| 2 | Back does something sensible | Not touched: src/App.tsx (androidBack) is unchanged vs main d64312fb2 |
| 3 | Nothing new sent off the phone | build:store's check above |
| 4 | Nothing loads from the web | build:store (no outside addresses); smoke and the 8 stills: 0 failed requests |
| 5 | Sound stops in the background; no keep-awake behind menus | Not touched: src/audio and App.tsx unchanged vs main |
| 6 | Leaving and coming back keeps the place | Not touched: App.tsx and saveFile.ts unchanged vs main |
| 7 | No dead ends or placeholders | 3-1 and 3-2 open and play on both settings (the stills; castBots: every run ends at the shrine). The merges move no other stage (lock) |
| 8 | Saves survive | Not touched: saveFile.ts and difficulty.ts unchanged vs main. The real-phone kill test belongs before the closed test, not to each release |

## e. Seed-list shard times on THIS candidate's plan
- The limit is gates.yml seedlists `timeout-minutes: 90`. The list times come from the record run's '== id' / 'PASS' timestamps.

| Shard | Lists (minutes) | Lists total | Job |
|---|---|---|---|
| 1 | 3-1 72.1 | **72.1** | **73.0 (81% of 90: WITHIN 20% of the cap)** |
| 2 | 1-6 17.8 | 17.8 | 19.2 |
| 3 | 1-8 0.7, 2-2 0.4, 2-4 7.7, 2-9 0.8 | 9.6 | 10.9 |
| 4 | 1-4 3.0, 2-1 8.8, 2-3 0.3, 2-5 0.5 | 12.6 | 13.4 |
| 5 | 1-3 0.5, 1-5 2.0, 1-7 3.5, 2-6 0.6 | 6.6 | 7.5 |
| 6 | 1-1 4.0, 1-2 1.3, 1-9 3.2, 2-7 0.6 | 9.1 | 10.3 |

**3-1 is named (step 4b):** its list check alone took 72.1 min (3:27:15 to 4:39:22 PM ET), and the job 73.0 of 90 (81%).
- CI_LIST_MINUTES records 3-1 as 36, a floor from the cut run; the real time is twice that.
- Method 4b says a job within 20% of its limit is raised or split before the PR.
- The lead's call: (i) PR as it is, at 81% (green today; a slower runner could cut it), or (ii) raise the cap or split 3-1's seeds first, which needs a new head and its own run.

**Other jobs against their limits:**
- gates: 19.0 of 25 min (76%, just under the 80% line; clipcheck alone took 754 s). Name it as the closest.
- drawcheck: 19.4 of 30 (65%).
- paintcheck: at most 9.7 of 25.
- rolled: 43.9 of 60.

## The level checks (gates.md, the full set for a level change)
- **lockall vs main:** in the frozen REPORT.md. 13 stages moved; the merge moved only 3-1 and 3-2; the lead ruled on every one.
- **funcheck:** `npx tsx tools/validate/funcheck.ts` gives 'FAIL (22 worse or new, 0 to lower or delete; 77 known, 1067 stage-layout flags)', EXIT 1. **Old:** the same line, and the same 22 lines by diff, on main d64312fb2 and on 0721eec5e. It judges World 1 only.
- **castBots** on the frozen head: 3-2 and 3-1, below.

- **3-2:** `castBots.ts --stage 3-2 --seeds 1 --setting both`, EXIT 0. 9 rows, all 'PASS 1/1', 0 under the 120 s floor:
  - kid N 145.8 s (1 hit) / E 143.3; adult N 134.8 / E 130.3; child N 216.0 (1 hit) / E 195.1 (1 hit); middle N 157.6 / E 156.4; expert N 146.6;
  - identical to DIRECT-32's REPORTED rows.
- **3-1** (the lead's ruling, 4:18 PM ET: ACCEPTED, not a blocker):
  - 180/180 runs end at the shrine on both settings (9 bot/setting rows x 20 seeds; expert has no Easy row);
  - every harm is a pit, and no run is under 2:00 (the shortest is 157.2 s);
  - castBots's own PASS is 0/20 per row: its bar is 0 rescues, and these bots do not stop to wake the glowworms;
  - it is the same on the 3-1 Matt played (his link's code, 7b07986ea).
  - Command: `castBots.ts --stage 3-1 --seeds 1-20 --setting both --par 2 --rows`, on three trees, 180 rows each, EXIT 0, 0 errors:

| Row | frozen c57fcac6f | Matt's link 7b07986ea | 0721eec5e |
|---|---|---|---|
| kid N | 20/20, 20 lives (pit), 85 rescues, 171.1 s | 20/20, 21 (pit), 86, 161.0 | 20/20, 20 (pit), 75, 158.5 |
| kid E | 20/20, 0, 123, 176.3 | 20/20, 0, 102, 169.3 | 20/20, 0, 107, 187.1 |
| adult N | 20/20, 20 (pit), 82, 157.2 | 20/20, 20 (pit), 86, 155.5 | 20/20, 23 (pit), 83, 153.7 |
| adult E | 20/20, 0, 127, 170.0 | 20/20, 0, 95, 156.0 | 20/20, 0, 109, 167.9 |
| child N | 20/20, 41 (pit), 61, 298.3 | 20/20, 42 (pit), 69, 270.3 | 20/20, 41 (pit), 67, 298.3 |
| child E | 20/20, 0, 71, 232.6 | 20/20, 0, 71, 223.9 | 20/20, 0, 78, 224.6 |
| middle N | 20/20, 43 (pit), 60, 201.0 | 20/20, 41 (pit), 66, 218.9 | 20/20, 40 (pit), 67, 218.6 |
| middle E | 20/20, 0, 87, 211.2 | 20/20, 0, 74, 187.8 | 20/20, 0, 90, 179.5 |
| expert N | 20/20, 45 (pit), 75, 213.1 | 20/20, 41 (pit), 73, 204.9 | 20/20, 42 (pit), 72, 207.5 |

- **Totals:**
  - Normal lives: 169 / 165 / 166.
  - Normal rescues: 363 / 380 / 364.
  - Easy rescues: 408 / 342 / 384.
- **The nine stuck lines whose wording is not seen on Matt's link** (different rolls: the list was re-proved; each run ends at the shrine):
  - kid normal, seed 13, x 499: 'a 9 px waist-high step ahead, in a dip 296 px deep, a drop of 344 px ahead, the way on is 124 px down'
  - child normal, seed 13, x 614: 'in a dip 173 px deep, a drop of 138 px ahead, the way on is 165 px up'
  - child normal, seed 13, x 499: 'a 9 px waist-high step ahead, in a dip 296 px deep, a drop of 344 px ahead, the way on is 124 px down'
  - expert normal, seed 9, x 371: 'in a dip 183 px deep, a drop of 173 px ahead, a trunk beside him, the way on is 130 px down'
  - expert normal, seed 13, x 497: 'a 9 px waist-high step ahead, in a dip 296 px deep, a drop of 344 px ahead, the way on is 124 px down'
  - kid normal, seed 12, x 880: 'a drop of 174 px ahead'
  - adult normal, seed 12, x 873: 'a drop of 174 px ahead'
  - child easy, seed 12, x 1094: 'in a dip 155 px deep, a trunk beside him'
  - middle normal, seed 14, x 684: 'the way on is 106 px up'
- **Follow-ups after the release, logged by the lead:**
  - castBots gets a bot that waits for the glowworms on dark stages;
  - trace these 9 lines per level.md rule 28.

## Known reds, not this release's (the lead's rulings)
- **funcheck:** FAIL 22, identical line for line to main (diff), World 1 only, not this release's.
- **tools/validate/validate.test.ts and world1.test.ts:** 12 of 50 fail, the same 12 by name on main and 0721eec5e; no CI line runs them.
- **mixer/stumps.test:** inherited (REPORTED by the lead).

## Step 7: the test page (local, frozen head; NOT published, the lead publishes)
- `python3 tools/testlink/build.py "0.10.6 candidate: 3-1 + 3-2"`: EXIT 0. 417 files (limit 480); its merge-base with main's last release is d64312fb2.
- `node tools/testlink/smoke.mjs`: 'smoke: OK'.
- The built page at 3-1 and 3-2, Normal and Easy, 390x844 and 844x390, a fresh page each (3-1's story skipped):
  - 8 views, with 0 page errors, 0 console errors and 0 failed requests;
  - the stills are in REL-31's scratchpad, held as the lead asked.

## Time
- The go message came at 2:16 PM ET; the freeze push went at 3:24 PM ET.
- Run 47558867538 ended at 3:05 PM ET; the next push went at 3:06.
- The record run ran from 3:25 to 4:39 PM ET.
- This table was sent at 4:40 PM ET: 2 h 24 min after the go, inside the 3-hour budget.

## After FINAL: the cap commit (REL-31's 4:53 PM ET message; the lead's note 4:53 PM)
- **New head:** `release-0.10.6` @ `abf4f248c4556441d26a42163e54db8ab79dcdf8`, one commit on c57fcac6f (no force): gates.yml
  gates timeout-minutes 25 -> 30 and seedlists 90 -> 120 (each commented with run 47565268323's time); registrycheck.ts
  CI_LIST_MINUTES '3-1' 36 -> 73 (measured). 2 files, +8 -4. Run 47573671196 (candidate.yml), head_sha abf4f248c (CHECKED by REL).
- **Its affected checks on abf4f248c (CHECKED by REL):** tsc EXIT 0; registrycheck.test 12/12; registrycheck PASS (18 stages);
  the shard plan identical but for 3-1's printed minutes (no list moved; 3-1 alone in 1/6); ciTests.test 4/4; roadmapcheck PASS;
  timecheck PASS.
- **The game is unchanged:** `BASE_PATH=/Sloths-Adventure-/ npx vite build` on both heads with the same build stamp
  (GAME_GIT_COMMIT, GAME_BUILD_TIME; vite.config.ts:43): identical, 1158 files each, 0 lines of diff. With each tree's own stamp, 28
  files differ (version.json, index.html, sw.js, 25 chunk names), all from the stamp.
- **Correction (REL-31's own):** commit 172a1f98c's message and REL's 3:20 PM note said registrycheck.test 14/14; it was 12/12
  (logs/registrycheck-test-shards.txt on c57fcac6f). The 508 expected in section a stands.
- **The lead's ruling (4:42 PM ET):** the record run on c57fcac6f covers the game; abf4f248c changes only CI time caps and the
  planner's weight, with its affected checks green and the build byte-identical. deploy.yml runs the full set again on main before
  it publishes.

## After FINAL (2): run 47573671196 and the 180 cap (the lead's note 6:37 PM)
- Run 47573671196 on abf4f248c: all 19 jobs success (REL 6:34 PM; the lead read every job by API). Its seedlists (1), 3-1 alone,
  took 99.3 min (job 100.2 of 120 = 84%) against 72.1 on the record run: the same game bytes, runner speed.
- The lead's ruling, 6:35 PM: one commit, gates.yml only, seedlists 120 -> 180. NEW HEAD 70bf3a485 (+3 -1; the lead read the diff).
  Its checks (REL): the YAML parses back (seedlists 180, gates 30); ciTests.test 4/4; roadmapcheck PASS; timecheck PASS. Its run
  47583347278 goes on and is named in the PR. Splitting 3-1's seeds across shards is the first engine job after the release.

