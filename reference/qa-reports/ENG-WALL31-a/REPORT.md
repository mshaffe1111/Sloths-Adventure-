# ENG-WALL31-a: R-165.672 walledEnd reads the engine's real wall

Branch t-eng-wall31, from t-eng-w3 1451a3bfa. Code fix at ba060c5c5; the realPlay-flown test at 797b4030d.

## EXACT NEXT STEP (stamped Thu Dec  3 14:37:21 EST 2026, at the box line)

Runs started in this container keep going and write into `logs/` (each ends `EXIT n`); the scratch trees are in /tmp/claude-0/-home-user-Sloths-Adventure-/9f07bb63-9acf-5f8a-9476-d59a0dd28400/scratchpad/ (base = 1451a3bfa,
fix = ba060c5c5, kit = the scratch merge 27e033551 = t-kit-w3a 70878980 + ba060c5c5, never pushed; kitbase = 70878980). In order:
1. THE LOCK. Base done: `logs/lock-base-1451a3bfa.txt` 'lock: wrote 3264 builds of 102 stages EXIT 0', json pushed as
   `logs/lock-base-1451a3bfa.json`. Fix: `logs/lock-fix-ba060c5c5.txt` (json /tmp/claude-0/-home-user-Sloths-Adventure-/9f07bb63-9acf-5f8a-9476-d59a0dd28400/scratchpad/lock-fix.json). When it ends EXIT 0: copy the json to
   `logs/lock-fix-ba060c5c5.json`, run `node reference/qa-reports/ENG-LINE31-h/probe/lockdiff.mjs logs/lock-base-1451a3bfa.json
   logs/lock-fix-ba060c5c5.json > logs/lockdiff-base-vs-fix.txt`, and name every moved stage and part in this REPORT with why (only the
   towers read walledEnd: expect 1-4, 2-6 and World 3's 3-x; anything else moving is a defect to trace).
2. SHIPPED MOVERS. For each moved 1-x / 2-x stage: `npx tsx tools/engine/seedlist.ts <id> --check` on base and on fix (each tree), and
   `npx tsx tools/inspect/castBots.ts --stage <id> --seeds <the moved layouts> --setting both` before/after (D170). Two long runs at a time.
3. THE 31 READER FILES, each alone: `logs/base/SUMMARY.txt` vs `logs/fix/SUMMARY.txt` (dark.test.ts base: tests 25 pass 25). When both end
   'LANE DONE', compare file by file (each file's base count is the base line); a fix red is re-run ALONE on a quiet CPU before it is read
   (6+ runs shared 4 CPUs), then judged a real move or fixed.
4. THE BAND COUNT (the lead's ruling (2); bar 0): `logs/bandscan-3-1-KITMERGE-27e033551.txt` (3-1, 100 layouts x Normal, Easy on the merge),
   `logs/bandscan-1-4-FIX-ba060c5c5.txt`, `logs/bandscan-2-6-FIX-ba060c5c5.txt`. Their last line counts ends 'in the wrong-OPEN band' and
   'of them the wall band'; every BAND line names layout, seed, setting and the end. Any count above 0 goes to the lead as its own defect,
   by seed (no loosening, no re-read). Before: `logs/bandscan-3-1-KIT-70878980.txt` = 200 rolls built, 0 refused, 29153 run ends.
5. THE REFUSED 3-1 PLAN (the lead's ruling (1): do NOT rebuild 3-1's list): copy every 'REFUSED layout <n> seed <s> <setting>: ...' line
   of `logs/bandscan-3-1-KITMERGE-27e033551.txt` into this REPORT (first seen: Easy, 'tower: unmendable miss: tower: a blind running
   walk-off off the piece at x 881-1123, y 2717: 498 px to its landing (in view: within 300)'), with a note that ENG-EASY31-b's rule 4d
   toWall (80733d182) lands in the same batch and may mend that end. Cross-check with `logs/seedlist-3-1-check-KIT-70878980.txt` vs
   `logs/seedlist-3-1-check-KITMERGE-27e033551.txt` (their 'refused by each name' line is the refusal-by-cause table, before vs after).
6. Push the logs (`git ls-files reference/qa-reports/ENG-WALL31-a/logs` names each), message '@parent' with every count line.

## THE BAND COUNT and THE REFUSED PLAN (measured Thu Dec  3 14:37:56 EST 2026; the lead's rulings (1) and (2))

| stage | tree | rolls | refused | run ends | in the wrong-OPEN band | readings moved base -> fix | log |
|---|---|---|---|---|---|---|---|
| 3-1 | kit 70878980 (before) | 100 layouts x Normal, Easy | 0 | 29153 | 0 | (none: same walledEnd) | logs/bandscan-3-1-KIT-70878980.txt |
| 3-1 | scratch merge 27e033551 (after) | 100 layouts x Normal, Easy | 1 | 28997 | **7** | walled->OPEN 1135, open->WALLED 20 | logs/bandscan-3-1-KITMERGE-27e033551-v1.txt |
| 1-4 (shipped) | fix ba060c5c5 | 200 seed x setting rolls | 0 | 16034 | 0 | walled->OPEN 1363, open->WALLED 0 | logs/bandscan-1-4-FIX-ba060c5c5.txt |
| 2-6 (shipped) | fix ba060c5c5 | 200 seed x setting rolls | 0 | 10048 | 0 | walled->OPEN 3000, open->WALLED 0 | logs/bandscan-2-6-FIX-ba060c5c5.txt |

The band is read with Easy's hang (HANG.off: a >= 50 px wall 30.4-34.8 px past the end, or wood within the 14 px catch 22.9-31.7 px past
it). **3-1 is over the bar (0): 7 ends, a defect for the lead, by seed** (the kit's playSeedFor('3-1', layout)):
- layout 11, seed 31, Normal: end x 719, y 8323, left
- layout 49, seed 135, Normal: end x 770, y 7778, right
- layout 55, seed 151, Easy: end x 541, y 10594, left
- layout 61, seed 181, Easy: end x 703, y 8237, right
- layout 63, seed 183, Easy: end x 680, y 9453, right
- layout 84, seed 237, Easy: end x 530, y 9257, left
- layout 96, seed 272, Normal: end x 624, y 7469, left
Which band each is in (wall or step on) prints in the rerun `logs/bandscan-3-1-KITMERGE-27e033551.txt` (running at the line). The shipped
towers 1-4 and 2-6 have none.

THE REFUSED PLAN (do not rebuild; the 12-04 batch's one kit rebuild re-checks it by name): 3-1 layout 26, seed 73, Easy: "gen2 3-1 (easy):
Normal's plan refused on Easy: tower: unmendable miss: tower: a blind running walk-off off the piece at x 881-1123, y 2717: 498 px to its
landing (in view: within 300)". An end the base read walled is open to the engine there, and the lay cannot mend the drop. ENG-EASY31-b's
rule 4d toWall (80733d182: going down, an end no bough fits under within 180 px of its wall runs on into the wall) lands in the same batch
and may be what mends that end; not merged here.

## What was wrong (root cause)

walledEnd (tower.ts) modelled the wall as "any wood but crumbling/bouncy, more than 8 px over his feet, whose body overlaps his 48 px,
within 22 px past the end". The engine's side-wall pass (engine.ts "Solid ground blocks", physics.ts blockBeside) only stops him at a
`solid`, unbroken piece at least WALL_H (50 px) thick, and stops his MIDDLE 19 px (half) short of its face, while he still stands while his
middle is within his hang (STAND_SIDE 0.26 x 44 = 11.4 px, more with the early help or Easy) of the end. So the old reading was wrong
both ways: walls under 50 px he walks under (read walled: a real way off skipped), and logs 23-30 px off that do stop him (read open).
The rule was written from the ENG-DARK box 17 shapes and its pins were never flown.

Two more engine facts found by flying, both now in walledEnd:
- the wall pass meets him with one frame's gravity already in his feet (2.8 px at 30 fps), so a log whose underside is 1-2 px into his
  head does not stop him, 3 px does (WALL_SINK = PHYS.gravDown x dt^2, the larger SIM_DTS step);
- THE STEP ON: any non-crumbling wood whose top is within the floor's 14 px catch (CATCH_DROP) over his feet catches his feet as he walks
  into it (onFloor), thin or thick: a 24/40 px bough 9-15 px up steps him up; 18 px up he walks under it. Within 2 x his hang of the end
  he meets it before his middle leaves: no way off. The base read this band walled by accident; step 1 (33fd7d515) dropped it (a
  regression, caught by flying it); ba060c5c5 keeps it.

## The fix (tower.ts walledEnd, one function; every reader moves with it)

walled = some piece past the end, unbroken, top more than SLOT.step (8 px) over his feet, and EITHER the engine's wall (solid, height
>= WALL_H, underside below his head line y + WALL_SINK - BODY_H, its near face within WALL_HALF 19 + hang of the end) OR the step on
(not fragile/bouncy, top within CATCH_DROP 14 px over his feet, within 2 x hang of the end). `hang` defaults to HANG.fall (Normal, no
help: the least), the tower's rule for a fall that must be caught: the FEWEST walls are read, so an end the engine might walk him off
is judged, never skipped. An optional `hang` argument lets a caller read with HANG.off.

## Proof (counts, each file alone; expected counts name their base log)

| run | tree | result | log |
|---|---|---|---|
| tower.test.ts, pattern `R-165.672\|a walled end is no way off` | base 1451a3bfa (fix's test file copied in) | tests 2 pass 0 fail 2, at '40 px bough ... OPEN' and 'flush with a 24 px bough 62 px up: OPEN' | logs/RED-on-base-1451a3bfa.txt |
| same | PLANT 33fd7d515 (no step on) | tests 2 pass 1 fail 1, at '24 px bough 10 px up, flush: he steps up onto it' | logs/PLANT-no-step-on-33fd7d515.txt |
| same | fix 797b4030d | tests 2 pass 2 fail 0 | logs/GREEN-on-fix-tower.test.txt |
| walledFlown.test.ts (new: 15 shapes x both ends flown on realPlay 3-5, exact; never a wall read where he walks off on 3-5 and 3-1; the band named) | base 1451a3bfa | tests 2 pass 0 fail 2, first at 'walledEnd, left end: ENG-LINE31-h: a 40 px bough' | logs/walledFlown-RED-on-base-1451a3bfa.txt |
| same | fix 797b4030d | tests 2 pass 2 fail 0 (3.0 s) | logs/walledFlown-FIX.txt |
| probe/wallfly.mts (16 shapes, realPlay 3-1) | base 1451a3bfa | AGREE 8 DIFFER 8 | logs/wallfly-BASE-1451a3bfa.txt |
| same | fix | AGREE 14 DIFFER 2 (both the fewest-walls band, below) | logs/wallfly-FIX.txt |
| tsc --noEmit | fix 797b4030d | EXIT 0 | logs/tsc-FIX.txt |
| D168 text-readers (hurtFloor first, the gates.md grep, cameraWall; 16 files each alone) | fix (code 797b4030d) | TOTAL tests=224 pass=224 (expected 224, base reference/qa-reports/LAND-1202-a/logs/p03-d168-text-readers.txt on origin/t-batch-1202) | logs/d168-text-readers-FIX-1a2583db7.txt |
| dark.test.ts alone (first reader file through both lanes) | base 1451a3bfa | tests 25 pass 25 fail 0 | logs/base/src_game_gen2_dark.test.ts.txt |
| 31 reader files alone, lockall, 3-1 seedlist, band scan | see EXACT NEXT STEP | running | logs/ |

## Pins corrected by flight (the lead's ask (1))

tower.test.ts:297, 'flush with a bough 62 px up: walled' (a 24 px bough, top 62 px over his feet, flush with the end 408 at y 753). Re-pinned
to OPEN only because the real engine walks him under it and off the end. The proof re-runs every time: walledFlown.test.ts flies the same
shape (moved to the shared toy run: a 24 px bough 62 px up, flush) on realPlay, both ends, and asserts the engine's outcome AND walledEnd's.
The flight lines:
- BEFORE (base 1451a3bfa): `DIFFER engine OPEN (he falls: at x 644.2 his feet are 9 px under the run) | walledEnd WALLED | tower.test pin: 24 px bough 62 px up, flush`
- AFTER (fix): `AGREE  engine OPEN (he falls: at x 644.2 his feet are 9 px under the run) | walledEnd OPEN | tower.test pin: 24 px bough 62 px up, flush`
The other two pins stand, both flown: '17 px from a 90 px log 73 px up: walled' (he stops at x 680) and '28 px off: he goes by' (he falls).

## Which way a wrong OPEN read errs, reader by reader (the lead's ask (2))

The fix reads OPEN, where the engine can still hold him, in a band only: a >= 50 px wall whose face is 30.4-34.8 px past the end (held
only by the early help or Easy's wider hang: 3-1 Normal to 31 px, 1-4 Normal to 34 px, Easy to 34.8), and wood within the 14 px catch
22.9-~32 px past the end (caught in his first falling frames, by walking speed). The base read OPEN in a wider band (walls 22-34.8 px
off), so the fix's wrong-OPEN set is a subset of the base's (walledFlown's second test proves the other half: no wall is ever read where
he walks off).
- handOn (tower.ts, the verdict towerHandOns): a non-walled end is a WAY OFF; 'ok' as soon as one lands on the storey. A wrong OPEN can
  make 'ok' where the only way on is a held end: UNSAFE (a catch judged to hand him on when it doesn't). Its drop over `most` sets 'open'
  (a blind drop named): SAFE.
- the wall-to-wall guard (tower.ts towerCatches `passes`, :815): "some non-walled end lands at or above the vine's storey": a wrong OPEN
  can wave a lay through: UNSAFE, the same way.
- towerRoute dropTo (the bots' way down): a wrong OPEN sends the bot off a held end; it stands at the wall turning and is rescued: LOUD
  (a rescue kind in castBots), never silent.
- dark.ts darkRims (:160): a wrong OPEN makes a rim that must be lit and land: SAFE (an extra demand).
- The backstop for the UNSAFE two: the finish probe (kit, tools/engine/finishProbe.ts) flies the real engine from the start, so a storey
  whose only way on is a held end is refused there by cause. Measured, not argued: the band scan counts the 3-1 ends in the band over
  the 200 rolls (100 listed layouts x Normal, Easy) on the scratch merge: on layouts 1-2 (572 run ends) it is 0; the full run is
  logs/bandscan-3-1-KITMERGE-27e033551.txt. The same scan counts the readings that moved base -> fix: layouts 1-2: 29 walled -> OPEN (real
  ways off now judged), 2 open -> WALLED.

## Lock, shipped stages, seed lists

Base lock done (3264 builds of 102 stages, EXIT 0, json pushed). The fix lock, the shipped seed lists and castBots are pending (EXACT
NEXT STEP 1-2). Nothing in this box is claimed about a moved stage yet. 3-1 on the kit: before (70878980) 200 rolls built, 0 refused;
after (the merge) at least one listed plan is refused on Easy (EXACT NEXT STEP 5).

## Polish check

No screen changes: this is a judge's reading of the engine, not a drawn thing. The stills that matter here are flights, and each one is a
line in logs/wallfly-*.txt and an assertion in walledFlown.test.ts, read one by one (16 shapes, both ends). Nothing was shot on a phone,
upright or sideways, because nothing Matt sees changed in this branch; a moved stage (once the lock names one) is shot then.

## Learned

- Fly every pin a judge carries before trusting it. Two of three walledEnd pins were never flown; one was wrong. A judge of what the
  engine lets him do needs a test that flies the engine (walledFlown.test.ts is that shape: a tiny run, one other piece, realPlay, pinned
  by shape).
- Read the engine's per-frame ORDER, not just its formulas: the side-wall pass sees his feet a frame of gravity low, and the floor pass
  steps him onto wood a hand over his feet. Both changed the answer by a few px, both showed up only in a sweep.
- The early help (physics.ts easeAssist) widens his hang on every World 1-3 stage on Normal, not only Easy; any judge that uses the
  hang must say which hang it uses and which way that errs.
- Proposed building rule (level.md, for the lead to rule on): "a judge that reads what the engine lets him do carries a realPlay-flown
  test of each shape it decides, both ways".

## Misses (owned)

- The D168 text-readers ran AFTER my first pushes of the tower.ts edit (33fd7d515, ba060c5c5, 797b4030d), not before: gates.md says any box
  editing src/game/gen2/*.ts runs them before its first push; I read the brief's "before the first push of an engine.ts edit" as
  engine.ts only. They ran at 1a2583db7: 224/224. Countermeasure for my next box: the gates.md D168 rule is read as "src/game/gen2/*.ts
  or engine.ts", and the text-readers run before the first push of either.
- Step 1 (33fd7d515) dropped the step on, a regression caught by my own sweep before any reader ran on it; the fix lane and lock started
  on it were stopped by PID and restarted on ba060c5c5.
- Six long runs share 4 CPUs (gates.md: two long files at a time at most); a red under that load is re-run alone before it is believed.

## Lessons applied

Law 3 (checked the engine code and flew it before trusting the brief's or the pins' summary), D86 (the readers' test files each
alone, base and fix), law 22 (the pin was corrected by flight, not loosened; the flight is a test), D83 (probe scripts import by a tree
path argument, no absolute imports), D57 (notifications read at every push).

## Method update

Proposed for reference/methods/gates.md or level.md: a "flown toy" pattern for engine-reading judges (see walledFlown.test.ts: a run,
one other piece, realPlay, both ends, the outcome pinned by shape, plus a one-way property test "never reads X where the engine does
Y"). It caught a regression in this very box (33fd7d515's lost step on).
