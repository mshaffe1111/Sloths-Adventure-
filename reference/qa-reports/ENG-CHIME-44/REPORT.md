# ENG-CHIME-44: ENG-CHIME (2d383f4c4) onto ENG-44A (3d07379e7)

Ordered by the lead at 8:24 PM ET: DIRECT-44 could not merge 2d383f4c4 onto its base (6 files conflicted). Branch t-eng-chime-44
from 3d07379e7, then merge 2d383f4c4. **Code head 8e7b9a891f12358343830a0a396cec0dda598071** (the merge commit). The times here come from `date`.

## The union (each conflict)
- **src/game/dotTips.ts (semantic):** both kept.
  - ENG-44A's `chimed` parameter on zoneLine and zoneKind (the 'windChimes' kind for a chimed lane over the soldiers' lines) stays as is.
  - ENG-CHIME's `thing` stays: zoneLine's hints take `thing?`, and the `hintThing` helper sits beside zoneKind.
  - engine.ts already passes `chimed` (merged clean, engine.ts:2387).
- **src/game/types.ts:** Platform.art takes both sides' values, `... | 'snapStone' | 'bud' | 'deck'`, plus 4-3's `rises?: true`.
- **src/game/threadFixtureStage.ts:** both import sets (linesHarness's five toys and fallsHarness) and both TOYS sets (4-4's lines, hornline,
  storm, broken and hung, and 4-3's falls).
- **reference/art/CATALOG-MASTER.csv:** both row sets (4-3's 10 w4-43 rows, then 4-4's 12 w4-44 rows). cast.json and w4.json were
  re-emitted with `python3 tools/art/catalog_master.py --emit` and never hand-merged. Checked: each json is the exact union of the two
  sides (cast 7409 rows, w4 641 rows: nothing missing from either side, nothing extra).

## Proof
| Item | Counts line | Log |
|---|---|---|
| tsc | 0 lines | (run before the commit) |
| conflict-touched (88 files: the tests importing dotTips.ts, threadFixtureStage.ts, art/inventory and its json, plus chimeOnce, stormRow, lineArt, dotTips and ENG-44A's line tests; types.ts's readers are left out because that conflict is a type-only union and tsc is 0) | `# tests 771 # pass 771 # fail 0 # cancelled 0 # todo 0`, EXIT 0 (88 `# file` lines) | logs/touched-8e7b9a891.txt |
| lock vs 3d07379e7 | `lock: wrote 3264 builds of 102 stages` (base), `lock: 102/102 stages unchanged` (head): nothing moved, 4-3 included | logs/lock44-base-3d07379e7.txt, logs/lock44-head-8e7b9a891.txt |
| the storm (4-4's storm toy 4-72, RealPlay plus the page's guide path, cards tapped) | Tips Normal and Help Easy: "Chimes! Wind's coming." once at x 1245, then "When the chimes ring, a gust is coming. Hold tight!" once at x 1900 | logs/storm44-reminders-normal.txt, logs/storm44-teach-easy.txt (script ../storm-trace.ts) |

## For the lead
- On the storm toy the kit's chime card and the soldiers' chimed zone line are both said, about 5 s apart. They read alike
  ("Chimes! Wind's coming." / "When the chimes ring, a gust is coming. Hold tight!"). They are two things in the data: the zone line's
  words map to 'gusts' in FIRST_OF (ENG-44A) and the kit's to 'chimes'. If one card should cover both, the zone line's FIRST_OF entry
  becomes 'chimes'; then on Tips the kit's tip after it is dropped. That is a ruling, not done here.

Hours: 8:14 to 8:55 PM ET (budget 45 min). The run's long pole was darkBots, about 30 min.

## The one storm card on the REAL PAGE (12-17, the lead's red from DIRECT-44's trace on 6e9e0baaa). Code head 596171612
The red, from DIRECT-44's own traces on 4-4: no chime card on adult Normal fresh; on kid Easy fresh and lessons-off, the kit's
"Chimes! Wind's coming." at x 4,150-4,441 instead of the soldiers' line (due at x 4,390).

**The causes (CHECKED headless and on the page):**
1. `engine.ts` (the zone loop) asked `zoneLineWaits(z, hints, x)` without ENG-44A's `chimed`.
   - So it asked about the leaves' line (thing 'gusts'), and a chimed lane never waited for its stage's chime row (thing 'chimes').
   - `zoneLine(..., chimed)` then said the lane's fallback, in the row's very words, from 420 px before the lane.
   - The row, with the same words and so the same key, was then dropped as that line (`GuideQueue.push` `has`).
   - The fallback is plain information, held on Tips; the kit's tip was not let in while a line about the chimes waited. No card.
2. The W4 kit's chime tip fired at the first ring, 240 px before the row. On Help the row was then the same thing again in that stage.

**The fix:**
- `dotTips.ts` `zoneLineWaits(..., chimed)` asks the kind `zoneLine` says.
- `dotTips.ts` `teachDue(thing, hints, x, upTo)`: a fallback waits for a stage teach of the same thing still to come.
- The engine's W4 hook does not send a kit tip, and does not mark it sent, while such a teach laid at or before its chime (`w4Play` passes
  the chime's x) is still due.
- A row laid past the ringing chime does not hold it, so chimeOnce's cases keep the kit's tip first.

**Test:** `stormRow.test.ts`, "a stage's own chime row on the storm". The storm toy with a chime row laid as data (the soldiers' words,
teach, thing 'chimes'), the page's path, the engine's lessons on and off, fresh save, cards tapped, Tips Normal and Help Easy.
- Asserts ONE chime card, the stage's row (stageTeach, not the zone's fallback), before the chime.
- RED 4/4 on e6741fafb; GREEN.
- Plants: `zoneLineWaits` without `chimed` -> 4 red; no kit wait -> 4 red (logs/plant-*.txt).
- stormRow + chimeOnce + dotTips: 34/34.

**Page plays** on the scratch merge DIRECT-44 6e9e0baaa + 596171612 (DIRECT-44's pagebot44.mjs, cards tapped; bar by DIRECT-44's
trace.py and spots-4-4.json): BAR PASS on all four, with ONE chime card, the soldiers' line, and no kit tip.

| Play | x | Chime at |
|---|---|---|
| adult Normal upright, fresh | 4,452 | 4,840 |
| kid Easy sideways, fresh | 4,405 | 4,840 |
| adult Normal upright, lessons-off | 4,440 | 4,840 |
| kid Easy sideways, lessons-off | 4,405 | 4,840 |

page44/; the round on 8932383bd is page44/on-8932383bd, the same result. The second SAID line in a play is the same card after its "+1"
badge goes, not a second card.

**Conflict-touched on 596171612** (the same 88 files, accept form, base 3d07379e7): `# tests 777 # pass 777 # fail 0 # cancelled 0
# todo 0`, EXIT 0 (logs/touched-596171612.txt). On the way: f7211cb46's run went red on chimeOnce 2 and 5 (the kit's tip waited for a row
laid PAST its chime), and was stopped; the `upTo` limit fixed it in 596171612.

**Lock on 596171612** vs 3d07379e7: `lock: 102/102 stages unchanged` (logs/lock44-head-596171612.txt).
