# Two in one basket, for the level builder (ENG-W6BASKET, pieces 9 and 10)

What the child learns, in this order: **a basket hides you. Her cheeks puff, or ears go up: be still. The look ends: go.** Every bad row throws as the level is laid and says
what is wrong. Examples that work: `src/game/direct/basketHarness.ts`. To open them: `#fixture=lunch` (6-77), `#fixture=queue` (6-78).

## The stretch: `lunch: [{ x0, x1, floor, otters, at }]` on a beat
| Field | What | Limits |
|---|---|---|
| `x0`, `x1`, `floor` | what the otters watch. Each watcher has his own lantern, set beside him by the piece; it is lit only while he is the one who looks | 200 px or longer; two stretches 320 px apart |
| `otters` | `{ x }`, `{ x, floor }`, or `{ x, post: 62 }`: on a post in the water, over the line's baskets | one within 200 px of every place in the stretch |
| `sleepy: true` | on one otter: his is the first look, and it catches nobody | within 240 px of `x0` |
| `at` | the open baskets: an x, or `[x, floor]` | the first stands before `x0`, within 300 px of it |
| `free` | seconds between two looks (Normal; Easy is longer by itself) | 2.2 to 5; unset 2.8 |
| `breaks` | past this x his basket falls to bits for good, and nobody on this row looks again | in the stretch |
| `passer` | `[from, to]`: another basket shuffles by, a glow in it, and stops when he should. A picture only | a floor under it |

| Seconds | Ears and cheeks | Look | Free |
|---|---|---|---|
| Normal | 1.0 | 1.2 | 2.8 |
| Easy | 1.5 | 1.0 | 3.3 |

- **In a basket** he goes 131 px a second, does not jump, bumps down a ledge of up to 130 px, and stops by himself at the lip of anything deeper. He cannot climb a step.
- **A flick up** is his ordinary jump out of it. Straight up lands him back in it.
- **Out and in again:** where the basket stops, the next one must stand within what he runs in one free time (487 px on Normal). The check works it out.
- **Caught:** tipped out, no heart. He is back in his basket where he last sat out a look, stepped in or got out, on this stretch. The view holds that otter with him.
- **The put-back never goes behind this stretch.** You need no flag for it, and a flag inside a stretch throws: he would come back watched, with nothing on.

## The queue: `queue: { x0, x1, floor, pitch }` on the row
- `x0` is the end the spear eats, and where he boards. **The way on is away from it, toward `x1`.** Each bite pulls the line, and him, one raft back.
- `pitch` 120 to 200 (140 is good), four rafts or more, all of it inside `x0`-`x1` of the stretch, over gray water, tops 14 to 40 px over it.
- Lay no floor there: the rafts are the floor. The far bank level with them or lower. A basket on the dock within 260 px of `x0`.
- The rings start the moment a look ends, so "you may move" and "it is coming" are one signal. The spear costs what gray costs.
- Upright, the view holds the front raft with him while he is within 330 px of it. Nothing else may ask for the view there.
- It takes the middle 76 px of the front raft. Seven rafts take about 27 s (Easy 23).

## Caught: what it costs, and when she cannot look
- **A catch costs one heart on Normal, only the put-back on Easy** (the lead, 12-23). Everywhere, no switch. His last heart is a life, as any last heart. It is one fall for the General's count either way.
- **One mistake, one heart.** Caught in the air over a gap he hangs there till the put-back, so the gray does not charge him again. Fallen in the gray in a `sweep` row he is back on the bank, 30 px before `x0`,
  never on a lit pillar. In the other rows a fall puts him on the last floor he left, with a basket on, and nobody looks until he moves.
- **`blind: true | <x> | '<moment>'`** on any one `lunch` row: Dot has her wings over her eyes, and her cheeks tell nothing any more, in the basket or out of it. From that row on, once he is past that x, or once
  that moment has come (`basket:in`, `looked`, `caught`, `broke`, `sat`). For good, through every put-back. The otter's ears, turn and look stay, so from there on he must be able to SEE the otter.

## The light that shines one way: `sweep: { reach, hold, first?, late? }` on a `lunch` row, `at: []` (toy 6-86, `#fixture=tricks`)
- **Good numbers: `reach: 260, hold: 1.5`.** Two otters 300 to 400 px apart: also `first: [-1, 1], late: [0, 0.5]`. Both lighting the same side at once has no way through, and the check says so.
- `x0` is 20 to 260 px before the first light's reach (he is put back 30 px before it), `x1` past the last light's reach. `floor` under each otter; no post, queue, breaking lid or passer on such a row.
- Dark for good: 34 px each side of an otter's feet, and beyond every reach. The check walks it from every moment he may come: nobody who does right stands over 3 s in one place (Easy 3.6).
- His ears go up 0.7 s before the light goes over (Easy 1 s). Dot's cheeks swell if it is about to come over onto Pokey. The view holds him and the otters ahead of him, up to 640 px.
- 72 of 72 bot plays clean.

## The raft that drifts: `drift: { x0, x1, floor }` on a `lunch` row (toy 6-86, its third part)
- `x0` its left edge at the near bank, `x1` its right edge at the far bank: 530 to 1,040 px apart (3 to 6.6 s; 950 px is 6 s). It is 140 px wide, and I lay it: no floor in the water. Banks level with it, within 6 px.
  Gray water under all of its way, its top 14 to 40 px over the water.
- Its basket is mine and stands on it. `at: []`, or baskets further on, past the far bank.
- **The row's own `x0`-`x1` is where the otters watch, and may be a part of the way**: from `drift.x0 - 12` to `drift.x1 + 300`. As in any row, every x of it within 200 px of an otter: with two otters 310 px apart, from 200 px
  before the first to 200 px past the second. Otters on posts (`post: 62`).
- It goes once he is in the basket and still for a third of a second. Moving in a look is caught as anywhere: back on it at the near bank, and it goes again. Out of it into the gray costs what gray costs, and it is back.
  Left on the bank, it comes home to him.
- The light follows him as he drifts by, and the otter who looks is chosen by where he will be.

## The roll: `roll: { from, to, otter }` on a `lunch` row (toy 6-86, its fourth part)
- `from` the lip, `to` where it stops, `otter` whose nose that is under. Lay STEPS: level or down all the way, 70 px a step at the most, 100 to 420 px down in all, `to - from` 420 to 1,200, and 60 px of level past the stop.
  Its basket within 300 px before the lip, that otter 90 to 190 px past the stop.
- His thumb does nothing on the way and nobody looks. About 2 to 3.5 s. It stops, `basket:rolled` is said, 0.45 s of dizzy, and that otter's ears. Caught there, he is put back there; only a fall back before the lip lets him roll again.

## Into the basket: `gift: <index>` on a `lunch` row (its fifth part)
- That otter has the look whenever Pokey is in a basket within 340 px of him, until his lunch is given. The look sat out, he comes over, lifts the lid, hides his lunch, looks round three times, and goes: 2 to 4 s, still all
  through it. Moving is caught, and he tries again at his next look. A heart, once a play; whole already, whole he stays.
- On the basket's own floor, never on a post, 66 px or more from where the basket stands.

## Two floors that do not quite meet
A crack of up to 3 px each side between two floors at one height is one floor to a basket. A gap or a step is not.

## The one who sits: `sits: [{ from, stump }]`
- Rings at `from` in gray, and he lands on the stump at x `stump`, 50 to 230 px off. Once; `every: 6` for again and again. He hurts nobody, and goes at once if Pokey lands
  beside him.
- Never on a spot a `rings` row uses.
- **`near: 1050, stay: 4`** puts him IN FRONT of a runner. Without them he is behind anybody who runs (a runner covers 230 px in 0.8 s; his rings and leap take 2). With `near` set he waits in his
  rings until the two of them fit one picture (620 px), then leaps, however slowly Pokey comes, and upright the view eases wider to hold them until he is by (up to about 720 px across, then back). On
  6-1 with 1050 and 4: 30 plays by kid, adult and child, both shapes, every one saw the leap; he sat in view ahead of them 1.9 s in one, 2.2 s or more in 29. `near` 230 to 1,200, `stay` 1.5 to 8.

## An otter asleep on the water: `naps: [{ x, face? }]`
- On his back on `clear` water, a clam on his chest, breathing. A picture: hurts nobody, no floor, no sound, nothing to do. `face: 1` turns his head to the right.
- 160 px of clear water round `x`, with no root, plank or floor within 40 px under him or 70 over.

## An otter asleep on dry ground, a petal on his nose: `naps: [{ x, floor, petal: true, face? }]`

`x` is his middle; his nose, and the petal, are 39 px to the left of it (`face: 1`: to the right). The petal is laid by the row itself: do not lay one there too.
- It lifts 12 px as he breathes out. Somebody walking by, standing, sliding or punching there only makes it flutter. A HOP within 62 px of his nose has it off: it flies to
  him who hopped, and counts like any other petal. One eye opens, looks at him, and shuts; the otter rubs his nose and
  snores on, a bubble at his nose as he breathes out. No light, no look, nobody caught. He lies in the evening's warm light.
- The moment, once: `nap:petal` (`NAP_PETAL`), for a line or the pace tool.
- Refused, in words: no dry floor 132 px wide at `floor`; anything standing on him, or less than 200 px over him (nobody could hop there); a petal on one who sleeps on water.
- Without `petal` he just sleeps there.

## Every teaching line goes once he has done it: `does`
Put it on the line (`says: [{ x, text, teach: true, does: 'still' }]`). It goes if it is up, and is never said if he did it before.
| `does` | Done when |
|---|---|
| `'hide'` | he has stepped into a basket |
| `'still'` | he has sat out one look |
| `'over'` | he has got out of one basket and into another |
| `'line'` | the spear has eaten one with him on the line, past the front raft |

## Lines may wait on
`basket:in`, `basket:looked` (the first look is over), `basket:caught`, `basket:broke`, `basket:sat`.

## Never
- Never a `rings` row on or beside the queue: the check refuses it. Never a second danger in a watched stretch: he is told to stand still there.
- Never a stretch's first basket out of reach of the first look, never petals that need a jump in the middle of one.
- "This one's off." has no speaker yet: an otter who talks needs a row in `speaker.ts`. That is the lead's.

## Bots
`npx tsx tools/inspect/basketBots.ts --toy 6-77 --seeds 1-12`. `--noskill` turns the skill off: then nobody gets through clean. Of 72 such runs 53 fail; 19 blunder
through after being caught 3 to 38 times, most of them the child, who now and then stops for no reason.

## For another piece that teaches: two ways, agreed with ENG-W6MUD (12-23)
- **`does: '<move>'`** for a move of HIS OWN that is the same in every level. Add the word to `does` in `protoStage.ts` StageHint and `direct/lay.ts` Say, and call
  `host.did?.('<move>')` the moment he has done it.
- **`unless: '<moment>'`** for a NAMED THING in this level that is done or changed (mud dug, a tide moved), by `host.moment`. It costs nothing shared. ENG-W6MUD's page has it.

Both do the same to a card: it goes as he does it, and is never said once done. Test it as `basketRow.test.ts` "each line goes once he has done what it says" does.

## THE FLOOR THAT BREAKS and THE HUNG BOARD (toy 6-84, `#fixture=planks`)

Both are one word on a floor row. Looks and sound only: his solid, the 1.1 s and the rule are the engine's own (a test holds them the same frame for frame).

- **`planks: true`** on a floor that already has `crumble: true` and `thin` (40 or less), 90 px or longer. One plank to each 76 px, two at the least: 740 px is ten, 90 px is two short ones. Lay nothing else for it.
  - Its two ropes are tied to whatever stands beside each end within 50 px, at its height. With nothing there it is tied to an old post in the water (water or ground 84 px or less under it), or, higher up, hangs from a liana out of the picture. You choose nothing.
  - Water under it (a `water` row on the beat): splashes, rings, and three planks float (one, on a walk of six or fewer). Ground under it: they land and fade.
  - His face shows only if he is standing or nearly so (60 px/s or slower). Running, his legs come first and he looks up at us as he drops.
- **`hung: 'board'`** on a thin floor, 100 to 420 px, never with `crumble` or `planks`. It always holds him. Two lianas run up out of the picture, or end at the first floor over them. `hung: true` is still World 5's silk.
  - It dips 9 px as he lands and rests 4 px down, in the picture only: his feet are where the solid is.

## Put back inside a watched stretch, and an Otter's line

- Wherever a set-back puts him inside a stretch the otters still watch, he has a basket on, and no look starts until he has moved. A lid that has broken (`breaks`) stays broken for him past the row's `x0`; back before `x0` the row is whole again.
- **`story: 'Otter'`** on a `says` line (ENG-W6LIGHTS' speaker): his card points at the otter whose ears are up, and stays with him until the next one's turn; or at the sitter while he is on the stump. Nobody has a face before the first ears of a row, so his line waits for them, and is given up 600 px past its x.
- **`caughtSay: '<words>'`** on a `lunch` row: the otter who catches him says it (his own card), the first time he is caught, once a play. That catch holds till it has been read (about 2.1 s, 2.6 at most; any other catch is 1 s) and the card goes as he is put back. If another card was up and it was not read, it is said at the next catch, twice in all. Lay the same words on every row and whichever catch comes first says them, and no other. Up to 60 letters; its words still need their row in `dotLinesData.ts`. Not on a row that also has a line of Dot's on `basket:caught`: two at once.
- **Both level clocks count a basket** (`basketTime.ts`): the shuffle at 131 px a second and each look he stands through. Do not make a level longer to reach a floor before you have run `stageQuality.test.ts` with it.

## A line eaten AHEAD of him: `queue: { ..., eats: 'far' }` (toy 6-85, `#fixture=crux`; 6-5's crux)

The rings, the spear and the front raft are at `x1`. Each bite draws the line, and him, one raft toward it, so he comes on twice as fast as in the ordinary queue (about 536 px a round, not 276) with no clock changed. Standing still brings him to the spear in the end; he can always shuffle back. The way on is up. Each of these throws in words if it is wrong:
- **A floor over the line**, its top 130 to 175 px over the rafts, 104 px or more clear under it, begun 1.5 rafts or more short of the front. `hung: 'board'` reads best (420 px at most).
- **It ends clear of the spear and near the bank**: 170 px at most from its end to `x1`, and not over the spear (the check gives the x; on 130 px rafts about `x1 - 150`). My first one ended 234 px short and every bot came down where the spear does.
- **A basket on it**: he is watched up there too.
- Upright he sees the front only from about two rafts off: show it to him first (`lookAlong`), or the first bites happen out of his sight.

## The long run: `dash: true` on a `lunch` row
On Normal a run from where a basket stops to the next one, or to the row's end, may be as long as leaves him 0.2 s by this careful sum (0.5 by the clock on 6-5): free + ears + grace, less a thumb 0.2 s late, 0.25 s to get
going, and 274 px a second (`dashSpare`, `dashReach` in basketRow.ts). At `free: 2.2` that is 752 px, against 333 without the word. Easy keeps the plain rule (616 px at its 3.3 s):
lay one more basket on the way there, and give `free` on Normal alone.
- Played by the engine, 680 px with two gaps in it left 0.67 s, where the sum says 0.46: the sum is the careful one.
- THE VIEW: while he sits within 240 px of the run's start it opens until the next basket is whole in it, or 75 px past the stretch's end if there is no basket (stand a flag there), upright too (752 px fits,
  Pokey about 39 css px tall), and closes as he goes.
- THE LAST HOP must land SHORT of the next basket: a root's end within 180 px before it and he flies over it, and has to turn round in the open.
- Not together with a queue or a roll.
