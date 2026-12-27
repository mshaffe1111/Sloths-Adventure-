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
| `kind` | `'light'` stays open. `'heavy'` shuts once he lets go. `'stuck'` is the pull together, one a level. `'shut'` is the one that never opens, one a level, and only with a stuck one | a shut one needs no way to its vine: lay it out of his reach |
| `shuts` | heavy only, seconds to shut | 2.4 to 6; unset 3.2. Easy takes 1.4 times as long by itself |
| `id` | a name, for a line about this one leaf | |
| `fresh` | `true`: he takes it from the wood under it, never from the vine before it | |
| `pull` | stuck only: who comes, in order; the last one pulls it open | 2 to 6 of `firefly`, `heron`, `turtle`, `calf`, `manatee` |

- **You do not write the light on the water row.** The leaf lays it there itself. The gray needs a bed and banks or roots he can climb, as any lit gray does.
- **The light goes out from behind him.** It draws in on `last`: unset, its end away from the vine. Put a root or a bank there. A fall is then a swim the right way.
- Let go, there is a beat (0.5 s, Easy 0.8) before it starts to shut. Caught again, it opens again.
- The shut roof is drawn over the whole level, at each leaf's `top`, on up out of the picture. At noon it draws away.
- For the first 0.9 s, while the leaf opens, the vine keeps him: an eager flick does nothing.
- The first one of a level: over solid ground, the pool beside it. The first heavy one too, so he sees it shut from the bank.
- First vine from a floor: its foot about 90 px over it.
- At his flag again: a light leaf he opened is still open, a heavy one is shut, the whole roof stays open.

## From vine to vine: the hand's numbers
How far apart two vines may hang, by how much lower the next one's foot is (Normal):

| The next foot is lower by | 0 | 20 | 40 | 60 | 80 | 100 px |
|---|---|---|---|---|---|---|
| **the rows allow, px apart** | 270 | 320 | 355 | 400 | 445 | 495 |
| the hand still has it at | 240 | 320 | 360 | 440 | 480 | 520 |
| the hand has lost it at | | | 400 | 480 | 520 | |

- Inside that, in 100: a sure hand 99, an ordinary one 93 to 97, a child 81 to 93. Past it, 1 to 3, 8 to 17, 10 to 18. **A cliff, not a slope**, 40 px wide. Easy reaches 15 to 20 px further.
- Rough: read by the shared hand (1.1) in the real engine, 100 leaps a cell; its habits are guesses. A blank was not reached.
- So 6-9's wide gap at 440 px needs the next foot 80 px lower. 480 px at 60 lower is refused.
- **Refused even with a root under the next vine**: he sees a vine and flies for it. If he is meant to take it from the root, say so on its row: `fresh: true`. Then nothing may lead him to fly there.
- The next vine is always in the picture before he lets go: the view eases wider for it. Two on: only held sideways.
- To read your own: `npx tsx tools/difficulty/leafHand.ts <toy> [--setting easy] [--chain]`, or `--sweep` for the table.

## Who sits in the dark: `inDark`
Two sleepy eyes in the dark; the light falls, and there they are, blinking. They are never a floor: lay a root under them. No light ever on them: refused.

`otter` is the one off his stump, blushing, looking away; `otterBasket` holds his breath, cheeks out. These two only sit, they never pull. Feet at `y`.

## All but one: `kind: 'shut'`
`{ kind: 'shut', id: 'one', vine: { x, top, foot }, light: { x, r } }`. At noon **every other leaf in the level opens and stays open**; this one shakes when he first comes near (700 px), and holds.
Its `light` is only the patch that stays dark: it lays no light on the water. That water is the darkest on the screen. The view widens once to show the leaf: lay its `top` low enough
to be seen sideways. If he does hang on it, it shakes, nothing opens, and it does not keep him.

## The pull together
He hangs; it opens halfway and sticks; each in `pull` comes 0.85 s after the last; with five, noon is about 6.3 s after he takes hold. His flicks are tugs, and bring the next one
sooner. The heron has its bill on the vine, the turtle has the heron's tail, the calf the turtle's; the manatee takes the vine's end out in front. When it gives, over they go.
- **Behind the vine, the side away from its light: a root or bank from 56 to 220 px off it**, for the heron and the turtle to dig in on. Refused without. About 300 px of water behind for the calf.
- In front, 250 px of open water for the manatee. The vine's foot about 100 px over the water. `r` wider than half its pool.

## The dark
Lay the row that exists already: `dark: [{ x0, x1, floor }]`. The leaf sets how deep it is, thins it under an open leaf, and lifts it at noon.
- levelCheck's rule of a light on every wide gap is for the full dark; this one is thin and is let off it. **So you look:** the next edge must be seen by eye in the darkest places, both shapes.
- Every root in gray water there has moss with a light of its own, by itself.
- At noon the warmth lies on what is behind the ground, and on the earth in its own brown. Shafts may fall on ground of any height.

## Lines
- A line laid within 700 px before a vine goes as he first flies off that vine.
- One may wait on `on: 'roof:open'`, `'roof:flew'`, `'roof:shut'`, `'roof:stuck'`, `'roof:noon'` or `'roof:stays'` (the shut one shakes), or be over with it: `unless: 'roof:flew'`. Each comes once a play. Of one leaf by its `id`: `'roof:flew:first'`.

- A line on `'roof:stuck'` has 5 s to be read before the pull becomes a show, which takes every card down.
- After noon, when the lunch bell rings, everybody who pulled takes one step back. No row needed.

## Never
- A light on the water row with an id beginning `roof:`.
- A swinging liana or a marked root within 120 px of a roof vine: he takes the vine.
- A narrow root as the only way out under a high vine: he comes down deep, can pass under it, and has to come back. A bank, or a root 150 px wide.
- A lesson hung on the leaf itself: sideways it is mostly over the picture. The light and the water tell it.

## Bots
`npx tsx tools/inspect/swimBots.ts --toy 6-82 --seeds 1-12 --input touch`. `--noroof` turns the skill off.
