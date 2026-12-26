# ENG-W6LIGHTS: fireflies, pod-lanterns and Flicker (World 6, piece 12)

**State, 12-23 1:30 PM ET:** piece 12 is built and accepted, and so is what the lead added after it: Flicker and an otter as speakers, the V at night, a find in the water, the rushed boat. For World 6 take `b748fe51cccb9607e2bebbd4d47af5c7b229e67e`
by its hash; this branch's head also carries World 7 work (`dug/`). ENG-W6A has it for the next base.
**Still open for World 6:** a drawcheck of the V at night on 6-6 once beat 7 is laid (DIRECT-58); the long list of tests was never run to its end (98 of 699 files, no red).
**World 7, the hall he dug:** `dug/LEVEL-BUILDER.md` beside this, stills and logs there too.
**For the level builder:** LEVEL-BUILDER.md beside this.

## What is new
My own files: `src/game/fireflies.ts` (rules, checks), `firefliesArt.ts`, `pieces/firefliesPiece.ts`, `direct/firefliesHarness.ts` (6-79, 6-80), `fireflies.test.ts`, `tools/inspect/firefliesSkill.ts`, `firefliesBots.ts`, `firefliesHand.ts`, `firefliesNewcomer.ts`.
Hooks in shared files, each marked with my name:
- `direct/lay.ts`: the row, its check, `dotAway`. `stageGenerator.ts`: two fields. `pieces/index.ts`, `threadFixtureStage.ts`: the lists.
- `stagePiece.types.ts`: `veilLook`, `fallBack`, `placed`, `driveLight`; `ownDark` is ENG-W6LEAF's, word for word.
- `engine.ts`: the veil's ink, a gray fall back to Flicker, no weather fireflies in a night, Dot away. `zones.ts`, `levelCheck.ts`: `night`, a dark that is never the full dark and has its own check.
- `tools/inspect/firsttimer.ts`: one line for the bots.

## Added after it, 11:52 AM to 1:13 PM
| What | Where | Proof |
|---|---|---|
| Flicker and an Otter speak, own plate and colour; a line waits till he is on the screen; the otter's card stays by him | `speaker.ts`, `dotGuidePerch.ts` | tests; stills/flicker-speaks.jpg, otter-card.jpg |
| Flicker was mute where World 5's kit runs (6-8, found by DIRECT-68); a roof leaf's light was refused (6-9, found by SCOUT-W6) | `engine.ts` speakers(), `fireflies.ts` | a test for each, red without the cure |
| The V at night: cut by the water's line, his eyes alone under a root, his wake never nearer than 67 px to lit water | `theVPiece.ts`, `theVArt.ts` | tests; stills/v-at-night.jpg. By day call for call as before, on 6-2 too: logs/v-day-look.txt |
| A find in plain sight in the water (`finds: plain`); the root bars take the hour | `plainFindArt.ts`, `lay.ts` | plainFind.test.ts; stills/6-6-feather-and-bars.jpg |
| Wait for me: three times ahead of the boat and back, and Flicker goes dark while he hurries, shines when he waits | `fireflies.ts` RUSH | a test, both settings; stills/wait-for-me.jpg |

## Proof of piece 12 (logs/ beside this; the bots, the lock and drawcheck again on 1decf5308 and c88369203, the same results)
| What | Result |
|---|---|
| Bots, 6-79, seeds 1-12, both settings, touch | 108 of 108 to the door, 108 clean |
| Bots, 6-80, the same | 108 of 108 to the door, 72 clean. 54 of the 57 put-backs are on the gray's roots in part C, 3 in the drift pool. With Flicker and the night taken out of an earlier version the root falls were the same, one for one |
| The same bots, skill off, 6-79, seeds 1-3 | 1 of 27 to the door: a bot that dawdled by pod 3 by chance |
| The lock, one layout a stage and setting | 204 of 204 builds unchanged |
| drawcheck, both toys, both shapes | PASS; at the worst 5.62 screens (limit 7.5), 155 pictures (limit 400) |
| My tests | 16 of 16 |
| Planted faults | 16 of 16 turn a test red; one needed a stronger test first. Planted before the last round (the boat that comes, `dotAway`, the drift), which has tests but no planted faults, except the engine's dark line, which was red |
| Bad rows | 20 throw, in words |
| tsc, generality | clean, PASS |
| The shared hand (hand.ts, 3816c9b69) on the five roots | 0 in 200 miss, all three hands, both settings (an earlier version; the roots have not changed) |

My own hand for what the shared one cannot do. Rough: the habits are guesses. Misses in 100, sure / ordinary / child:
| Move | Normal | Easy |
|---|---|---|
| Stop by pod 3 | 0 / 1 / 36 | 0 / 1 / 36 |
| Drop into the circle | 0 / 0 / 0 | 0 / 0 / 0 |
| Dive under a low bunch (a miss is a bump, no heart) | 0 / 13 / 47 | 0 / 1 / 36 |
| The boat, the whole pool | 0 / 2 / 11 | 0 / 0 / 2 |
The child runs past pod 3 more often than at first (11), because its place to stand now ends 44 px past the pod. A level should let that place run to the lip, as the page says.

## Would a seven-year-old get it?
He gets across, I think; I doubt he could say the rule. Pods 1 and 2 light because everyone stops at the lip. At pod 3 a pretend newcomer who follows Flicker's lean lights it every time, nine in ten within 10 s; with nothing leaning, within 13 to 17 s. Guesses again: trust the difference. Only a real child on 6-79 proves it.

## For ART-W6 (stand-ins, by name, in `BUG_FRAMES`; Pokey is 89 px)
| Name | Size | States |
|---|---|---|
| `pod`, `podLit` | 72 x 92 | empty with a warm rim; lit. Flicker sits in the opening |
| `cord` | 10 x 150, repeats up | one |
| `boat` | 104 x 34 | one; it carries the pod and must not look like a step |
| `rootBars` | 76 x 280 | one; solid 32 px in the middle, light between the roots |
| `fly`, `flySit` | 26, 18 | wings open; settled |
| `halo` | 200 | a soft glow |
Flicker is his own painted clips, 40 px. The sounds are borrowed from the game (wind chime, pot, whoosh).

## Found, not mine
- A bot holding down and forward on a pool's bed stops dead. Told ENG-W6A.

## Learned
- A hint that sits in the last pod cannot point at the next: look at the still for the thing that is meant to do the telling.
- Stills taken with lessons off never show a card. Listen for words in a test.
- "It works" and "a child will see it" are two things: the dimmed Flicker passed its test and could not be told from the bright one in the picture.
- A list that returns early for one world hides every other world's. The kit of World 5 runs wherever wood creaks.
- Before a job that needs room, look at the disk: a checkout of the game is over 5 GB, and git's own message was hidden.
