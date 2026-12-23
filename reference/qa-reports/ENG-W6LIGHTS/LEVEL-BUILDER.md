# Fireflies, pod-lanterns and Flicker, for the level builder (ENG-W6LIGHTS)

One rule for the child: **stand still and the light comes to you.** One row on a beat, `fireflies: { ... }`, and the dark over it, `nights: [{ night: 0.42 }]`. Every bad row throws as the level is laid and says
what is wrong. Working examples: `src/game/direct/firefliesHarness.ts`, toys 6-79 (`#fixture=fireflies`) and 6-80 (`#fixture=fireflies-rest`).
The water's lights are ENG-W6A's (`reference/qa-reports/ENG-W6A/LEVEL-BUILDER.md`): give each one an `id` and `from: 'none'`, and name that `id` here. Every light with an `id` must have an owner here.

| Field | What | Limits |
|---|---|---|
| `nights` (its own row on the beat, one) | how dark it is with every firefly at home | 0 to 0.55; the toys use 0.3 to 0.5. None: no dark of mine (6-9 uses its own `dark` row) |
| `bunches` | `{ x, y, light?, dims? }`, `y` the middle of the ball | see below |
| `lanterns` | `{ x, y, light?, stand? }`, `y` the middle of the pod | see below |
| `guides` | `{ x0, stops: [{ x, y, light? }] }`: past `x0` Flicker goes first | first stop 400 px on or nearer, then 440 at the most |
| `bars` | `{ x0, x1 }`: a floor block of yours drawn as roots a firefly fits through | 24 to 60 px thick, 230 px or more over the ground beside it |
| `settle` | `{ x0, x1 }`: where they settle on him and leave the gap | 200 px of dry floor or more |

## Bunches
- A touch scatters one. Each scattered bunch near him makes the place a step darker. Standing still brings them home inside 2 s (Easy quicker).
- **Over dry ground:** the top 140 px or less over the floor (he jumps it), or the foot 96 or more (he walks under).
- **Over water:** `y` 72 px or more over it and he swims under; 52 or less and he must dive. Between the two throws. A low one needs 172 px of water.
- `light`: the water it keeps clear. Scattered, that water goes gray over 1.2 s, then he has the gray's own second. From anywhere in it there must be a way out.
- `dims`: the light of a floating lantern on whose way it hangs. Each scattered one takes a quarter off the circle; the third takes all of it.

## Lanterns
- He stands still 0.45 s in `stand` and Flicker flies in. Unset, `stand` is 110 px either side. **Let it run to the lip**, where everyone stops anyway: with a place that ended short of it, a child's hand ran past in 36 of 100.
- The pod hangs 130 px or less back from its lip, and 400 or less from anywhere in `stand`. Two `stand`s never overlap.
- Its light must reach 20 px past the lip he goes in from. Over dry land hang the pod 140 px up, so it clears his head; over water 96.
- When Pokey is within 640 px of the next empty pod, Flicker comes along to lean at it. The pool he left stays clear until he is called.
- A fall puts Pokey back where he called Flicker, from 900 px at the most; further, the last root.
- **It floats** if its light has a `to`: the pod then hangs over the light's own `x`. Set `secs` to the way divided by 98. It leaves when he gets in, waits when he falls behind and hurries when he is ahead. **It comes to whichever bank or root he stands on**, so a root with a flag may stand in its road. It is not a step.
- **Let go:** hang the pod past `bars` (a floor block of yours, never a thin wall: the bots' map walks through those), its circle under a high shelf. A limb to be climbed to stands 200 px or more up, or he jumps to it and skips the climb. While he stands on the shelf the view keeps him and the circle in it.

## Lines
- Moments to wait on, or to end a card with: `'fireflies:home'` (they came home because he stood still), `'fireflies:called'` (Flicker is in a pod), `'fireflies:gap'` (he sits in the gap).
- **`dotAway: true`** on the level: Dot never flies in and the engine says none of its own lines. Only yours are said, each with its speaker (`story`); one without, or by Dot, throws. The locked exit still speaks.
- **Flicker speaks:** `story: 'Flicker'` on any line, a lesson (`teach`) or a warning (`warn`) too. His card points at him, so it waits until he is on the screen, and is given up 600 px past its `x`: after a pod, let it wait on `'fireflies:called'`. A level where he only rides along (6-8) lays `fireflies: {}` on one beat: he sits on the strap.
- **An Otter speaks:** `story: 'Otter'`, a story line only. It is said while his piece shows him on the screen; that piece has to list his face (`guideThings`).

## Never
- Never a pool that can be crossed without its lantern when the lantern matters: 700 px or more of gray, or a root less than you think.
- Never a bunch on a lantern, or one he can only pass by touching.
- Never a second picture for a light I hold: `from: 'none'`.
- Never the only hint in words. He leans; let the player look at him.

## Bots
`npx tsx tools/inspect/firefliesBots.ts --toy 6-79 --seeds 1-12` (touch is the default). `--nostill` turns the skill off: they must fail. `--stops` counts which lanterns they light by accident.
`npx tsx tools/inspect/firefliesHand.ts` is the hand for stopping, dropping, diving and the pod boat; it reads the toys only.

## A find in the water

`finds: [{ id: 'w6_pocket', x, floor, plain: true }]`: it lies in plain sight as the thing it is, a soft light round it, `floor` its foot, and a swimmer takes it at a touch. Without `plain` it hides under a fern
and wants a crouch, which nobody can do in the water. Only a find with a picture of its own may lie so (plainFindArt.ts PLAIN_FINDS: today Dot's feather); another throws and says so.

## Wait for me (nothing to lay)

He who swims on ahead of a floating lantern, out of its circle, and is put back three times in a row is shown what to do, by picture alone: Flicker's light goes out while he is ahead and still going, and he
shines, sparks round him, when Pokey waits or falls back beside him. It ends the first time he keeps in the circle 3 s. The boat goes as ever. Numbers: fireflies.ts RUSH.
