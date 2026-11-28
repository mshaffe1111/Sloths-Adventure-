# ENG-FLAG-c: R-165.609, a soft dip reads soft (lane B box 3, part 2). Branch t-eng-flag-609 from t-eng-flag-b 900dd8ed (code 1958d6e6). Opus 5.5 xhigh

## EXACT NEXT STEP (written Sat 11/28 5:50 PM ET, at the box line by `TZ=America/New_York date`)
NOT FROZEN: the fix is in (dddefedb) with its toy green and 4/4 plants; its D168/D170 tails are not all counted. RUNNING past the line
(started inside the box, scratch on ENG-FLAG-c's machine): the 16-layout lock of dddefedb (vs the tip 47b7953e's lock, same run as the
marker's), the hazard-ask test files (10 files), 3-1's real row with and without the fix on the kit's 797fbc25 (r1n.mts, 8 seeds x 2).
NOT STARTED (UNRUN until the marker's shards free the CPU): the full suite in 3 shards on a frozen worktree of this head; castBots 1-40
on any shipped stage the lock shows moving (D170). NEXT: (1) read the lock: every shipped stage byte-identical, or each moved stage named
and its castBots table here; (2) the suite 0 fail (R-165.576's mixer/support.test.ts:27 the one named inherited red); (3) merge the
marker's FREEZE hash into this branch by hash, re-check, FREEZE -> '@parent'.

## The fault and the fix (dddefedb)
- pipeline.ts:4387 (dialMisses, on 1958d6e6 and on the kit's 797fbc25): a node's hazard ask read each fall as 'soft' ONLY if it ended
  in a put-back, its cause if a life, and 'hurt' for EVERY other end. A dip with a floor under it (`floor`, every gap in a soft-pit
  world: manifest `pit: 'soft'` + `pitDepth`, pipeline.ts:1606) and a climb-out (`climb-out`) cost nothing yet read 'hurt', so
  `:#soft` refused 'laid hurt' and `:#hurt` passed over a dip that hurts nobody. softFalls never reached it (it only sets void falls).
- Fix, general (every world): verdicts.ts `fallHazard(d)`: a life is its cause (water, void), a heart is 'hurt' (a hurt floor:
  World 1's thorn bed `pit: 'hurt'` -> ends 'heart', dropsOf; World 3's beds on Normal the same way), every SoftEnd (put-back, floor,
  climb-out) is 'soft': the same three classes the look verdict already reads (verdicts.ts dropVerdicts `end`). pipeline.ts:4387 calls it.
- Spread (law 10): every reader of drop ends in src/ and tools/ grepped (`ends.kind`): promises11.ts:161 (heart only) and
  verdicts.ts:133/150 already classify by these three; :4387 was the only one that read 'not a put-back' as hurt.

## Counts (every claim with its line; files in this folder)
- Toy softDip.test.ts (the legs fixture = toyTower's soft-pit world, the pipeline's own path, 40 seeds x both settings):
  900dd8ed: path tests pass 0 fail 2 (softDipPath copy: :34 the hazard line 'hazard #soft: laid hurt'; :42 '#hurt' not refused), whole
  file red (no fallHazard export) (toy-red-path-900dd8ed.txt, toy-red-file-900dd8ed.txt). dddefedb: pass 3 fail 0 (toy-green.txt).
- tsc 0; generalitycheck PASS (26 literals, 26 known).
- Plants on a frozen worktree of dddefedb (planted-faults.py here: the old line back; a heart read as soft; a floor read as hurt; a
  climb-out read as hurt): CAUGHT 4 of 4, exit 0 (plants-dddefedb.txt).

## Polish check
No stills: the fix changes what a verdict reads, not a drawn pixel; whether any shipped stage moves is the lock's (above).

## Learned
- Read a classifier against the type's own union: Drop's ends are SoftEnd | LethalEnd | HeartEnd (verdicts.types.ts:49-56), so
  'not a put-back' was never the same as 'hurt'; the look verdict had the right three classes all along.
- The kit's newest head (cee3a77c) cannot be rolled on this base: w3-31-thorn-gaps throws 'no hurtFloor row' until R-165.604 (a) lands.

## Suggestions
1. nodeAsks.ts hazardMiss: name the fall kinds it accepts from one exported list (HAZARDS) and type `falls[].kind` with fallHazard's
   return, so a new end kind cannot fall through to a wrong class unseen (Architect: a type change).
Lessons applied: D15 (the toy asserts the dips ARE floors before it judges them), D19 (the pipeline's own path), D40 (built on the
frozen marker head; nothing planned replaces dialMisses this sprint), D168, D170, rule 22 (no test or rule loosened).
