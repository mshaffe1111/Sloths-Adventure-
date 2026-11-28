# ENG-FLAG-c: lane B box 3, the glow marker on t-eng-w3 9c01b3cc (R-165.603 merged by hash). Branch t-eng-flag-b. Opus 5.5 xhigh

## EXACT NEXT STEP (written Sat 11/28 6:28 PM ET by `TZ=America/New_York date`)
NOT YET FROZEN, only for want of counts on the merge b814cd99 (tip 9c01b3cc merged by hash; no red so far). RUNNING on frozen
worktrees (ENG-FLAG-c's machine): the suite in 3 shards, the 16-layout lock of 9c01b3cc and of b814cd99, seedlist 1-1, generality.
DONE on b814cd99: tsc 0, dark toy 24/0, plants 3/3 (own tree), gates.yml:157's full tool line 354/0. NEXT: when they end, every
World 1 + 2 stage unchanged and only the ruled 8 World 3 stages by `glow` (the lock), suite 0 fail (known todos only) -> counts
below, commit = THE FREEZE HASH -> '@parent'; the lead starts the tails; on green, land: merge the then-tip by hash, re-check,
fast-forward t-eng-w3, `git ls-remote` equal. Ruling (a) below is NOT in this freeze: ENG-DYPX builds it after R-165.609.

## The lead's ruling (a) (its R-id the lead's): the tower flag placer falls back inside its own check's window. FOR ENG-DYPX, after R-165.609
CAUSE (n11/probe-n11.txt, on t-kit-w3a 6faf6a11 + the marker + n11/n11-probe.patch): a hard node's flag is placed ONLY in
[h - before, h - clear] = [h-2400, h-1500] (tower.ts:1479 `bestIn(h - rule.before, h - rule.clear)`), while the check accepts any flag in
[h-2400, h+150] (tower.ts:1510 `f.s <= h.s + 150 && f.s >= h.s - rule.before`). On 3-1 every clear spot before n11 lies in its last
1250 px (n10's w3-cap-steps wide pieces: n11 at s 12706, spots at s 11457 / 11848 / 12220 / 12801, none in a keep-clear zone), so
nothing is picked; the span pass (tower.ts:1483-1494) splits spans over `max` and never aims at a hard node. NOT a late take-down:
pipeline.ts:3984 took down 0 flags in 644 builds with the marker.
THE FIX (the rule's numbers unchanged; keep-clear zones still honoured through `blocked`, which builds `cands`):
1. tower.ts: export one constant for the check's late reach (the literal 150 at :1510), e.g. `HARD_REACH = 150`; :1510 reads it.
2. tower.ts:1479: `const c = bestIn(h - rule.before, h - rule.clear) ?? bestIn(h - rule.before, h + HARD_REACH);` (the latest clear
   spot in the check's own window when none stands `clear` ahead; 3-1.md:37 'respawn within ~2 s of the hard part').
3. WATCH: the min-spacing pass (:1482) may then drop the fallback flag if it stands within `min` (900) of the flag before; prove
   whether a hard node can lose its only flag that way (toy (d)) before calling it done.
4. Spread (law 10), the lead to confirm: the RUN placer has the same gap: pipeline.ts:3612-3613 `x = Math.min(sp.x1, sec.x0 - clear)`
   places only in [x0 - before, x0 - clear], its check pipeline.ts:2071 accepts [x0 - before, x0 + 150]. Same fallback, same constant.
THE TOY (tower.test.ts, beside :590's towerFlags test: zigzag(12), storeySpots, RULE at :578), red on the base first:
 (a) spots only inside the last 1500 px before a hard node: towerFlags lays a flag in [h-2400, h+150]; towerFlagBreaches empty.
 (b) the same with that late spot `blocked`: no flag there (keep-clear honoured), and the breach is named.
 (c) a spot 1500-2400 ahead AND a late one: the clear-ahead spot is still the one picked (the rule unchanged).
 (d) a fallback flag within `min` of the flag before: the hard node still has a flag in its window.
Then the real row: r1count on the kit head + this fix: 'none before the hard node' 0 of 16; plants: each of 1-2 reverted is caught;
lock vs the tip (towers that move are named, castBots 1-40 on each, D170); the whole suite (D168: tower.ts importers).
Not the FLAG_FIT fallback (stays parked as R-165.611, t-eng-flag-fallback be52e839).

## The marker (1958d6e6) and the merge (b814cd99)
zones.ts `glow?: true` on Zone; keepsClear = !(dark && glow); set where every glowworm dark is made: gen2/dark.ts (since 603: in
glowBox, the merged dark, b814cd99's one conflict), protoStage.ts glowDark + roomDark, kitStage.ts's light room. Others unmarked.

## Counts
- 1958d6e6 (box 2, files here): toy dark.test.ts red 1/2 on 47b7953e (:130, :144), green 3/3; plants 3/3; tsc 0; generality PASS;
  suite 3 shards 1396 + 1368 + 1459 = 4223 pass, 0 fail, 3 todo (suite-1958d6e6.txt); CLAUDE.md's 5 tool tests 50/0; seedlist 1-1
  PASS (161); lock vs 47b7953e 94/102 unchanged, 3-1..3-3, 3-5..3-9 in `zones` only, 256/256 equal with `glow` stripped.
  THE LEAD'S RULING: an INTENDED change (no World 3 stage ships); every World 1 and World 2 stage is in the unchanged 94.
- b814cd99 vs 9c01b3cc: tsc 0; dark.test.ts 24 pass 0 fail; plants 3/3 CAUGHT (a separate frozen tree); the FULL CI tool line
  (gates.yml:157) 354 pass 0 fail; suite, lock, seedlist 1-1, generality RUNNING (added here at the freeze).
- 3-1's real row on 6faf6a11 (n11 now filled), r1count, 16 rolls: marker 21 flags errors on 15/16, ALL 'none before the hard node
  n11'; no marker 50 on 16/16 (way apart 24, n11 23, exit 3) (n11/r1count-6faf6a11-*.txt). The cause and fix: above.

## Polish check
No stills: the marker changes which zones keep clear; no World 1 or 2 stage moves (lock), World 3 is a draft. Nothing judged by label.

## Learned
- A box's background gates die with its container (D59), and a live predecessor pushing late counts collides with its successor on
  one branch (now dispatch-packet.md: `<branch>-late`). Never plant faults in a tree a suite or lock is reading: one tree per run.
- Measure the placer against its own check: both windows read from one constant, or the placer silently refuses what the check allows.

## Suggestions
1. KIT-W3a/probe/r1.mts:54 counts every error by family (the kit's r1n.mts now does). 2. pipeline.ts:3984 takes a flag down with no
re-placement: 0 on 3-1 with the marker, but any late keep-clear zone on a tower refuses the same way (a toy in (a)'s set).
Lessons applied: D15 (probe the placer before blaming the take-down), D19, D40 (n11 waited for its brick), D59, D168, D170, rule 22.
