# Water that moves, wheels, and one slow look (ENG-W6TIDE), for the level builder

Every bad row throws as the level is laid and says what is wrong. Working examples: `src/game/direct/tideHarness.ts`. To open them: `#fixture=lowtide` (6-72),
`#fixture=marks` (6-73).

## One slow look along it: `lookAlong: [{ at, floor, path }]` on a beat

As he **stands** at a flag the picture leaves him once, goes along a stretch, and comes back. READY.

```ts
flags: [{ x: 2620, floor: 640 }],
lookAlong: [{ at: 2620, floor: 640, path: [[3000, 580], [3470, 740], [3940, 580]] }],
```

| Field | What | Unset |
|---|---|---|
| `at`, `floor` | the flag he stands at, exactly as the flag's own row has it; or the level's start | |
| `path` | where the **middle of the picture** goes, point by point, from his own picture on. Corners are rounded for you | |
| `speed` | 260 to 560 px/s | 430 |
| `sideways: true` | held sideways too, if the stretch does not fit there either | upright only |

- It starts when he has stood still for a quarter of a second, within 90 px of the flag. One who runs on is not stopped.
- The world is held, all of it: nothing can touch him, no beat or ring moves on. Dot and her card are out of the picture meanwhile.
- A tap or a step ends it at once. A thumb he has held since before does not.
- Once for each flag. Never as he is put back there. Never if all the points are in his picture already.
- At most 5.5 s, there and back: about 1,500 px from the flag at 430 px/s. Longer throws: put the flag nearer, or show less.
- **Put the points where the wood is, not where the water is:** a phone held upright shows about 510 px across, so what stands over 250 px from the line is not seen.
- **Never set:** a look at a flag where something could already be on its way to him that he should watch; a look where the way on is one screen away.
