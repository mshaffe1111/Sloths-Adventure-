# ENG-DYPX: lane B box 4. R-165.612 (the unscaled drop band, dyPx). Branch t-eng-dypx, cut from t-eng-w3 9c01b3cc. Opus 5.5 xhigh

## EXACT NEXT STEP (written Sat 11/28 6:30 PM ET by `TZ=America/New_York date`; t-eng-w3 still 9c01b3cc by ls-remote)
ITEM 1 (R-165.612) NOT YET FROZEN, ONLY FOR WANT OF THREE RUNNING GATES, no red seen. Code head 67fafe60 (frozen worktree, chattr).
RUNNING on frozen 67fafe60 (counts go to t-eng-dypx-late if they end past the line): (a) the lock: DONE, 0 of 3264 builds moved
(below); (b) the D168 set = the 293 test files that import pipeline.ts or types.ts (`git grep` of the import, d168.txt), at 394 ok 0 not ok;
any red is run ALONE on a worktree of 9c01b3cc and named inherited or mine with its file:line; (c) the full CI tool line (gates.yml:157).
On all three green: FREEZE = 67fafe60 (+ this report) -> '@parent' with the hash.
ITEM 2 (R-165.609): start from t-eng-flag-609-late b6869e45 (the lead's message, read 6:22 PM ET). Its 5 plants (ENG-FLAG-609/planted-faults.py, the
5th = a bed typed as a dip in dropsOf) on a worktree of b6869e45: CAUGHT 5 of 5 (plants609-b6869e45.txt), DONE. Then: merge the landed t-eng-w3 tip by hash once the glow
marker has landed on it (not yet: 9c01b3cc); prove World 1's hurt pits and World 3's Normal thorn beds read HURT (plants 2 and 5);
the lock vs the base; castBots on any shipped stage that moves (D170); the D168 set; the CI tool line; FREEZE -> '@parent'.
ITEM 3 (the lead, 6:27 PM: the flag placer's fallback): tower.ts:1477 `bestIn(h - rule.before, h - rule.clear)` places a hard node's
flag only in [h-2400, h-1500]; towerFlagBreaches tower.ts:1513 accepts [h-before, h+150]. FIX: `?? bestIn(h - rule.before, h + 150)`
(latest clear spot inside the check's own window; `blocked` already drops keep-clear spots), with the 150 shared by ONE named const
for both lines. Red toy first: a route whose only spots before a hard node lie in its last 1250 px (towerFlags + towerFlagBreaches
directly), planted; then the min-prune loop (tower.ts:1481) must not drop the fallback flag; the lock (only stages laid as towers may move, each named);
read ENG-FLAG-c's plan at the top of t-eng-flag-b's ENG-FLAG/REPORT.md first (not yet written at 6:30 PM).

## What landed (code head 67fafe60, R-165.612 only)
- types.ts PlaceRule (jump | double): `dyPx?: [number, number]`, documented beside gapPx. An Architect-level type field the packet
  commissions (gapPx's twin); named here so the Critic sees it.
- pipeline.ts layLocal (the jump/double/pit branch, the old `dy *= T.rise` line 1430): `dyPx` is drawn ONCE, as a dy band is (one
  `roll(rng, band)`), and is NOT multiplied by the tempo's `rise`; refused by name when (a) `dy` and `dyPx` are both declared, (b) the
  rise cap or a bounce lip would clamp it (`... dyPx A-B is past the jump's rise cap (laid X px, drew Y px)`), so a band is laid
  exactly or the section fails, never quietly moved. A brick with no dyPx runs the same lines as before (the lock below).
- New test src/game/gen2/dyPx.test.ts (4 tests, the gapPx.test harness).

## Counts (every claim with its line; files in this folder)
- Toy, base 9c01b3cc + the test file only (fresh worktree): pass 1 fail 3: dyPx.test.ts:35 (drops 0, dyPx unread), :47 (the stream),
  :51 (no refusal); test 2 (the defect: dy 230-250 at rise 1.35 lays > 300) green both ways (toy-red-9c01b3cc.txt).
  67fafe60: pass 4 fail 0 (toy-green-67fafe60.txt).
- Plants on a worktree of 67fafe60, each alone (plants.txt): tempo scales dyPx again -> fail 1; dyPx unread -> fail 3; the clamp
  refusal off -> fail 1; the both-declared refusal off -> fail 1. CAUGHT 4 of 4.
- tsc exit 0 (frozen 67fafe60); generalitycheck PASS (68 engine files, 26 literals, 26 known).
- Lock, lockall --layouts 16 --out on frozen 9c01b3cc and frozen 67fafe60: 3264 builds of 102 stages each, 0 builds moved, 0 stages
  moved; the two files are byte-identical (sha256 0bef21aeb5bb4ccd both) (lock-67fafe60-vs-9c01b3cc.txt, lockdiff.py).
- D168_PENDING
- CI_PENDING

## R-165.609 (item 2): plants 5/5 run; the merge waits on the glow marker
Its first step is "merge the landed tip by hash (the glow marker lands before it)"; t-eng-w3 is still 9c01b3cc (ls-remote at the
freeze), so the marker has not landed. ENG-FLAG-c's branch t-eng-flag-609 is 13cbb336 (fetched, its REPORT read).

## Polish check
No stills: dyPx is declared by no registered brick yet, so no screen moves (the lock); 3-1's drops move when the kit declares it.

## Learned
- A band a kit declares in pixels must bypass every stage-wide scale, or the kit's numbers are only suggestions: gapPx did it for the
  gap; the same tempo also scaled the drop. Grep for `T.` multipliers in layLocal before calling any pixel field exact.
- A pixel band the lay can't hold should fail by name, never be clamped: the old riseCap clamp would have silently moved a dyPx rise.

## Proposed rule changes (level.md, the lead's call)
- A kit that needs a DEPTH (a drop, a shelf under a sight limit) declares `dyPx`, never `dy`: `dy` keeps the roll's tempo spread.

## Suggestions
1. KIT-W3a: move 3-1's declared drops (a->b 160-180, c->d 230-250) and the puff shelf (230-250) from dy to dyPx; check SectionTemplate
   .drop still agrees (dropSeen's DROP_TOL 12 then holds without the tempo spread).
