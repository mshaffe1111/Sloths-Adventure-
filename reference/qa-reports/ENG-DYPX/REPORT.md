# ENG-DYPX: lane B box 4. R-165.612 (the unscaled drop band, dyPx). Branch t-eng-dypx, cut from t-eng-w3 9c01b3cc. Opus 5.5 xhigh

## EXACT NEXT STEP (rewritten Sat 11/28 7:23 PM ET by `TZ=America/New_York date`, past the 6:40 line: late counts, pushed to t-eng-dypx-late)
ITEM 1 (R-165.612) FROZEN: code 67fafe60, every gate on its frozen worktree green (counts below; no red of mine; 2 inherited reds,
each red alone on 9c01b3cc). NEXT (the lead): the LANDING merges the then-tip of t-eng-w3 by hash (4c7712a9 at 6:37 PM ET, R-165.601
+ R-165.597) and re-checks the files either side changed; then the kit (KIT-W3a) moves 3-1's drops and puff shelf from dy to dyPx.
ITEM 2 (R-165.609): from t-eng-flag-609-late b6869e45: its 5 plants CAUGHT 5 of 5 (plants609-b6869e45.txt). Lands after the glow
marker (the lead, 6:37 PM ET). Left: merge the landed tip by hash; World 1's hurt pits and World 3's Normal thorn beds read HURT
(plants 2 and 5 hold it); the lock; castBots on any shipped stage that moves (D170); the D168 set; the CI tool line; FREEZE.
ITEM 3 (the flag placer's fallback, R-165.617): moved to ENG-FLAGFB by the lead (6:37 PM ET). My read for it: tower.ts:1477 places
in [h-before, h-clear] only; tower.ts:1513 accepts [h-before, h+150]; the fallback is `?? bestIn(h - rule.before, h + 150)`, one
shared const for 150, and the min-prune loop (tower.ts:1481) must not drop it.

## LANDING (Sat 11/28 7:32 PM ET, the lead's order): t-eng-w3 68bd86b2 (the glow marker) merged BY HASH into 5a8429a7 = merge b1e1937f
No src/tools overlap (theirs: dark.ts, zones.ts, kitStage.ts, protoStage.ts, firsttimer.ts, dark.test, darkBots.test; mine: pipeline.ts,
types.ts, dyPx.test); one note conflict (engine-core.md, both new top sections kept). On frozen b1e1937f: tsc exit 0; generalitycheck
PASS (26/26); dyPx + gapPx + tempo + dark + darkBots tests 74/74, 0 fail; the 9 test files importing tools/inspect/firsttimer.ts 66/66,
0 fail (no glowStops test exists). Then t-eng-w3 fast-forwarded to this head.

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
- D168 set (the 293 test files that import pipeline.ts or types.ts, d168-files.txt) on frozen 67fafe60: tests 2228, pass 2224,
  fail 2, todo 2 (d168-67fafe60.txt). Both reds INHERITED, each red alone on frozen 9c01b3cc: mixer/stumps.test.ts:40 ('no log on a
  stump was laid'), mixer/support.test.ts:27 ('no seated island-earth stone in gen2 1-1 seeds 1-24', R-165.576's named red).
- CI tool line (gates.yml:157, the whole line) on frozen 67fafe60: tests 355, pass 354, fail 0, todo 1 (chaseBots.test.ts:110,
  declared todo on the base) (ciline-67fafe60.txt).
- timecheck and roadmapcheck: UNRUN here (a shallow clone; both need full history, CI runs them).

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
