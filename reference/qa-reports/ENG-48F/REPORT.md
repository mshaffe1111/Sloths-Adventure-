# ENG-48F: caught in the open, the horn sends him back behind the falling water

Brief: `reference/handoffs/briefs-1215/eng-48f.txt`. Base 8fa56b976 (t-eng-48e). Branch t-eng-48f, code head 8ac91bc22.
Scratch merge for every 4-8 check: 8fa56b976 + t-direct-48 a75a47bb2, with one conflict in w4Runtime.test.ts resolved on 48E's side
(48E retired the nest test). This branch's code was applied on top at each step. The log names say which step: c8e05fc01, eeb173d02,
"eeb173d02+r3" (fb959fcc9), "grace" (45b493926) and "grace50" (8ac91bc22).
Clock (from `date`): start 6:25 PM. First report 7:24 PM. The lead's 7:07 PM ruling reached me at 7:25 PM; the fix and its checks ran to 7:39 PM.
The 1 h 15 budget ran out at 7:40 PM; the hard stop is 8:10 PM. get_session shows no cost figure.

## The lead's rulings (7:07 and 7:24 PM) and what I did
1. **The child red (keepBots test 1) is fixed in the piece, not accepted.**
   The first try was sizing the clock; every variant failed one of the two bot tests (logs/away5-*, away6-*, away7-*, stare2-*, l4a6-*,
   l5a6-*):
   - turn-away 5 s: child Normal on 4-8 7/12;
   - turn-away 6 s: child 11/12 and test 1 green, but keepBots test 3's planted half went red: with hide OFF the middle bot crosses the
     toy's 1,160 px stretch inside one 6 s turn-away, never blown;
   - turn-away 7 s: child 11/12;
   - bristle 2 s: child 6/12, test 3 red;
   - watch 4 or 5 s with a 6 s turn-away: the middle bot WITH its skill was blown on its first meeting (test 3 red).
   The trouble: any window wide enough for the child is wide enough for a fast walker who never hides.
   **What ships instead (capuchin.ts `bristleGrace`, HORN.slow 50 px/s, HORN.grace at most 4 s):** when the lookout starts to bristle at
   him in the open, the bristle gets the extra time the slowest player needs to reach the nearest water, or the end of the stretch. The
   extra ends the moment he is in the water, so only stopping there saves him; a dash through it does not.
   The widest cover-to-cover gap the rows lay is 480 px on 4-8 (17150->17750 and 16550->17150, edge to edge), not 390. The child's real
   pace on it is about 74-80 px/s, stop-start.
   70 px/s with a 3 s cap gave child Normal 9/12; 50 px/s with a 4 s cap gives 12/12 (logs/grace-cast48-childN-s1-12.txt,
   logs/grace50-childN-keepBots.txt). I picked 50/4 because it is the first setting that clears every seed with no rescue.
2. **Kept as shipped:** the bristle holds the watch only after he has dashed through its water. Easy's 2/12 hide-OFF passes (seeds 7 and
   8) are Easy's mercy (the lead, 7:07 PM).
3. **The 918 - 914 - 3 gap** in the touched run is `tools/inspect/chaseBots.test.ts:110`, a `{ todo }` test: "chase bots (OPEN, todo):
   the CHILD bot on Normal reaches the fork on 2 or more of 3 seeds". It is not this change's.

## What changed
- `src/game/capuchin.ts:110` **SCOOT** { speed 900 px/s, most 1.2 s, outside 40 px }.
  - `:112-127`: the look clock reads `s.lookFrom` when the watch was restarted. `looking`, `watchLeft` and `awayLeft` take the state.
  - `:98` **HORN.calm 0.5 s**. `:299-302`: hidden in its sight, the bristle holds; only 0.5 s still in the water settles it, so a dash
    through the water does not.
  - `:286-288`: once it has seen him dash through the water, it keeps watching until the bristle settles.
  - `:169-171`: the state fields `lookFrom` and `hid`.
- `src/game/capuchin.ts` **bristleGrace** (HORN.slow 50, HORN.grace 4, the state field `grace`): the bristle's extra time to the
  nearest cover, cleared when he is in the water. `src/game/w4Play.ts` sets it when the lookout starts to bristle, giving it the lookout's
  veils and the two ends of its stretch as cover.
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
- `src/game/hornLookRow.test.ts`: the old "stood on, it hits" test was replaced by two send-back tests. In test 3 the bristle it
  measures (still to 0.1 s) is now the stare plus the grace from 1760 to the stretch's end, 100 px: the rule changed, the check stays exact.
- New tools: `tools/inspect/scootcost.ts` (frame cost) and `tools/engine/scootshoot.mjs` (the stills).

**The rock beat stays.** 4-4 has no horn lookout to teach from (see "Found, not mine"), so I judged it from 4-8 and the toy. The horn
calls the soldiers' rock: its shadow falls ahead of him and it crashes there, which is the visible reason he runs back. It can no longer
hit him on the send-back, because he is scooted away from it and it never lands in a veil. So the hit line became your send-back line.
**The move is a scoot, not an iris:** he turns and runs back, which he can follow on screen; there is no cut.

## Proof
| Bar item | Counts line | Log |
|---|---|---|
| red/green test | on 8ac91bc22: `# tests 9 # pass 9 # fail 0` | logs/hornLookRow-after.txt |
| | on base 8fa56b976 (SCOOT and watchLeft shimmed): `# pass 7 # fail 2` ("no send-back"; "sent back to 820, not out past the stretch's start") | logs/hornLookRow-on-base-8fa56b976.txt |
| plant 1: send-back removed | on 8ac91bc22: `# pass 7 # fail 2` | logs/plant1-no-sendback.txt |
| plant 2: calm hold removed | on 8ac91bc22: `# pass 8 # fail 1` ("easy: walked on in its sight to 1881") | logs/plant2-no-calm.txt |
| hidden: untouched | test 6 green, "hidden in a veil while it watches, it never bristles and no rock comes" | same |
| keepBots.test.ts | on 8ac91bc22, with the other capuchin/w4Play files: `# tests 42 # pass 42 # fail 0` (keepBots 3/3) | logs/tests-capuchin-w4Play-8ac91bc22.txt |
| castBots 4-8 s1-12 (grace50) | **every row 12/12**, 0 strands, 0 under 2:00: kid N 167 s median / E 174, adult N 188 / E 181, child N 346.8 / E 237.6, middle N 223.9 / E 161.5, expert N 202.6 | logs/cast48-grace50-s1-12.txt |
| kid hide OFF vs ON, Normal (grace50) | OFF **0/12** pass, 7-9 rescues, 249-322 s; ON 12/12, median 167 s: the wall holds | logs/grace50-kid-hideoffN-s1-12.txt |
| kid hide OFF, Easy (eeb173d02+r3, before the grace) | OFF 2/12 pass (128.4 and 146.8 s), 10 fail; ON 12/12, median 174 s (the lead: Easy's mercy). Not re-run with the grace | logs/skills48-kid-hideoff-eeb173d02+r3-s1-12.txt |
| bots48 fake 1-12, horn toy (grace50) | `bots48 seeds 1-12 input fake: 216/216 PASS` | logs/bots48-horn-fake-grace50-s1-12.txt |
| tsc | `npx tsc --noEmit -p .`: clean on 8ac91bc22 | |
| touched.ts | ran on 238a13a06 (before the grace and the hold rule), first line `# touched 238a13a06 base 8fa56b976`; 84 files: `# tests 918 # pass 914 # fail 3`, 1 todo (above). The reds: keepBots 1 (fixed since, row above) and w4Runtime's "a guard (4-8)" and "the flags (World 4)", INHERITED (`# pass 0 # fail 2` on 8fa56b976 alone: "Cannot read properties of null (reading 'w4')"; both pass on the scratch merge). NOT re-run whole on 8ac91bc22 (about 40 minutes); its capuchin and w4Play files were (row above) | logs/touched-238a13a06-base-8fa56b976.txt, logs/inherited-w4Runtime-on-base-8fa56b976.txt |
| lockall 16 | record on 8fa56b976: "lock: wrote 3264 builds of 102 stages". Check on fb959fcc9: "lock: 102/102 stages unchanged". Check on 45b493926: **"lock: 102/102 stages unchanged"**, EXIT 0. Check on the code head 8ac91bc22 (first line `# lockall check head 8ac91bc22 base 8fa56b976`): **"lock: 102/102 stages unchanged"**, EXIT 0. 8ac91bc22 differs from 45b493926 only in HORN.slow and HORN.grace, which only bristleGrace reads, at run time (grep) | logs/lockall-record-8fa56b976.txt, logs/lockall-check-*.txt |
| frame cost | headless step median: send-back frame 0.034 ms, scoot frames 0.019 ms, plain 0.019 ms (on 0956abfea). No drawing added, so drawcheck was not run | logs/scootcost.txt |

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
- castBots' child tier walks stop-start at about 75 px/s. A wider window for it is a wider window for a fast walker who never hides;
  time that ends when he reaches cover tells the two apart.
