# THE STONE SENTRY (ENG-W7SENTRY): one man for 7-5, 7-8 and 7-9

World 7 is a local branch: `git fetch reference/qa-reports/ENG-W7HEAD/w7head.bundle local-w7head`, on top of 97c33f3a0 (one bundle with the head). Toy 7-75, it was 7-88 (`?fixture=sentry`); page: `python3 tools/testlink/build.py --toy sentry`. Picture: `the-stone-sentry.webp`.

**Worst first**
- **Stand-ins, drawn in code, to be painted:** his bald head, the arm that lifts the moss, the dust, the present, the flower. He himself is the painted sheet.
- **The page first had no sentries in it, only shadows and arms:** a toy page is built without the game's pictures. My script had said "all of it"; I saw it only by looking. Cured, and the script now refuses such a page.
- **Not in it yet:** prints in the dust, reading only in the light, a door or a plate they stand on, sinking tiles. They belong to the level's heart, which is still open.
- **Nobody has played it with a thumb.** `beat3.webp`, the log and `w7sentry.bundle` here are the OLD hall, stopped by the lead.

| Rule (SCOUT-W7's list, ruled) | |
|---|---|
| Asleep standing, eyes shut, rune dark; never speaks, never hurts; the spear always up | CHECKED |
| A knock, a breath later (2.0 s, Easy 2.5): no dust, and he opens his eyes, turns, and 0.8 s later lifts his MOSS, bald under it; thanked if Pokey is still beside him | CHECKED |
| Dust (1, 2, 3 deep): he shivers, one present drops and rolls 140 px (or `rolls: 50`, one step), he sleeps on | CHECKED |
| Who comes along: where Pokey WAS half a second ago (SCOUT-W7's page; not while Pokey is in the air), 190 px/s, 32 px apart, shoved to 22; stops at an edge, never hops, never falls; goes down and up with a piece | CHECKED |
| The sill: a breath from there three mosses go up to him who looks back, from up to 300 px over them, the flower first; once | CHECKED |
| For 7-9: all look down, all lift their mosses, one nods off and a knock wakes him | CHECKED, on the rule alone |

Tests 9 of 9; planted faults 28 of 28 red (5 were green at first, their tests are sharpened); the page by touch, Normal and Easy, both ways up, all of it; other stages laid the same 3264 of 3264; draw check passes both ways up (0727ac61a).

**To lay one:** `sentries: [{ x, floor, dust?, gift?, looks?, flower?, comes?, awake?, id? }]` on a beat. No dust = he wakes. `comes` = he follows. Moments: `sentry:awake:<id>`, `sentry:thanked:<id>`, `sentry:gift:<id>`, `sentry:goodbye`. The present is only a picture and its moment: what is in it is the level's. A bad row throws in words.

# "WHOEVER WAKES COMES ALONG" (toy 7-95), so that Matt can play the first of 7-5's three ideas

SCOUT-W7's hall (`w7-toys.md`, part 2) with the lead's ONE AT A TIME (5:49 PM). Page: `python3 tools/testlink/build.py --toy along`. Pictures: `whoever-wakes-upright.webp`, `whoever-wakes-sideways.webp`. Code: `heavyHall.ts`, `hallArt.ts`, `sentryMan.ts`, toy `alongHarness.ts`.

**The rule:** a cracked tile bears one of them, not two. He stops on the firm step: they look down at the tile and come one by one. He runs: they all run after him, two on a tile, down into the sand and out again, sand out of their ears. One friend on one tile; a row of two with him; the third sleeper; a row of three with both.

**Worst first**
- **Nobody has played it with a thumb.** The times are bots' and a scripted touch.
- **31 s for a sure scripted hand** (26 for one who runs). A person who looks and reads will be slower; I have not measured one.
- **Running costs no time, by the lead's ruling (6:14 PM). What minding them brings is a petal from each friend who comes clean;** one with sand in his ears sneezes and has none. There are two friends, so two petals.
- **The waiting friend is brought nearer out of the picture, and hurries at 300 px/s instead of 190,** only while Pokey stands at the door. Without that nobody could be there in time.
- **On Easy the door may take 4.5 s** in the worst case I tried (both in the sand of the last tile); on Normal 4.3 s, mostly 4.0.
- **The last row has three tiles, not two:** with two it was over in 24 s.
- Everything but the sentry himself is gray, drawn in code.

| | |
|---|---|
| He stops on each step: never two on a tile, nobody down, he waits under 3.2 s a step | CHECKED, both settings |
| He runs: both down, 90 px, out on the left, along again by themselves one by one | CHECKED |
| One friend alone never goes down; a tile Pokey trod on goes 1.1 s later, as everywhere in World 7 | CHECKED |
| From five tiles, in the sand or not: the door is open 4.35 s after he stands there at the latest (Easy 4.6); who is out of the picture is brought nearer, never in it | CHECKED |
| The face takes its breath from the first friend on the plate; it opens when both are there | CHECKED |
| A clean friend's petal comes down to him; a sandy one sneezes; once each | CHECKED |
| Too few at the door: 3 s, "It wants two of them.", and the window shows who still sleeps | CHECKED |
| Pokey alone: both eyes shut. One: one eye. Both: the mouth opens. He stops and looks back, two mosses, the flower first | CHECKED |
| Never stuck: 16 random thumbs for 40 s, then a player finishes; 30 bot plays, all out, nobody hurt | CHECKED |
| The built page by real touch: Normal stopping, Easy running, both ways up | CHECKED |

# A STONE WITH A LETTER IN IT (toy 7-77), 7-5's first beat, any World 7 floor

DIRECT-63's plan, ruled by the lead: no dip. On World 7's one base (REL-52, version 2): `git fetch reference/qa-reports/ENG-W7SENTRY/w7slab.bundle local-w7head`. Picture: `stone-with-a-letter.webp`, in World 7's own painted floor.

**Worst first**
- **The dust's heap is one shape for every letter,** and the chips that fall are small squares drawn in code. The stone itself is cut from World 7's painted page (`kits/w7.webp`).
- **The toy opens in gray;** the picture was taken with the painted floor switched on by hand (`slabToyLayout(s, false)`). No page of its own: nobody has asked for one.
- **The letters are lit by nothing.** In a dark hall the clean letter is dark on dark; I have only seen it in 7-1's light.
- The plants and small stones of the floor stand in front of its top edge, as on any floor.

| | |
|---|---|
| He runs down the hall and spells F, FL, FLO, FLOO, FLOOR; nothing slows him, his feet stay at one height, no heart | CHECKED, both settings |
| A hop over it and standing beside it do nothing; clean stays clean after a put-back | CHECKED |
| 220 px wide, front 110 high, letter 80 high, dust out in 0.6 s, a small heap on the sill below | CHECKED |
| Every letter A to Z can be cut | CHECKED |

**To lay one:** `slabs: [{ x, floor, letter }]` on a beat; `x` its middle. Under it one flat floor, 220 px wide and 130 deep; the next one 250 px on or more. Moments: `slab:1`, `slab:2` ... in the order he frees them, `slabs:all`.

# SEVERAL DOORS IN ONE LEVEL, and the friends' own way round a hole (DIRECT-63's asks for 7-5)

World 7's bundle `w7slab.bundle`, ref `local-w7head`, on version 2 of the one base. Picture: `three-rooms.webp` (the toy's gray).

**Worst first**
- **No page to play it.** The toy page is still the hall for two; the three rooms are a layout for the tests (`alongRoomsLayout`), and for these pictures the toy was laid with it by hand.
- **From inside the wall he hears nothing** (the tock, "lovely, not needed"): not built.
- **The third eye on the brow is small** and sideways it is close under the progress sign. A door further down the picture shows it better.
- Two or three behind one another in the doorway overlap for a third of a second as they come out.

| | |
|---|---|
| `heavy` once a beat; `wants: 1, 2, 3` (unset 2), as many eyes; `goOn: true`: he is through, a breath, and they leave the plate and come along; the door stays open. Unset: they stay, two or three mosses | CHECKED, both settings |
| Plate: 58 px or more for one, 104 for two, 150 for three, right beside the door | CHECKED, a wrong one is said in words |
| `ways: [{ x0, x1, floor }]` on a beat, 140 to 1000 px: in at x0, 190 px/s inside, out at x1 when he stands on a floor beyond x1 - 60; a pace apart; back out at x0 if he turns round. The floor between may be missing | CHECKED |
| Who is waited for at the door with a hole behind him comes out of the far doorway, never over the hole | CHECKED (found by random thumbs, cured) |
| A petal from each at every door; a sneeze if he was in the sand since the last | CHECKED |
| A line may wait on `sentry:awake:<id>`, `sentry:thanked:<id>`, `sentry:gift:<id>`, `sentry:goodbye`, `heavy:open:<n>` (n: the doors in the order of the beats), `slab:<n>`, `slabs:all`; another name is said in words | CHECKED |
| "z" over a head only for one who was really knocked on, shivered and sleeps on. A knock from 95 to 190 px: a clean one half opens an eye, a dusty one only stirs (READ-2) | CHECKED |
| Twenty random thumbs for a minute each through all three rooms: nobody lost, nobody over the hole | CHECKED |
| 11 planted faults, all red | CHECKED |

## He falls and is put back (DIRECT-63's dead end, cured)

Before: any put-back sent every sentry back to sleep at his first place and shut the doors behind Pokey: a level with leaps could not be finished after a fall. **My miss: no test of mine let him fall.**

| | |
|---|---|
| Who was woken and comes along is awake and with him: inside the wall if he stands on the ledge before their way, else behind him, 32 px apart, on sound floor, never on a tile or in the sand | CHECKED |
| Every door he is through stays open; the next one is shut, its plate empty; tiles whole; presents and petals he has stay had; sleepers sleep on; who holds the last door stays there | CHECKED |
| Put back before the first of them (the start): all as at first | CHECKED |
| Forty random hands put back up to eight times each, on ledges and flags; then a player gets out, every time | CHECKED |
| 7 planted faults: 6 red, 1 changes nothing one can see (before a hole they would walk into the wall themselves) | CHECKED |
| In 7-5 itself, by its own fall prices | NOT by me: DIRECT-63's bots |

**Two more of DIRECT-63's, the same evening.** On a ledge 84 to 252 px over the hole he is put back with his friends inside their way too (up to 420 px over it), CHECKED at 84, 168 and 252. The last door may have a **`sill: x`** (with `goOn`): once he is through it they walk there by themselves at 300 px/s, stand side by side, the first 20 px before it, 32 px apart; when all of them stand there and he looks toward them for a breath, the mosses go up; after a fall again. CHECKED, both settings; 5 planted faults red.

## THE GALLERY, and the sill at 80 px (the lead's order of 8:47 PM, DIRECT-63's asks): 5a4e6ea240b0a089190660042f0b8e2423dc7249, `w7hall.bundle` (only tests are newer than e2b0aeb13, on which lock and draw check run)

Pictures: `gallery-upright.webp`, `gallery-sideways.webp`, out of DIRECT-63's whole hall (04b275140) with this joined in for the try.

**Worst first.** 1. Because his friends keep up now, there are more of them behind him at a tile, and whoever waits for all of them waits longer. A sure hand on Normal stands 4.7 s at the last island's tile (three friends), 4.1 before; an ordinary one 4.7 s at the tile before the eighth beat's hole, where he used to leave them behind. Both over the 4 s limit. That is one by one over a tile, not the gallery; the level can cure it (the tile further from the doorway, or before they are three). 2. An ordinary hand's whole level is 0 to 5 s longer, a sure one's 0 to 3 s shorter.

**Why it is more than a drawing.** Drawn over the rule as it was, a sure hand on Normal saw nobody over the last five holes: a friend walks 190, he runs 285, and they were still far off. Three rules, none told:
- While he is over a hole they hurry in after him (300).
- Whoever is still out of the picture has come nearer meanwhile, to its edge or into the wall; never seen to jump, never out of the sand or off a door.
- In the wall they trot under him and wait in the next arch, never behind a pillar. They come out once they are behind the last bit of wall. How long they must be in there is unchanged.

| Of the time he is over a hole, somebody is seen | Normal | Easy |
|---|---|---|
| upright | 54 to 87 % | 60 to 87 % |
| sideways | 52 to 89 %, once 25 % (an ordinary hand, seed 2, the ninth hole) | 63 to 88 % |

Before, with the drawing alone: 0 % at several. By DIRECT-63's scripted player, sure and ordinary, 4 plays a setting and way up; no human thumb.

**The goodbye:** 80 px apart, the one with the flower nearest. **DIRECT-63's dead end** (put back on a post under the floor, his friends set down beside him): cured, 48 of 48 of their runs come out, 24 on each setting (counted just before the last small rule, the last bit of wall; the 8 plays after it come out too).

CHECKED: 37 tests; 16 of 17 planted faults red, the one green is no fault (a second guard for the same thing). Lock 3264 of 3264 and draw check PASS (7-75, 7-95, 7-42) on e2b0aeb13; 5a4e6ea24 differs from it in two tests only. The prints and the clean feet are ENG-W6LEAF's now and are not in this hash.

# 7-5, the night of 12-23: nobody is held at a door (READ-1's finds, DIRECT-63's asks)

Newest: 4fd2135bb9234d248841d3b8f6b9f3c51792d605 (branch local-w7late, `../ENG-W78/w75late.bundle`, on DIRECT-63's d67b8be9c). Pictures in `../ENG-W78/`: `late-upright.webp`, `late-sideways.webp`, `help-sideways.webp`.

| what was wrong | now |
|---|---|
| Stopped on the left part of a plate, his friends halted short of it and the door stayed shut for good (17 of 19 places at the door for one) | they come on to the plate wherever he stops; open in 2.8 to 3.6 s. Left: 6 places of 162, 62 to 70 px short of the plate |
| Whoever forgot a friend was locked in for good, 14 of 14 | six seconds at the door in all, and the forgotten one wakes by himself, hurries in, yawns; no thanks, no moss, no petal. 14 of 14 out |
| 4 of 7 knocks went to the friend behind him | a knock is for the nearest who sleeps |
| Round windows showed sleepers past the shut door, and lay under KICK | none for them; upright one over the other, sideways on the right above the buttons |
| He leapt through an open door, was put back past it before he landed, and it was shut behind him for good | an open door behind him stays open |
| The last hole: a child fell in it again and again | `helps` (helpSlab.ts): after the second fall a long low slab slides out from the near lip as he comes back to it, and stays till the level begins anew. His friends never set foot on it |

CHECKED: 109 tests; planted faults red but two that change nothing one can see; lock 3264 of 3264 against DIRECT-63's 039000232; draw check PASS (7-55, 7-95), both on 1f9241040, two joins before the newest.
NOT CHECKED: a person's thumb; a phone; how many hearts the slab saves (DIRECT-63 counts).
Why it was not seen before: my pilots always stopped in the same few good places and always woke everybody. DIRECT-63's d75doors and d75missed now stop everywhere and forget everybody, and my own tests do too.

## Thu 12-24: the friend behind the cracked tile (the lead's find)

Hash f8b65dbbe43a4b8aa0e5e95a0df74d642d54cae5 on DIRECT-63's 94291fc2b (`../ENG-W78/w75late.bundle`). Whoever stopped within 40 px behind a tile and waited, waited for good: his friend would not come where he had no room to stand. Now, once Pokey has stood there a second, they come over one by one and line up beyond the tile, past him if need be. Every px from 0 to 60 behind the five tiles, both settings (610 places): the first is over after 1.8 s at most, the last of three after 2.6 s; the old code left somebody behind at 402 of them (`tileWait.test.ts`).
CHECKED: 112 tests; 7 of 8 planted faults red (the eighth changes nothing the tests can see); lock 3264 of 3264; draw check PASS (7-55, 7-75, 7-95); DIRECT-63's d75tiles "they always come", d75missed never held; one whole run out in 136 s. NOT CHECKED: a person's thumb, a phone, DIRECT-63's 32 whole runs on this hash.
