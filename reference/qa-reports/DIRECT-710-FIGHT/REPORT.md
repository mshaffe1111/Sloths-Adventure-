# 7-10, the Golem, on the engine (DIRECT-65), 12-23, 6:35 PM ET

**State:** the harmless minute and ring one play in the real engine, gray, as toy 7-76. Code 7b381c2af on t-direct-65, on World 7's second base fa69c7ebd. The plan and the rulings: `reference/design/v2/w7-10-minutes.md`.
**Next step:** ENG-W7DIG's belly scratch (they guess about 7:15 PM), which way round the room stands, then round 2 from DIRECT-54's gray.
**See it:** `window.__play('7-76')` on a dev server; the picture is `ring-one.webp`.

| File | What |
|---|---|
| `src/game/golemFight.ts` | the rules alone: when the rune wakes, knocks, waves, slab, hearts |
| `src/game/pieces/golemPiece.ts` | the same on the engine and drawn; it extends ENG-W7DIG's hand and changes nothing in it |
| `src/game/direct/golemRingHarness.ts` | the room |
| `tools/inspect/golemRing.ts` | seven scripted hands |
| `src/game/golemFight.test.ts` | 9 tests |

## CHECKED on 7b381c2af
- 20 of 20 tests (mine and the hand's own), types, the generality check. The lock against 112f92b07: only 6-5 moved.
- 30 plays a hand, both settings: every hand that goes away gets home, in 21 to 34 s with the minute; hearts lost 0 to 0.6. Who stands and knocks never wins. Who never knocks loses no heart.
- Looked at on the page upright and sideways, one whole play each.

## Found and cured on the way
| Fault | Cure |
|---|---|
| He walked THROUGH the slab at floor level, so it saved nobody. The hand's own toy (7-87) has the same | his feet are set on the tier he walks into |
| The slab going under him, or walking off it, was a fall of 34: the hand took it for a hop and came down on him, who had done nothing | the slab is 28 high: over the wave (22), under the fall that counts (30) |
| Two quick knocks: the first fist threw him clear and the second did the work, so standing there won in 15 s | one knock at a time |
| Straight to the rune, and the minute was over; and the first wave took a heart from who had stepped off as taught | the rune wakes after two copies; the first wave is free |

## Not done, not known
- **No person has played it.** The scripted hands know the way; their hearts are rough.
- The heart row stands on the screen in the harmless minute; it should come with the first crack.
- The tip "He does what I did. Only later." is not laid yet; no flag before the round.
- Two things of the hand's piece I reach by a side door (`roll` and the floor it reads); ENG-W7DIG is asked for a proper one.
- Not run: draw check, frame time, the whole suite.
