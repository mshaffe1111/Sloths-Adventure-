# ENG-AIRREACH's probe scripts
The one-off scripts behind the numbers in ../REPORT.md. None is a check, and no workflow runs them. Some hold paths of the container they ran in.
- `links330.ts`, `fly125.ts`, `via.ts`: 1-1's 330 links, sorted, flown, and whether each landing is reached another way.
- `near.ts`, `trace.ts`, `probe.ts`: the bound against flights on the real engine.
- `airBoundLong.ts`, `same.ts`, `same2.ts`, `wider.ts`, `wider2.ts`: the bound against longer flights and against the old one.
- `nodbl.ts`: the stages that do not count the double. `geo.ts`, `near11.ts`: the pieces round one link of 1-1.
- `b.ts`, `prof.ts`: what the bound and a bare flight cost. `rt.sh`: one test file's summary.
- `speed-in-turn.mts`: several versions of the game in one process, their builds in turn (the speed table).
- `quick-plants.py`: the seven planted faults of airQuick.test.ts.
- `rooms59-taken-out.ts`, `rooms59-joints.ts`: 5-9 with each room's piece taken out; its walk-under joints walked in the real engine. They run from a tree's root.
- `page-or-not.ts`, `page-real.mjs`: every stage with and without a page; the stages read out of the real built game in Chromium. They run from a tree's root.
