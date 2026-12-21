# ENG-MIDPLAY-B: ruling B (the danger watch back to the base's read), proven; the stages nobody ran (REPORT)

**STATE (DRAFT, filled as runs land): items 1 and 2 done; item 3 running front to back, ENG-MIDCAST-B from the back.**

Base t-eng-midplay 91fe812a6 (code decb7bceb). Branch t-eng-midplay-b. Code head **16d9d4f9d** (later commits: logs and this report only).

**NEXT STEP:** (filled at the end)

## What changed (file:line on 16d9d4f9d)
| Where | Was (decb7bceb) | Now |
|---|---|---|
| `src/game/dotGuideWatch.ts:88-97` dangerFrom (new) | - | `export const dangerFrom = (v) => v.px + v.pw / 2;` with a comment: 22 px RIGHT of his middle on purpose (ahead going right, behind going left), ruling B, do not "fix" to viewMid until the reach is designed |
| `src/game/dotGuideWatch.ts:104-105` inDanger | `const cx = viewMid(v);` | `const cx = dangerFrom(v);` (the same arithmetic as base 2b2428a60's `v.px + v.pw / 2`; the one `cx` serves animals AND hazards, as on base) |
| `src/game/midPlay.test.ts` the danger case | "from his MIDDLE: DANGER.foeDx either side of px" | ruling B's toy: 8 asserts, 1 px inside / outside the reach on both sides of `px + 22`, the two points MIDPLAY's case checked (now the other way), 2 hazard cases |
| `src/game/heroMidRead.test.ts` new test | (the gate scanned engine.ts only; it could not see this reader) | scans every src/game page reader for `X.px + X.pw` (a point half his width right of his middle); known list of ONE, dangerFrom's line by name; fails on a new such read AND on the listed one gone |

dotBehind.ts, engine.ts and every other MIDPLAY reader: untouched (`git diff decb7bceb 16d9d4f9d --stat`: dotGuideWatch.ts, midPlay.test.ts, heroMidRead.test.ts).
