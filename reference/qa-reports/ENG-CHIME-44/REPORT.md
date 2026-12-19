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
