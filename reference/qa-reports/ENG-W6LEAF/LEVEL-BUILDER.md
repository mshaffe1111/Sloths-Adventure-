# World 6's roof leaf, for the level builder (ENG-W6LEAF)

One rule for the child: **hang on, and the light comes.** He may hang and look for ever. Every bad row throws as the level is laid and says what is wrong.
Working examples: `src/game/direct/roofLeafHarness.ts` (6-81 `#fixture=roofleaf`, 6-82 `#fixture=pulltogether`).

## The row, on a beat
```
roofLeaves: [{ vine: { x: 4405, top: 408, foot: 678 }, light: { x: 4675, r: 300 }, kind: 'heavy' }],
inDark: [{ who: 'turtle', x: 4600, y: 762 }],
```
| Field | What | Limits |
|---|---|---|
| `vine` | its line, where it leaves the roof, its foot, with nobody on it | 140 px long or more. He pulls it 46 px down (a stuck one 74): then its foot is 10 px or more over water, 24 or more over a floor |
| `light` | on gray water: its middle, half its width; `last`, where the last of it lies | `r` 100 or more; a way out within 147 px of its edge |
| `kind` | `'light'` stays open. `'heavy'` shuts once he lets go. `'stuck'` is the pull together, one a level | |
| `shuts` | heavy only, seconds to shut | 2.4 to 6; unset 3.2. Easy takes 1.4 times as long by itself |
| `pull` | stuck only: who comes, in order; the last one pulls it open | 2 to 6 of `firefly`, `heron`, `turtle`, `calf`, `manatee` |

- **You do not write the light on the water row.** The leaf lays it there itself. The gray needs a bed and banks or roots he can climb, as any lit gray does.
- **The light goes out from behind him.** It draws in on `last`: unset, its end away from the vine. Put a root or a bank there. A fall is then a swim the right way.
- Let go, there is a beat (0.5 s, Easy 0.8) before it starts to shut. Caught again, it opens again.
- For the first 0.9 s, while the leaf opens, the vine keeps him: an eager flick does nothing.
- The first one of a level: over solid ground, the pool beside it. The first heavy one too, so he sees it shut from the bank.
- First vine from a floor: its foot about 90 px over it.
- At his flag again: a light leaf he opened is still open, a heavy one is shut, the whole roof stays open.

## From vine to vine: the hand's numbers
In 100, who has the next vine: a sure hand / an ordinary one / a child. Flick, thumb kept up. Rough: the habits are guesses. Level with each other, he needs the vines under about 240 px apart.

HANDTABLE

- **There is a cliff, not a slope.** Stay 40 px inside it.
- Wider than about 300 px apart, the picture eases out upright so the next vine shows. Two on are only in view held sideways.
- To read your own: `npx tsx tools/difficulty/leafHand.ts <toy> [--setting easy] [--chain]`, or `--sweep` for the table.

## Who sits in the dark: `inDark`
Two sleepy eyes in the dark; the light falls, and there they are, blinking. They are never a floor: lay a root under them. No light ever on them: refused.

## The pull together
He hangs; it opens halfway and sticks; each in `pull` comes 0.85 s after the last; with five, noon is about 6.5 s after he takes hold. His flicks are tugs, and bring the next one
sooner. Hang the vine near the water: they have to reach it. Give it a light as wide as its pool.

## The dark
Lay the row that exists already: `dark: [{ x0, x1, floor }]`. The leaf sets how deep it is, thins it under an open leaf, and lifts it at noon.

## Lines may wait on
`on: 'roof:open'`, `'roof:shut'`, `'roof:stuck'`, `'roof:noon'`: each the first time it happens.

## Never
- A light on the water row with an id beginning `roof:`.
- A swinging liana or a marked root within 120 px of a roof vine: he takes the vine.
- A narrow root as the only way out under a high vine: he comes down deep, can pass under it, and has to come back. A bank, or a root 150 px wide.
- A lesson hung on the leaf itself: sideways it is mostly over the picture. The light and the water tell it.

## Bots
`npx tsx tools/inspect/swimBots.ts --toy 6-82 --seeds 1-12 --input touch`. `--noroof` turns the skill off.
