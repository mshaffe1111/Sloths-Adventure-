# ENG-48F: caught in the open, the horn sends him back behind the falling water

Brief: `reference/handoffs/briefs-1215/eng-48f.txt`. Base 8fa56b976 (t-eng-48e). Branch t-eng-48f, head fb959fcc9 (+ this report).
Scratch merge for every 4-8 check: 8fa56b976 + t-direct-48 a75a47bb2. One conflict, in w4Runtime.test.ts, was resolved on 48E's side
(48E retired the nest test). Then this branch's commits were cherry-picked onto it: c8e05fc01, then eeb173d02, then fb959fcc9's rule
applied on top ("eeb173d02+r3" in the log names).
Clock (from `date`): start 6:25 PM, report final 7:24 PM by date (inside the 1 h 15 budget). get_session shows no cost figure.

## Open for the lead (two calls I did not make)
1. **Child tier on 4-8 Normal: 0/12, every seed rescued 1-4 times** (logs/cast48-eeb173d02+r3-s1-12.txt). Every seed still reaches the
   shrine, and there are 0 strands. This is MINE: DIRECT-48's cast-s1-2 had child Normal at 2/2, ~157 s, and the toy 4-64 with the child
   on base passes 48/48 (logs/bots48-horn-child-on-base-8fa56b976.txt).
   Cause, CHECKED by a trace on seed 4: the child's thumb is stop-start, about 90 px/s on average. It sets off as the lookout turns away,
   but from the stretch's start (14810) to the first veil (15200) it is still ~36 px short when the 4 s turn-away and the 0.9 s bristle
   run out. It is sent back, and the same thing happens again 8.1 s later. No change to the bot fixes this: at its own pace the gap does
   not fit one turn-away.
   Options: (A) accept it (Easy is for that player; the child on Easy is 11/12); (B) level data on t-direct-48 (not mine), either a longer
   turn-away on Normal for 4-8's horn row or a first veil nearer the stretch's start. I recommend (A).
   keepBots.test.ts test 1 is red for the same reason (horn toy, child, Normal, sideways, seed 1: one rescue).
2. **Kid tier, hide OFF, on Easy: 10/12 fail, but 2/12 pass faster than with hide ON** (seed 7 at 128.4 s and seed 8 at 146.8 s, against
   the hide-ON median of 174 s).
   Seed 7, traced: it is never blown. It is seen late in a watch, so the 3 s watch ends before Easy's 1.8 s bristle does, and it walks on
   through the 4 s turn-away.
   Closing this needs "a bristling lookout never turns away". I built that, and it gave Easy hide OFF 0/12
   (logs/skills48-kid-hideoff-c8e05fc01-s1-12.txt). But it also blows the middle bot on the horn toy the first time it meets the lookout,
   before Dot has told it to hide. That turns keepBots test 3 ("with the skill, never seen") red. I did not change that test.
   What ships instead: the hold applies only once the lookout has seen him dash through its water during the bristle.
   Your ruling: keep this, or take the full hold and rule on keepBots test 3.

## What changed
- `src/game/capuchin.ts:110` **SCOOT** { speed 900 px/s, most 1.2 s, outside 40 px }.
  - `:112-127`: the look clock reads `s.lookFrom` when the watch was restarted. `looking`, `watchLeft` and `awayLeft` take the state.
  - `:98` **HORN.calm 0.5 s**. `:299-302`: hidden in its sight, the bristle holds; only 0.5 s still in the water settles it, so a dash
    through the water does not.
  - `:286-288`: once it has seen him dash through the water, it keeps watching until the bristle settles.
  - `:169-171`: the state fields `lookFrom` and `hid`.
- `src/game/w4Play.ts`
  - `:567`: `noteCover` records the last calm cover on the lookout's floor: a veil's middle, or 40 px past the end of its stretch.
    A veil he dashed through while it bristled does not count (`:945-960`).
  - `:591`: the blow calls `sendBack` (`:966-982`). The target is the last cover; if none was noted, the nearest cover behind him, never
    ahead. The lookout's watch restarts at the blow, and its rest timer is cleared.
  - `:638-660`: each frame of the scoot sets his speed and facing toward the water and holds his steering (`knocked`). The last step is
    one frame's run. On arrival the watch restarts and the horn pose ends.
  - `:359`: a rock that hits him now uses the plain rock line. The horn rock is kept and still falls where he was heading (see below).
- `src/game/dotLinesData.ts:384`: **w4.hornHit = "It spotted you! Back behind the falling water."** (your words), said at the send-back.
- `tools/inspect/firsttimer.ts:3835-3841`: the hide skill reads the restarted clock, and after a send-back it forgets the cover it had
  set off for.
- `src/game/hornLookRow.test.ts`: the old "stood on, it hits" test was replaced by two send-back tests.
- New tools: `tools/inspect/scootcost.ts` (frame cost) and `tools/engine/scootshoot.mjs` (the stills).

**The rock beat stays.** 4-4 has no horn lookout to teach from (see "Found, not mine"), so I judged it from 4-8 and the toy. The horn
calls the soldiers' rock: its shadow falls ahead of him and it crashes there, which is the visible reason he runs back. It can no longer
hit him on the send-back, because he is scooted away from it and it never lands in a veil. So the hit line became your send-back line.
**The move is a scoot, not an iris:** he turns and runs back, which he can follow on screen; there is no cut.

## Proof
| Bar item | Counts line | Log |
|---|---|---|
| red/green test | after: `# tests 9 # pass 9 # fail 0` | logs/hornLookRow-after.txt |
| | on base 8fa56b976 (SCOOT and watchLeft shimmed): `# pass 7 # fail 2` ("no send-back"; "sent back to 820, not out past the stretch's start") | logs/hornLookRow-on-base-8fa56b976.txt |
| plant 1: send-back removed | `# pass 7 # fail 2` | logs/plant1-no-sendback.txt |
| plant 2: calm hold removed | `# pass 8 # fail 1` ("easy: walked on in its sight to 1881") | logs/plant2-no-calm.txt |
| hidden: untouched | test 6 green, "hidden in a veil while it watches, it never bristles and no rock comes" | same |
| castBots 4-8 s1-12 | 0 strands; under 2:00: 0 in every row. kid N 12/12 (median 167 s), kid E 12/12 (174), adult N 12/12 (188), adult E 12/12 (181), middle N 12/12 (224), middle E 12/12 (161.5), expert N 12/12 (203), child E 11/12 (seed 12 rescued x1), **child N 0/12** (rescued x1-x4, see Open 1) | logs/cast48-eeb173d02+r3-s1-12.txt |
| kid hide OFF vs ON | Normal: OFF 0/12, 7-10 rescues, 248-330 s, vs ON 12/12, median 167 s. Easy: OFF 2/12 pass (128.4 and 146.8 s), 10 fail, vs ON 12/12, median 174 s (see Open 2) | logs/skills48-kid-hideoff-eeb173d02+r3-s1-12.txt |
| bots48 fake 1-12, horn toy | 208/216. All 8 failures are child Normal (16/24); every other bot and setting 24/24. Run on c8e05fc01 | logs/bots48-horn-fake-c8e05fc01-s1-12.txt |
| keepBots.test.ts | pass 2, fail 1 (child Normal on the horn toy, Open 1) | logs/keepBots-eeb173d02+r3.txt |
| test files (capuchin, w4Play and dotLines importers, 4-8) | 282 tests, pass 280, fail 2 (keepBots 1 and 3; test 3 was fixed by fb959fcc9's change, see the row above). Run on c8e05fc01 | logs/tests-c8e05fc01.txt |
| capuchin and w4Play test files on the code head | on fb959fcc9: capuchin, w4Play, hornLookRow, lookoutRow, momentCamera and keepArt tests: 39 tests, 39 pass, 0 fail | logs/tests-capuchin-w4Play-fb959fcc9.txt |
| tsc | `npx tsc --noEmit -p .`: clean | |
| touched.ts | first line `# touched 238a13a06 base 8fa56b976`; 84 files: `# tests 918 # pass 914 # fail 3`. The 3 reds: keepBots test 1 (the child, MINE, Open 1). w4Runtime's "a guard (4-8)" and "the flags (World 4)" are INHERITED: on 8fa56b976 alone they give `# pass 0 # fail 2`, "Cannot read properties of null (reading 'w4')" (48E retired the old 4-8; both pass on the scratch merge, logs/tests-c8e05fc01.txt). (918 - 914 - 3 = 1: my log filter kept no `# todo` line, so that one is unaccounted for, not hidden) | logs/touched-238a13a06-base-8fa56b976.txt, logs/inherited-w4Runtime-on-base-8fa56b976.txt |
| lockall 16 | record on 8fa56b976: "lock: wrote 3264 builds of 102 stages"; check on fb959fcc9: **"lock: 102/102 stages unchanged"**, EXIT 0 (its "gen2 gained verdicts and drops (not hashed)" line is the tool's own note) | logs/lockall-record-8fa56b976.txt, logs/lockall-check-fb959fcc9-vs-8fa56b976.txt |
| frame cost | headless step median: send-back frame 0.034 ms, scoot frames 0.019 ms, plain 0.019 ms. No drawing added (the send-back only moves him), so drawcheck was not run | logs/scootcost.txt |

## Pictures
`stills/`: the send-back mid-move on the toy 4-64 and on 4-8's floor V, upright and sideways (logs/stills-4-64.txt, logs/stills-4-8.txt).
On the toy (logs/stills-4-64.txt: x 1703 / 1676 of 1860 -> 1560, vx -787, facing -1) he faces back toward the water, mid-stride.
At the held frame on 4-8 (logs/stills-4-8.txt: x 16772 of 17060 -> 16610, vx -787, facing -1) he faces back toward the water, mid-stride.
My first 4-8 shots (held at 0.4 and 0.65 of the way, facing not logged) showed him standing and facing forward while he moved. I could
not find out why and dropped them; the re-shoot with his facing logged is right. If the lead sees the forward-facing pose on a phone, it
is that open question.
Dot's card in the stills is the bristle line ("It's looking! Hide behind the falls!"). The send-back line comes after it.

## Found, not mine
- **4-4 has no horn lookout.** On trial-0.10.14 and t-direct-44, level44's "horn" is the winch horn; `git grep "job: 'horn'"` finds
  nothing there. On this base, 4-4 is the rolled proto plan. So "every horn stretch" here means 4-8's floor V and the toy 4-64. castBots
  on 4-4 was not run: nothing in it reaches this code.
- The scratch merge conflicts in w4Runtime.test.ts: t-direct-48 keeps the nest test that 48E retired. The release merge must take 48E's
  side.

## Learned
- A horn lookout's bristle used to reset on any moment out of sight, so on Easy's 1.8 s bristle a walker darting veil to veil was never
  blown. Test "dash through the water" separately from "stop in the water".
- castBots' child tier walks stop-start at about 90 px/s. Any "back to cover" rule must fit that pace into one turn-away, or the child
  loops.
