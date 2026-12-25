# 8-7 in paint, frame time beside 4-3 (ENG-W6HERD, Thu 12-24, 11:15 PM)
**Upright 8-7 takes 1.21 times 4-3's middle frame and 1.03 times its slow ones (p95); sideways 0.82 and 0.81.** No frame over 85 ms, either way up.

| | 4-3 | 8-7 painted | 4-3 again (the machine's own noise) |
|---|---|---|---|
| upright, middle / p95 / worst ms | 18.0 / 31.8 / 58.4 | 21.8 / 32.9 / 51.1 | 18.1 / 30.9 / 56.6 |
| sideways | 19.5 / 31.1 / 51.2 | 15.9 / 25.1 / 71.7 | 19.4 / 30.3 / 51.9 |

- The shared walk of 127bd15be (`roadwalk.mjs`), three browsers taking turns, 3,264 frames each, quality held at 0, every frame drawn at the same size. A software renderer: only the proportions mean something. **No phone has measured it.**
- 8-7's road is a whole round, played by my test hand with real buttons (`road-8-70.mts` writes `8-70.json`): all seven found, the tree, everybody in bed, Dot. The picture never jumped. He was set back on the road at under 2 % of the steps, which the walk allows.
- **Upright my old full suite ran beside most of it;** the three took turns, so it lay on all of them alike, but I would walk it again on the hash that joins.
- To walk it again: the four walk files of 127bd15be with `on-127bd15be.diff`, `8-70.json` in `tools/perf/roads/`, a dev server, then `PERF_QUERY="paint&way=level" node tools/perf/roadwalk.mjs out.json upright 1 9999 base=<port>:4-3 lv=<port>:8-70 again=<port>:4-3`.

**drawcheck** (`PERF_QUERY="paint&way=level" DRAWCHECK_SCENARIOS=8-70 node tools/perf/drawcheck.mjs`, and `way=tree`): passes, both ways up. The worst of both: 197 of 400 pictures a frame, 4.54 of 7.5 screens, 396 of 1,800 fills, no gradient, no shadow. It looks at four places, not at a whole round.
