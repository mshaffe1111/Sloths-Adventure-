# ENG-LIGHT: the light of World 5 by his x (gold, dusk, lamps, evening, moon; hall and candles on stand-in backdrops)

**STATE @@STATE@@**

## For the level builder (read first)
- **The light** (`DirectLayout.light`; `src/game/w5LightRow.ts`, `lightFaults`): `light: [{ x: 0, mood: 'gold' }, { x: 25000, mood: 'dusk' }]`
  At a stop's x the light IS its mood. The sun goes and the sky turns over the 1600 px of walking before it (`over`, never under 1200).
  The forest does not fade: the new one is a place, its first tree passing him at the stop's x. Sideways that tree shows at the right
  edge about 3,300 px before the stop, upright about 1,400.
  Limits: first stop at 0; at least 400 px steady before a passage; two passages in one level at least 6,900 px apart (never three sets in
  memory). World 5 only. One mood all through: `light: [{ x: 0, mood: 'moon' }]`.
- **Moods**: `gold` | `dusk` | `lamps` | `evening` | `moon` | `hall` | `candles`. A level's ground keeps its opening mood's look.
- **Lamps, lanterns, candles** (`Beat.lights`): `lights: [{ kind: 'lamp', x: 940, floor: 900 }, { kind: 'candle', x: 1200, floor: 900, up: 60 }]`
  (`up`: on a table or post). They glow, breathe a little and warm what is near, more as the light darkens; faint by day. Dressing: never a
  floor, never a cost. The maker throws with no floor under one, no light row, or too many in one 1,100 px view (lamps about 200 px apart
  are fine; two lanterns are not).
- **Waiting for the light**: a story line `says: [{ x, text, story: 'Dot', on: 'light:dusk' }]` (the field is `on`), the firefly
  `firefly: { x, when: 'light:dusk' }`. The moment comes once, when he first reaches that stop. A name the level's light never brings throws.
- **Never**: a tea table within about 90 px of the exit door's lanterns (5-1's cups); lay a light where a flag stands.

## What changed (file:line)
@@FILES@@

## The bar
@@BAR@@

## Contrast, him against what is behind him (colour step, delta E, median; `lightshoot.mjs` contrast)
@@CONTRAST@@
The reading needs a real page, so it is a command that exits 1 under a floor, not a unit test, and no CI job runs it yet (the lead's
call). The unit test holds the cause instead: over the finished view a mood lays one thin wash and nothing else.

## What still looks rough
- **Hall and candles** are the twilight sets re-coloured dark: dim forests with lamps, not a hall and not a parlour. They need the painted
  strips (`reference/art/w5-light/STRIPS-HALL-CANDLES.md`). To drop them in: the strip files, `python3 tools/art/w5/seams.py`, and the set's
  name in `LIGHT_STEM` (`w5LightRow.ts`).
- **The candle** is the small stone lantern at 34 px: World 5 has no painted candle (in the same list).
- **Green specks** in the top webs of `w5dusk1-mid.webp` (old art; 5-5 shows them today) now stand beside the first dusk tree. I left the
  file alone because live 5-5 uses it.
- **Lamps to evening**: for a stretch the blue trees stand under an orange sky. Dusk trees under gold look right to me; this pair less so.

## Found, not mine
- A level whose opening mood is not its id's own backdrop (5-6 opening in `hall`) still pre-loads the id's set once behind the title card:
  one wasted load, let go as the level's two come in. `w5Backdrop.ts` could name each new level's opening set when the levels land.

## Learned
- What is bright goes behind the player. Measured in the gold it cost him a fifth of his contrast, and no still of an empty road showed it.
- Two dev servers on one tree, or a poll that calls `window.__engine()` while a stage is being built, each made my shooter drop shots.

## Hours and cost
@@HOURS@@
