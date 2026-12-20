# ENG-BOTS1: the bots play like a person at five places (REPORT)

**STATUS (8:25 PM, stopped):** jobs 1-5 DONE (code ffac882c8). Job 6 DONE (55d489812; darkBots alone 42/42, as base). Job 7 (718e5fec8
code, 1a52cfe88 toy): toy RED/GREEN on 692636d09; 4-7 1-40 both 280 -> 360/360, 0 rescues, 0 worse; 4-1..4-6 and 4-8 every row identical
to job 6; 90 bot test files on job 7, each its own process: 88 EXIT 0 + the 2 inherited (validate 39/4, world1 2/5, as base)
(logs/job7/tests-on-job7-summary.txt, per-file outputs in tests-on-job7-perfile.tgz). **Not run on job 7: darkBots.test.ts** (33 min
alone; no time before the 8:38 hard stop). **Exact next step:** at 1a52cfe88, `npx tsx --test src/game/gen2/darkBots.test.ts` alone;
compare with logs/job6/darkBots-head-55d489812-alone.txt (42/42, counts identical to base).

Base release-0.10.16 at f0aef5788. Branch t-eng-bots1, final head **ffac882c8** (bots only: `tools/inspect/firsttimer.ts`,
`src/game/botsLikePerson.test.ts`; no level, no level data, no engine play code). Commits: 0a33a6aca job 1, c3a92b2fc jobs 2-4,
31a8af9af job 5, ffac882c8 job 4 narrowed. Each cherry-picks clean onto both scratch merges below (checked by cherry-pick).
Brief: `reference/handoffs/briefs-1219/eng-bots1.txt` on ccr-30301e37-pzupmq. Everything below is CHECKED by me (ENG-BOTS1) unless it says REPORTED.

SCRATCH merges (never on t-eng-bots1; both-sides additions resolved as a union, scratch only):
- S1 = f0aef5788 + t-direct-47 d94d0aae1 (9dd516c5c) + t-direct-49 896213e38 (92feac955) + 2 fixups = **7856084cf**; with my commits **0183438bd**.
- S2 (the lead's 6:04 PM: once DIRECT-49 had 8d75784ef) = 9dd516c5c + t-direct-49 **5299a4bc4** = **1735abf1b**; with my commits **12947cf55**.

## What changed (firsttimer.ts, line numbers at ffac882c8)
| Job | Cause found (base) | Change |
|---|---|---|
| 1 walled zone (4-9) | `backOutStep` read only climbs within `BACK_OUT.reach` = 500 px; 4-9's ring-5 vines lie 741-1,340 px behind (ring 2: 730-1,451). And walking back to one took him off the way overhead: the off-route rewind counted a "fell back down" every 0.5 s (the real x 29,126 rescue). | `BACK_OUT.reach` gone (:1708); `backStretch` (:8577): his floor's run each way, cut at the first wall over `DOUBLE_RISE`+10; nearest climb in it; the off-route counter held while backing out (:8527) and the stuck clock held (:9310); loop guard: the same climb a 3rd time is a rescue "backed out by the climb at x N 3 times" (:8562); the 12 s give restarts at the climb. |
| 2+3 long vine (4-7) | `Progress.step` follows only `cur+40` points. Caught in the air on the 1,800 px vine, its points start ~46 on (adult N 1: cur 1310 at the lip 30445,7466; vine points from 1356), so his place stayed at the lip: the climb was "on a vine ... with no way on" (13-20 s) and at the top the way on was behind and below: he jumped LEFT off it. | `followVine` (:9169, called :9197): holding a tree vine (the engine's `nearTreeVine`; `PlayerState.climbingVineId` is never set on a climb) with his point not on it at/over his feet, his place goes to the first point ahead (200 on, never past a pin, `Progress.ahead`) on the vine's column at/over his feet, or at its top's height within `LEVEL_REACH` (`VINE_FOLLOW` :1703). |
| 4 still on a crumble (4-9) | Being ON the crumble is the engine's own top-out (Up at a vine's top sets him on the ledge its top touches), as for a person. The STANDING was the bot's: found by tagging every `return {}` in `intend`: the **pad pause** (a 0.25-0.5 s beat on any floor < 220 px after landing). The crumble was already cracking from his touch at the top before. | :4934: no pad pause on a crumble that gives before the beat is over (+`CRUMBLE_BEAT` 0.4 s, :1700). A fresh crumble (4-1's 1.1 s) keeps the beat (dropping it on every crumble moved 4-1: child N s1/s7 lost a life each; narrowed in ffac882c8). |
| 5 floor V veils (4-8) | (a) `hidePlan` waits where he entered cover, the veil's NEAR edge: x 17,153 -> next cover 17,762 needs 609/170 + 0.4 = 3.98 s; the turn-away is 4.0 s, read a frame in 3.97 s: never goes (37 s). (b) The child's open-ground steer rhythm lets go mid-dash (~50 px/s): the first dash 14,710 -> 15,212 never fits 4 s; blown back 3 times, rescued. | In a veil he walks to its far side less his run-on (`runOut`), never short of its middle (:4007; 12 px in, the child ran 47 px out into the open); the steer rhythm holds while he dashes to cover (`hideGo`, :8347), as it already does when chased or on a sinking pad. |

Guard (a bot never passes where a thumb can't): (1) he walks and climbs; (2+3) his place moves only while he is already on the vine; (4) he walks on instead of standing; (5) he stands further into cover and holds the stick across. Nothing credits reach, timing or a gap.

## The proof (every counts line copied from its log)
| Bar item | Result | Log |
|---|---|---|
| Toys, RED on base / GREEN on head (7 tests, adult N + kid E each; job 5 kid/child/adult both settings) | base f0aef5788 `# pass 0 # fail 7`; head ffac882c8 `# pass 7 # fail 0` | logs/toys-base-f0aef5788.txt; head: tests summary (src_game_botsLikePerson) |
| 4-7 seeds 1-40 both, every bot (S1) | PASS 260 -> **360**/360; rescues 140 -> **0**; worse 0, better 100; "on a vine ... no way on" notes 0 | logs/cmp-scratch-7856084cf-vs-0183438bd.txt, castbots/sweep-scr*-4-7* |
| 4-9 seeds 1-12 both (S1, 896213e38) | PASS 32 -> 75/108; rescues 238 -> 38; worse 0. Ring 5 (job 1's): 127 -> 3 | cmp-scratch-7856084cf-vs-0183438bd.txt |
| 4-9 seeds 1-12 both (S2, 5299a4bc4, 8d75784ef in) | PASS 45 -> **86**/108; rescues 214 -> **28**; worse 0, better 62 | cmp-scratch2-1735abf1b-vs-12947cf55.txt |
| 4-8 seeds 1-40 both (head vs base) | PASS 357 -> **360**/360; rescues 3 -> **0** (kid E 39, child N 7, 22); worse 0 | cmp-base-f0aef5788-vs-head-ffac882c8.txt |
| 4-1..4-6 seeds 1-12 both, every bot | 648 rows: PASS 648 -> 648, rescues 0 -> 0, **0 rows worse**, 0 better; 9 rows moved time only (below) | same cmp file |
| slideBots 1-12 (S1 with/without) | `540/540 PASS, valley set-backs 0` both | slideBots-scr*.txt |
| tierBots (the 200 calibration runs replay; child, middle, expert match the testers on 1-1) | tools/inspect/tierBots.test.ts EXIT 0 on head | tests summary |
| realReach | not touched: `git diff --stat f0aef5788 ffac882c8` = firsttimer.ts + botsLikePerson.test.ts only | |
| lock (16 layouts x both; base f0aef5788 recorded, head ffac882c8 checked) | `lock: 102/102 stages unchanged` | logs/lock-check-head-ffac882c8-vs-base-f0aef5788.txt, lock-record-base-f0aef5788.txt |
| tsc | clean on head (no output) | |
| test files that import firsttimer.ts (91, transitive; list logs/testfiles-91.txt), each its own process, head ffac882c8 | **88 EXIT 0**; 2 red, both INHERITED (the same subtests on base f0aef5788 alone): tools/validate/validate.test.ts `# pass 39 # fail 4` both, tools/validate/world1.test.ts `# pass 2 # fail 5` both; src/game/gen2/darkBots.test.ts hit my 30 min timeout under load (EXIT 124); re-run ALONE: head ffac882c8 `# tests 42 # pass 42 # fail 0`, base the same, every counts line identical (33 min each) -> **89 green + 2 inherited of 91** | logs/tests-head-ffac882c8-summary.txt (each file, counts line, EXIT), every file's own output in tests-head-ffac882c8-perfile.tgz, inherited-*-on-base-f0aef5788.txt, darkBots-*-alone.txt |

The 9 time-only rows (each named): 4-2 kid N s3 189.5->153.1, s5 248.3->152.6, child N s10 591.2->392.6 (faster), child N s1
357.4->401.2, s7 367.4->386.1, child E s10 293.6->307.8, s12 282.4->270.1: all job 1 (identical on 0a33a6aca alone: 4-2's moss hollows
have climbs past 500 px that the back-out now reaches). 4-1 middle N s4 149.8->157.3, expert N s6 141.5->140.6 (rock hits 3->1): the
narrowed crumble rule (identical with followVine turned off). 4-8: every row's time moved (every run passes floor V's veils; child N
median 284.5 -> 257.8 s).

## Job 6 (the lead's GO 6:44 PM): 4-9 ring 2's crumbling stepping stones (commit 55d489812, on top of the jobs 1-5 head)
- (a) **It is the bot.** DIRECT-49's `reference/qa-reports/DIRECT-49/logs/runC-thumb.txt` (5299a4bc4): a scripted thumb on the real
  InputEngine (hold right, jump at each edge; holds 0.25 and 0.45 s; with and without a 0.3/0.6 s beat) crosses these stones
  (10050..10940 Normal, 10020..10900 Easy) on both settings.
- **Cause** (not the jump's aim): in World 4 he knows the leaf. Off the ledge over the ring zone the leaf opens (`overDeep`: the zone
  270 px under the gap) and is kept held to the ground, so he glides on past the 130 px stone (kid Easy 7 on S2: x 10,162 still 11 px
  over its top, past its end at 10,150), into the zone. After that miss the jump memory turns the spot into a double, which overshoots
  further. Traced with FT_FRAMES (pad `jump` held through the whole flight).
- **Change** (firsttimer.ts, `leafDrop` and one line after the in-flight leaf hold): once the jump's own hold is over, he lets go of the
  leaf over the floor he means to land on: no deep drop under him (not `overDeep`) and that floor carries his way on (`fallsOntoWay`).
  Guard: letting go only shortens his flight; it credits no reach or timing.
- **Proof**: toy (130 px crumbling stones, 120 px gaps, 270 px over a floor, leaf known) base f0aef5788 `# pass 0 # fail 9` (the job 6
  pair: adult s1, kid s2 fall into the zone) / head `# pass 9 # fail 0` (logs/job6/toys-base-f0aef5788.txt). castBots, against base and
  against jobs 1-5 (logs/job6/cmp-vs-base.txt, cmp-vs-jobs1-5.txt):
  4-9 S2 seeds 1-12 both, every bot: PASS 45 -> **106**/108, rescues 214 -> **2** (jobs 1-5 alone: 86, 28), worse 0. **Ring 2: 0.**
  The last 2: kid N 8 x 28,491 (ring 5) and kid N 10 x 5,454 (ring 1), each "backed out by the climb ... 3 times" (he backs out cleanly,
  then misses that zone's jump 3 times); both rows had more rescues on base (8 and 9) and on jobs 1-5 (1 and 2).
  4-7 1-40 (S1): 360/360, 0 rescues, 0 worse (38 rows moved time). 4-8 1-40: 360/360, 0 worse (41 moved). 4-1..4-6: 0 worse; moved time:
  4-2 101 rows, 4-3 70, 4-6 4, 4-5 1 (every moved row, 4-1..4-9, with its time, pass, rescues, lives and floor: logs/job6/moved-rows.txt;
  0 fail, 0 rescued, 0 lose a life, 0 under the floor); 4-2's child is SLOWER: median Normal 388.2 -> 409.1 s, Easy 270.1 -> 283.8 s (none failing,
  rescued, losing a life or under the floor).
  Test files on 55d489812 (the 91 minus darkBots, each its own process): **88 EXIT 0** (botsLikePerson `# pass 9 # fail 0`, tierBots
  `# pass 9 # fail 0`); the same 2 INHERITED reds (validate `# pass 39 # fail 4`, world1 `# pass 2 # fail 5`, as on base). darkBots alone on
  55d489812: `# tests 42 # pass 42 # fail 0`, counts identical to base -> 89 green + 2 inherited of 91 (logs/job6/tests-head-55d489812-summary.txt; each file's own output in tests-head-55d489812-perfile.tgz). tsc clean.

## Job 7 (the lead's 7:58 PM, hard stop 8:38): 4-7's last moss run (commits 718e5fec8 code, 1a52cfe88 toy)
- **Cause** (DIRECT-47B's castBots on t-direct-47 692636d09: kid and adult Easy 0/40, 'fell back down from here 3 times' at x ~47,074,
  rescued at 47,853): riding the last run's dip grounded at full speed, the route's next point past the dip sits lower (the run ends on
  lip F over a catch), so the off-route rewind fired and each rewind was counted a fall back.
- **Change**: `mossRide` (grounded on a moss run, the engine's `mossPaths` read structurally, moving faster than 60 px/s the way the route
  runs from his place): the rewind is NOT counted (`const fell = far && !this.mossRiding`). My first try held the rewind itself
  (`offRoute = 0`): Easy passed, but on Normal every bot was then rescued at x ~40,355 ('an open drop ahead': his place never re-found
  past a lip), 169 rows worse; narrowed to the count only before committing. Guard: nothing is credited; only the count is skipped.
- **Proof**: toy (4-7's last run as laid on Easy, shifted by -45,750 / -4,360: moss dip, rise, lip over a catch 600 px down, a vine to the
  shrine) in botsLikePerson.test.ts: on 692636d09 WITHOUT job 7 `# fail 1` ('fell back down from here 3 times' at x 1,324, the real
  47,074 shifted), WITH `# pass 1` (logs/job7/toy-on-692636d09-*.txt). On a line whose engine has no moss (my base) it is skipped.
  4-7 1-40 both, every bot, 692636d09 + job 7 vs DIRECT-47B's own rows on 5d527c263: PASS 280 -> **360**/360, rescues 80 -> **0**,
  worse 0, no passing row's time moved. Easy kid and adult: 0/40 -> 40/40 each. 4-1..4-6 1-12 both: every row IDENTICAL to job 6's
  (time included). 4-8 1-40: every row identical to job 6's. Test files: see the STATUS line at the top.

## Found, not mine
- (was found here at the jobs 1-5 final; became job 6 above) 4-9 ring 2's stones measure 110 px on Normal and 130 px on Easy in
  S2's build (RealPlay seeds 1 and 7), not the 160 px the lead's 6:18 PM note expected.
- **castBots --input touch** on 4-8 seeds 7, 22, 39 (base): far worse than fake (13 rescues for child E s39); the lead's carried item, not chased (logs/repro/j5-cast-touch.txt).
- REL-48's page plays of 4-8 were kid Easy and adult Normal only (plays48 logs): the two child seeds had no page play to match; judged by
  what a person does. Why the page's kid Easy s39 went at x 17,153 was not traced: the headless margin was one frame (3.98 vs 3.97 s).
- Scratch-only: the 4-7 + 4-9 union leaves `src/game/journalMet.test.ts` with a type error (the two lanes' road cards); not on my branch.

## Learned
- Reading which `return {}` in `intend` fired (tag each with its line, in a throwaway tree) found job 4's cause in one run; the stand
  had looked like a vine-top problem.
- A bot fix that changes timing on one piece (the pad pause) moves rows on every level that has that piece: narrow it to the case where
  the piece really hurts him, and sweep 4-1..4-6 before calling it done.

- A time stamp is read, then written: three of my messages carried a time typed in the same step as the `date` call (5:58 for 5:57;
  8:01 twice for 8:00). Run date, read its output, then send.

## Hours and cost
Session from 5:53 PM ET (get_session created_at 22:53:42Z); GO 6:04 PM; jobs 1-5 final 7:06 PM; job 6 done 8:00 PM (about 2 h from GO). Cost: get_session shows no cost field.
