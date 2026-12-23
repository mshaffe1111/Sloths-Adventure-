# The sounds of World 7: what we have, what we can cut, what must be made (SCOUT-W7, Wed 12-23)

**RULED by the lead, 12-23, 4:39 PM: YES to all five.** (1) The clunk over "it heard me": ENG-STEPFOOT, who has the faces, after 6-2's trunks. (2) Stone, never rope. (3) The bed 8 dB down indoors; the breath stops as the door into 7-9 goes in, and comes back with his eyes. (4) The slow breath at the rests only. (5) The search: `w7-sound-search.md`. **A take played slower or lower: BUILT by ENG-W6LIGHTS** (`RecCall.speed`, 0.5 to 1.8; t-eng-w6lights 3698de09f, 5:00 PM), for example `{ fx: 'crumble', speed: 0.6 }`.

**Nobody has heard any of this together. I measured, I can't hear.** The idea is `w7-sounds.md` and stands: the breath is the world's second voice. This page is the list. Nothing was made or bought.
**HAVE** = in the game today, by name (`src/assets/sfxrec/takes.mp3`, 278 takes of 75 effects; `src/audio/`), or already built on t-eng-w7face (marked ⚙). **CUT** = from a take we have, or from a recording the game's tool already uses, free of rights. **MAKE** = neither will do.
**"A phone loses 4 dB"** = how much quieter a small speaker makes it, by my sum: 12 dB an octave below 400 Hz. Under 4 is good, over 10 is as good as gone.

## Four things the measuring found, worst first
1. **"It heard me" can hardly be heard on a phone.** `stoneHears` ⚙ is three low notes, 110, 220 and 331 Hz. A phone loses about 19 dB of them. It is the most important small sound of the world: every face, every chair, every picture plays it. **CUT:** put `pz_press` over it, the short dry clunk of a stone plate (made of "stonehit1"; a phone loses 2.5). The low note stays for whoever has headphones.
2. **The faces move with the sound of a rope.** They play `pz_lift` ⚙, and that is a creaking rope and leaves. Stone wants stone: `crumble` slowed to 0.6 (1.2 s, loses 1 to 2) with `rock` where it stops. For the big doors see MAKE 1.
3. **World 7's background is wind** (`bed7`: gusts in trees, a howl). In 7-1 that is right: "you would say it was wind." But it goes on blowing indoors, and then nobody notices in 7-9 that the breath has stopped. **Indoors `bed7` goes down by 8 dB,** and a drip now and then (`shotDrips`). Not the cave of World 3 (`bed3`): it is 5 dB louder just where the breath lives, 400 to 1,400 Hz.
4. *(Mended, 5:00 PM.)* **The game can't play a take slower or lower.** It only wobbles each one a little. One number more in `playRec` (S), and half of this list is done with what we have.

## The breath: where it begins, where it stops
One big sleeper, one voice, never two of his breaths at once. HAVE ⚙ (`stoneBreath.ts`), but for the slow one.
| | What you hear |
|---|---|
| before the first face in 7-1 | wind, and nothing else |
| **7-1, the first face** | **it begins.** In, 2.0 s, a tenth of silence, and out as it moves |
| 7-1 to 7-8, at every rest | the slow one: four seconds in, four out, under the wind. NEW, S: the same air, slower and fainter. **When he treads on a face, the slow one stops and that face has the breath.** So the clock is never blurred |
| 7-6, inside the pictures | small ones as well, one for each sleeper, higher and shorter. They hold still while the stone over them shivers |
| **the door into 7-9 goes in** | one breath out. **And no breath in.** The bed goes down with it |
| 7-9, all of it | none. A piece goes when all four are on it, so no breath is needed: the rule and the silence are the same thing |
| **7-9, the last second: he opens his eyes** | the longest breath in of the world. Then GOOD. |
| 7-10 | it is his, and near. In while the print burns down, out as his hand lands |
| the end | the photograph: slow and even, and for the first time it has nothing to do with Pokey |

## What each kind of stone says
| | The sound | From |
|---|---|---|
| **A face** hears | clunk and low note; then the breath in | HAVE ⚙ + CUT, see 1 |
| **A face** answers | breath out, stone on stone, a stop | HAVE ⚙, CUT `crumble` slow, `rock`; big ones MAKE 1 |
| **A crack** | grit the moment he treads; 1.1 s later it goes | HAVE `rockWarn`, then `crumble`. A phone loses nothing |
| **A floor he dug** (2.0 s, earth, not a crack) | crumbs of earth, then a soft fall with no stone in it | CUT from "dig" 1, 3, 4, 6, which the tool uses already |
| **Plain stone** | his own step, his own fist. No answer | HAVE `stepStone`, `hit_armor` |
| **A sentry** walks, late, in step | his step, a little lower, three as one | HAVE `stepStone`, slower. No voice, ever. The moss: a `leaf`, very soft |

## Level by level, only what is new there
| | Sound | HAVE, CUT or MAKE |
|---|---|---|
| **7-1** | the great door, asleep for a hundred years | MAKE 1 |
| | a loose tile lands on a face and stays | HAVE `rock` |
| **7-2** | the green water inside the wall | CUT `bed2`, the brook, dull; clear where the wall is open |
| | the nose | HAVE `splash`, the small one. Before it, a short breath IN: ⚙. That is a sneeze that doesn't come |
| | the bird: stone, then wings | CUT `crumble` slow, then HAVE `glide` (the cloth and the gust) lower |
| **7-3** | ten pairs of feet, three sizes | CUT `landing` (big), `rock`, `hit_armor`, slower for bigger. Each pair always the same one |
| | a chair comes out, a chair goes in | HAVE ⚙ `rock` |
| | the wrong chair, on the last climb | HAVE ⚙ its own sigh (`playStoneSigh`, t-eng-w6lights; nobody has listened to it) |
| **7-4** | the slide | stays as it is, whole |
| | **the head rolls** | MAKE 2 |
| | the head lands, a floor lower | CUT `rock` at 0.7 with `landing` (big): a phone loses 1. **Not `bossSlam`,** it loses 17 |
| | the head on its shoulders | HAVE `pz_press`, slower. One click. That is the joke |
| **7-5** | his knock; the present drops; the plate | HAVE `hit_armor` light, `pz_drop`, `pz_press` |
| **7-6** | claws in earth | CUT from "dig", short and dry |
| | he holds a stone up; it falls on three | HAVE ⚙ `rockWarn`, `rock`; then three small `bounce` |
| | the real floor falls, in the shape he dug | HAVE ⚙ `crumble`, one for each shaft |
| **7-7** | **a stone he leans on, rolling** | MAKE 2, the same take, smaller = higher |
| | **the laugh** | CUT first: three takes of the Golem's own voice (`golem.mp3`), at 1.8 and quick. A phone loses 4. **It is his voice, only small.** Nobody need know. If it doesn't make somebody laugh, MAKE 3 |
| **7-8** | outside, inside | HAVE: `bed7` full on his side, dull on the sentry's. It changes when he changes sides |
| **7-9** | each piece lands on a note, lower every time | HAVE the marimba, 55, 48, 41, with `rock`. A phone loses 2 to 9. Not the kettledrum: 10 to 20 |
| | a hand takes hold; a hand closes on air, twice | HAVE `pz_press`; `swish`, twice, slower |
| **7-10** | two fingers walking; the bump; the ring breaks | HAVE ⚙ `hit_armor`, `rock`; `crumble` with `relic` |
| | "Where... was I..." and the nine words in the wall | HAVE, his voice. In 7-1 far away, in 7-9 in the room |

## The four silent places
**The same empty place, four times. Each is silent in its own way, and nobody says it.**
| | What is heard |
|---|---|
| **The plain chair,** 7-3 | every other chair answers when he treads on it. This one doesn't. His own step, and that is all |
| **The arms,** 7-7 | the last stone rolls in and stops. **The tune is out already, the wind is down. 2.0 s of nothing at all, not even the slow breath.** They close, and that makes no sound. Then NOT |
| **The gap,** 7-8 | wind, the real kind, high up. And below it, for the last time, the slow breath |
| **The photograph,** 7-10 | his breath, slow and even. Pokey sits down on the plain stone: one small step |

**The tune** gets out of the way there by the quiet place the game has (`quietBus.ts` ⚙, 2 s to sink). And it drops a little while a stone is thinking, as ruled.

## What must be made: two, perhaps three
| | | Where | How |
|---|---|---|---|
| **1** | **a big stone dragged on stone,** 2 s, with an end | the doors in 7-1, 7-8, 7-9; the big faces | a free recording, cut like the others (CC0, listed in LICENCES.md). Until then `crumble` slow |
| **2** | **a round stone rolling,** 3 s that go round, no knocks in it | 7-4's head, 7-7's stones | the same. One take, bigger = slower. There is none: `log` is wood, and only knocks |
| *3* | *a small stone laughing* | 7-7 | only if the Golem's small voice isn't funny |

**In all: about 20 are there or built, about 10 can be cut, 2 or 3 must be made.** A guess at the work: the number in `playRec` and the slow breath, half a day; the cutting, half a day; the two new ones, an evening of looking.

## Who has to listen
1. **Matt, once,** the test that is asked for already: one stone, eyes shut, "now" (`w7-breath.md`). With `pz_press` in it, on a phone's own speaker.
2. **The second question for the same minute:** the laugh. Three small stones, no explanation. Does he smile?
3. **Nothing gets harder with the sound off.** Every line on this page also has a picture. If one hasn't, the picture is missing, not the sound.

**To rule:** 1, `pz_press` on "it heard me", now, because so many pieces play it. 2, stone and not rope when a face moves. 3, the bed down indoors, and the breath stopping with the door into 7-9. 4, the slow breath at the rests, and only there. 5, may somebody look for two free recordings.

**CHECKED:** the names, by reading the pack and the code of t-eng-w7face; lengths and what a phone loses, by measuring the files. My phone is a formula: a real one can be better or worse. **NOT CHECKED:** how anything sounds, and whether slowed takes still sound like stone.
