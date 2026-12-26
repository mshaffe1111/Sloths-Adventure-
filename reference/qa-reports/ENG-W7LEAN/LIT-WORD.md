# THE LIT WORD: one row for every level of World 7 (ENG-W6HERD, 12-23)

One word of the great voice, cut in a slab of stone, hardly to be read till it lights; then lit for good, and the voice says it. The same stone, letters and light everywhere. Picture: `nine-words.webp`; toy 7-45.

```ts
// in a beat's rows (direct/lay.ts Beat.words)
words: [{ word: 'IS', x: 8420, y: FLOOR - 215, on: 'my:ending', after: 'breath' }]
```
| | |
|---|---|
| `word` | capitals, a full stop where the sentence ends. 7-1 MIND, 7-2 THE, 7-3 STEP., 7-4 THE, 7-5 FLOOR, 7-6 IS, 7-7 NOT, 7-8 VERY, 7-9 GOOD. (7-10 has none) |
| `x`, `y` | the middle of the slab: 90 px high, 107 (IS) to 261 (GOOD.) wide. `y` 125 to 430 over the floor |
| `on` or `near` | one of the two. `on`: a moment the level knows (the names Say.on uses). `near`: he is this many px from its middle, 20 to 180, on the floor the slab hangs over (a road below or above it does not count). **It lights when the level's own ending is over, never before** (SCOUT-W7): so nearly always `on` |
| `after` | unset: at once. `'breath'`: 2 s, Easy 2.5. A number: so many seconds, up to 12 |
| `silent: true` | it lights without the voice |

- **It gives a moment as it lights:** `word:is`, `word:good`; a wall, a line or the next word can wait on it (`on: 'word:good'`). Two THEs give the same one.
- **7-9's nine:** GOOD. waits on the ending; the other eight are rows with `on: 'word:good'` and their own seconds in `after`, `silent`. Slabs stand 200 px apart, or 100 over one another.
- **7-7** has its NOT already: the arms say it (`stoneArms.ts`, the row's `word`). Lay none there.
- A row laid wrong is refused, in words. On the smallest phone upright (320 px) a letter stands 29 px high, and 17 in the widest view a level can ask for.
- Tests `src/game/litWord.test.ts`; on the page `node tools/engine/litwords.mjs <out dir>`. The slab is a stand-in till it is painted (`litWordArt.ts`); nobody has heard the voice on a phone yet.
