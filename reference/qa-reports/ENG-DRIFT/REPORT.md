# ENG-DRIFT: a sleeping rail head never jumps (3-5 "Sleeping Vines")

**NEXT STEP:** the lead merges t-eng-headdrift (fix commit 00091bd64, report in the commit after it) into the next release batch,
after t-eng-rail (it is built on it). One hunter file and its test changed. No stage, bot or layout changed. Nothing is left open on this job.

Base 739b3ffd9 (t-eng-rail), branch t-eng-headdrift, every commit [skip ci]. Started 11:44 AM, report 12:03 PM ET (about 19 of 45 minutes).

## The WHY (CHECKED by me)
`src/game/predators/rail.ts` rest case (base :254-266, the clamp at :262). The asleep drift clamps the head onto its loop: `if (nx <= a) { nx = a; ... }`.
A head goes to sleep where it searched or looked (`sleep()` from the wary look, :297 on base). That spot can be OUTSIDE its loop. On
the next frame, rest's clamp puts it on the loop end. It moves the whole distance in ONE frame.

ENG-RAIL's own trace at 717888b01 (`ENG-RAIL/logs/trace-s32-middle-easy-base.jsonl.gz`, 3-5 seed 32 middle Easy), scanned per frame:

| frame | t | loop | head x, frame before → frame | his x |
|---|---|---|---|---|
| 2665 | 88.83 | 10250-11200 | 11644 → **11200** (444 px) | 11647 |
| 3600 | 120.00 | 13200-13700 | 13014 → **13200** (186 px) | 13040 |
| 3881 | 129.37 | 13200-13700 | 13049 → **13200** (151 px) | 13078 |

On 739b3ffd9 the same run does not reach the fault (the bots now wait). The base trace's largest asleep head move is 1 px per frame
(`trace-base` / `trace-fix`, byte-identical, 10867 frames). The fault is in the hunter, so a real player can still trigger it.

## What changed (CHECKED)
- `src/game/predators/rail.ts:258-263`: asleep and OUTSIDE its loop, it faces its loop and glides toward the near end at its rest speed
  (`def.speed.rest x speedOf`: 40 px/s Normal, 22.7 px/s Easy, so 1.33 / 0.76 px a frame). Inside the loop it drifts as before. The glide
  is the hunter's own `glide`: it stays on its rail and never enters a lantern's light, the same as the flee path's way home. Its
  waking, hearing, tell, search, tip and lights are unchanged. `resetRail` (after a catch) is unchanged.
- `src/game/railHunter.test.ts:280-340`: `driftFaults` and the new test (below).

## Proof (CHECKED by me; logs in `reference/qa-reports/ENG-DRIFT/logs/`)
| bar | base 739b3ffd9 | t-eng-headdrift | log |
|---|---|---|---|
| a. new test: the real way in (a noise past the loop end wakes it; it looks, sleeps there), every frame <= one frame of rest drift, facing and moving toward its loop, on its rail, still asleep, then it joins the loop drift; Normal + Easy, from the left + the right | **RED**: `# tests 13 # pass 12 # fail 1`, "frame 0: it moved 260.0 px (300.0 to 560.0); one frame of rest drift is 1.33" | `# tests 13 # pass 13 # fail 0` | base-red-railHunter-test.txt, fix-railHunter-test.txt |
| a. planted copy of the old clamp | n/a | caught on all 4 (Normal/Easy x left/right), asserted in the same test | fix-railHunter-test.txt |
| a+. the real frame: 717888b01 + only this rail.ts change, seed 32 middle Easy | f3600 13014 → 13200 | f3600 **13014 → 13015**, f2665 **11644 → 11643**; largest asleep move 1 px over 9050 frames; shrine 301.7 s, 0 rescues, 0 lives (main alone: 306 s, rescued x1) | trace-mainplusfix.err, trace-mainplusfix.jsonl.gz |
| b. castBots 3-5 seeds 1-40 | all 9 lines PASS 40/40, lives 0 (summary byte-identical to ENG-RAIL's fix3-35.txt) | **all 9 lines PASS 40/40, rescues 0, lives 0** | base-35.txt, fix-35.txt, *-35-rows.jsonl.gz |
| b. seed 32 middle Easy alone | shrine 362.2 s, 0 rescues, 0 lives | shrine 362.2 s, 0 rescues, 0 lives (trace byte-identical) | trace-base.err, trace-fix.err |
| c. the hunter's other tests (railHunter, railFlight, railTime, hunted, predatorWorld3, castPlay) | `# tests 56 # pass 56` | `# tests 57 # pass 57` (+1: the new test) | base-/fix-huntertests.txt |
| c. huntedBots 3-90 seeds 1-3, both settings | every tier 3/3 to the door, 0 strands | **byte-identical** to base | base-/fix-hunted.txt |
| d. the lock, 16 layouts x both settings | `lock: wrote 3264 builds of 102 stages` | same; **the two JSONs are byte-identical (102/102 unchanged)**. The lock cannot see this change: the hunter's step is play, not stage building | lock-*.txt, lock-*.json.gz |
| d. drawcheck 3-5 alone | PASS (3-5 port + land) | PASS (3-5 port + land) | base-/fix-draw35.txt |
| d. tsc / generalitycheck | | clean / PASS (26 literals, 26 known) | tsc.txt, generality.txt |

**castBots 3-5, per line (summary medians from the logs; rescues, lives and the waits from the rows, median / worst in s):**

| line | median base → fix | rescues | lives | held total base → fix | longest wait base → fix | seeds whose time moved |
|---|---|---|---|---|---|---|
| kid N | 287 → 287 | 0 / 0 | 0 / 0 | 58.4/58.6 → 58.4/58.6 | 9.6/9.6 → 9.6/9.6 | 2 (±0.2 s) |
| kid E | 351.7 → 351.7 | 0 / 0 | 0 / 0 | 129.5/130 → 129.5/130 | 13.4/13.4 → same | 0 |
| adult N | 247 → 247 | 0 / 0 | 0 / 0 | 45.5/74.2 → same | 9.6/17.4 → same | 4 |
| adult E | 274.7 → 274.8 | 0 / 0 | 0 / 0 | 53.8/144.9 → same | 13.3/24.4 → same | 3 |
| child N | 515.7 → 506.2 | 0 / 0 | 0 / 0 | 52.4/72.1 → 56.6/87.4 | 9.6/17.7 → 9.6/13.8 | 13 (tangles 21 → 16) |
| child E | 384.5 → 385.6 | 0 / 0 | 0 / 0 | 56.2/114.7 → 56.6/114.7 | 13.3/25.1 → same | 3 |
| middle N | 321.5 → 321.1 | 0 / 0 | 0 / 0 | 44.0/58.5 → 47.2/62.8 | 9.5/18.1 → 9.6/18.1 | 24 (tangles 7 → 8) |
| middle E | 359.8 → 360 | 0 / 0 | 0 / 0 | 113.7/131.4 → same | 13.4/13.4 → same | 2 |
| expert N | 292.7 → 314.2 | 0 / 0 | 0 / 0 | 56.2/75.4 → 55.8/77.2 | 9.6/18.1 → same | 21 (worst 318.5 → 317.3) |

**Did any line's median move more than 10 s? One line did: expert N, +21.5 s (292.7 → 314.2). The next largest is child N, −9.5 s (515.7 → 506.2). Every other line moved 1.1 s or less.** The runs that moved are on Normal, where heads wake, look and fall asleep outside their loops most. That is where the old jump happened.
Expert N's median jump is a split, not a slowdown. Its runs fall in two groups: 10 under 280 s and 30 over, the same count on both. The
40-run median sits in the slow group (292.6/292.7 → 303.8/314.2), and the worst run fell (318.5 → 317.3). The shortest run is 246.9 s,
so the 2-minute floor is never close.

## Found, not mine
- **A head held off by a lantern.** If a lantern's light lies between where a head fell asleep and its loop, it now waits asleep short of
  the light. The way home from flee already works this way. No head on 3-5 did this (40/40 x 9 lines, 0 rescues).
- `resetRail` (after a catch) still puts the head on its loop at once. That is the tangle's full reset, which the brief keeps out of
  this job. If the lead wants it smooth too, it is the same two lines.

## Learned
- Scan the per-frame trace for the largest move by each phase. One python pass over railTrace's output found all three jumps at once.
- When a bot fix hides an engine fault, prove the engine fix on the old base that still shows the fault, with only the engine file
  changed (717888b01 + rail.ts).

## Clock and cost
19 minutes against 45 (11:44 AM to 12:03 PM ET). get_session shows no dollar figure for this session, so I cannot report the cost.
