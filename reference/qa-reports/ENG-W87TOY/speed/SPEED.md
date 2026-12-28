# 8-7 in paint, frame time beside 4-3 (ENG-W6HERD, Fri 12-25, 12:29 PM; nothing beside it on the machine)
**Upright 8-7 takes 1.11 times 4-3's middle frame and 0.81 times its slow ones (p95); sideways 0.83 and 0.73.** No frame over 60 ms, either way up.

| | 4-3 | 8-7 painted | 4-3 again (the machine's own noise) |
|---|---|---|---|
| upright, middle / p95 / worst ms | 15.2 / 24.6 / 49.6 | 16.8 / 19.8 / 37.1 | 14.8 / 24.8 / 49.4 |
| sideways (before the last change) | 19.1 / 26.3 / 52.5 | 15.9 / 19.1 / 59.3 | 19.3 / 26.2 / 51.7 |

- **Alone it was first 1.36 upright** (19.8 ms): the tree's dark sides were laid over the trunk as one more screen of paint every frame. They are in the trunk's picture now: 16.8 ms. Last night's 1.21 was measured with the suite beside it, which slowed both and hid this.
- The shared walk of 127bd15be (`roadwalk.mjs`), three browsers taking turns, 3,264 frames each, quality held at 0, every frame drawn at the same size. A software renderer: only the proportions mean something. **No phone has measured it.**
- 8-7's road is a whole round, played by my test hand with real buttons (`road-8-70.mts` writes `8-70.json`): all seven found, the tree, everybody in bed, Dot. The picture never jumped. He was set back on the road at under 2 % of the steps, which the walk allows.
- To walk it again: the four walk files of 127bd15be with `on-127bd15be.diff`, `8-70.json` in `tools/perf/roads/`, a dev server, then `PERF_QUERY="paint&way=level" node tools/perf/roadwalk.mjs out.json upright 1 9999 base=<port>:4-3 lv=<port>:8-70 again=<port>:4-3`.

**drawcheck** (`PERF_QUERY="paint&way=level" DRAWCHECK_SCENARIOS=8-70 node tools/perf/drawcheck.mjs`, and `way=tree`): passes, both ways up. The worst (e5bfaeb74, before the trunk's layer went): 193 of 400 pictures a frame, 4.23 of 7.5 screens, no gradient, no shadow. It looks at four places, not at a whole round.

**With the new floor before the bed (40e696362, Fri 12-25, 4:12 PM; alone on the machine, the main release merged in, a new road of 121 s):**

| | 8-7 to 4-3, middle frame | slowest 5 % |
|---|---|---|
| Upright | 1.11 | 0.82 |
| Sideways | 0.69 | 0.63 |

No frame over 50 ms upright, one sideways (58 ms). The picture never jumped. drawcheck passes (level and tree); clipcheck passes on all three saves, both ways up. Still true: a software renderer, no phone has measured it. The changes after 40e696362 (who is told what, where a board stands) add no drawing.
