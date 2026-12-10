# REL-0109: the 0.10.9 candidate (3-4 The Humming Glowworms, 3-5 Sleeping Vines, Dot's help rung, the growth check as played)

**NEXT STEP (the lead):** {{NEXT}}

**FROZEN HEAD: `bd07a3db5171a5ae66c82fbb8e6a8afabb0a0f48`** on `release-0.10.9` (pushed 9:07:14 PM ET from `date`). Built on `release-0.10.8`
`6cfa973e8` (0.10.8, PR #84, open; main was still `bdd0b7720` when I branched). **Candidate run 48453927816: {{RUN_RESULT}}**, head_sha =
bd07a3db5. Every commit after it on the branch is report-only (`reference/qa-reports/REL-0109`, `[skip ci]`).
Freezes in order: `634363850` (8:02 PM; its run 48445060448 red on timecheck only, then cancelled by the next push), `aaa906c41` (8:19 PM;
DIRECT-34's report dated 12-10 -> 12-09; run 48447473319 cancelled), `50c78ed41` (8:25 PM; Matt's medal clue; run **48448210839 success 30/30**),
`bd07a3db5` (9:07 PM; DIRECT-34's ending fix, the lead's ruling 8:42 PM). Clock: started 6:05 PM; phase 1 in 6:09 PM; first freeze 8:02 PM.

## What is in it (merges --no-ff by hash, never rebased; conflicts only list unions, both sides kept)
- `t-eng-help` `318f8c806` (ENG-HL1, Dot's help rung) -> `4901eef12`; `t-eng-grow` `39c9256e` (ENG-GROW) -> `61ebb307a`;
  `t-direct-34` `34833a217` -> `bcddfe1ce`, petals `f880f81f8` -> `37fdc3d7f`, ending `36f5f1036` (code `08107bf10`) -> `bd07a3db5`;
  `t-direct-35` `1c3746363` -> `624e7de21`, then `2413f4448`, `369eb79d6`, `64f660fe2`, `6c561ccc9`, **`627fbf902` FINAL** (`0029c62a8`), each data only.
- Unions: `direct/registry.ts` (LEVEL_34 + LEVEL_35), `stageSheets.ts` (3-4's and 3-5's rows). `tools/inspect/firsttimer.ts` auto-merged at
  every step; CHECKED (`git diff <side> HEAD -- firsttimer.ts`) = the other side plus exactly 0.10.8's one ENG-33V hunk.
- Fixed on the candidate at the root, one commit each, every one on the lead's ruling: see PR-BODY's table (12 commits: thread.test, realPlay.test,
  3-4's preload row, the `rail` preload key, the fork population (2), w3Puzzles, paintcheck.known, hushArt's font, the coverage row,
  `railTime.ts`, the direct-level find kind, DIRECT-34's report date) plus version + What's New (`634363850`) and the medal clue (`50c78ed41`).

## The check table
{{TABLE}}

## Stills (`stills/`, from the pagebot plays on vite dev, 390x844 upright / 844x390 sideways, looked at by me)
{{STILLS}}

## Rough spots and follow-ups, named (each the lead's ruling)
{{ROUGH}}

## Owned
{{OWNED}}
