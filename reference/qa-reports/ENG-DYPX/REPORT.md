# ENG-DYPX: lane B box 4. R-165.612 (the unscaled drop band, dyPx). Branch t-eng-dypx, cut from t-eng-w3 9c01b3cc. Opus 5.5 xhigh

## EXACT NEXT STEP (written STAMP_PENDING)
NEXT_PENDING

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
- LOCK_PENDING
- D168_PENDING
- CI_PENDING

## R-165.609 (item 2): NOT STARTED in this box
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
