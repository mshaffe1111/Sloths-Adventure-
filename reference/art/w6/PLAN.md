# World 6's art: what we own, the nine skies, the paint list and its price (ART-W6, Wed 12-23)

**In short (4:10 PM ET).** The nine skies cost nothing and are done. What must be painted is **one run for Worlds 6 and 7 together**; World 8 is a run of its own, so
Matt can say yes to one without the other. **Nothing is spent. Every run is Matt's own tap.**

| | Buys | Price | On the machine |
|---|---|---|---|
| **Run 1: Worlds 6 and 7** | 65 pictures. All the animals and mud of World 6; for World 7 the Golem's sleeping face, the head he rides and its body, the sentries (dust, moss in hand, bald), the three ledges, the great nose, the great hand | **$5.17 to $6.88** | 113 to 150 min |
| **Run 3: the ten friends, and repairs** | 8 pictures: the ten stone heads, awake and asleep; and whatever of run 1 must be painted again | **$0.84 to $2.06** | 18 to 30 min, the rest is for repairs |
| **Run 8: World 8** | 8 pictures and his walk: Pokey walking asleep, letting go of the flower, the flower, the bed of fireflies | **$1.58 to $2.75** | 35 to 57 min |
| Run 2: World 6 nicer | 33 pictures nobody waits for: in-between faces, the mill, the river bed, the giant under 6-9, the ship's parts in paint | $2.46 to $3.67 | 54 to 74 min |

The high figure is each run's whole time limit, which is what we have charged since 12-17. Run 3 is the repair run: nearly every past job needed one.
**Matt is needed for the tap and the first two pictures of run 1:** the manatee about 6 to 15 minutes in, the Golem's sleeping face about 15 to 20 minutes after her. The rest paints without him.
The lead: runs 1 and 8 now, 3 after them. Run 2 is not asked for; only if something still bothers us in the levels.

## 1. What we already own
`sheets/owned.jpg`, each piece at its size against Pokey. Green is good as it is. Blue is ours and only cut, enlarged or re-lit.
- **Good as it is:** Matt's 16 otters, his crab, his mud puddle, dam and splash; the root gate, wall, stump, limbs, arches and ledges; canoe, raft, barrel, mooring post,
  stake lantern; the wheel he turns, the bucket, the water channel; every clip of Flicker.
- **Only a cut or new light:** the great mill wheel (World 2's), the boats, the hollow log.
- **Cut today, $0, ready in `free/`:** the pale claw root, the sleeping caiman at 4 times its size, three faces of Pokey for the basket, the roof's vine, 6-1's black root gate,
  6-8's root shelf, wedged root, thin arch, hanging root and climbing pole with ends that taper (from Matt's own sheet).
- **The two extra asks for 6-1:** the black gate is free (`free/black-gate.webp`). The far tall stilts are paint: my free try (`free/far-stilts.webp`) reads as dripping
  curtains. It will do as a stand-in.
- **Not in this bill:** Pokey's float, leap, shake, glide, dive and kick. They are in World 5's second painting run. If that run is dropped, they must come here.

## 2. The nine skies: free, done
`sheets/skies-upright.jpg`, `sheets/skies-sideways.jpg`: the real game, both shapes. Files: `strips/w6<name>-far, sky, mid, near.webp`, each under 250 KB, at today's sizes.

| Level | Set | Made from |
|---|---|---|
| 6-1 noon | w6noon | the moon set mirrored, moon out, a noon sun in; the gray set's trees |
| 6-2 hot white | w6white | the gray set, bleached |
| 6-3 honey | w6honey | the dawn set, its sun turned gold |
| 6-4 copper | w6copper | **Matt's mudflats painting**, enlarged here; our canoe twice as a wreck; our clouds |
| 6-5 plum, lanterns | w6plum | the dusk set; World 5's paper lantern hung six times |
| 6-6 night | w6night | the moon set, darker |
| 6-7 before dawn | w6predawn | the dawn set mirrored, sun out, one star |
| 6-8 ink to gold | w6ink, w6gold | the gray set mirrored, twice, the same trees |
| 6-9 the shut roof | w6roof | **Matt's firefly forest**, enlarged here, fireflies out, the dawn set's great trees in front |

No two alike: `apart.py` measures it (nearest upright: plum and night; sideways: ink and gold, which are one level). Rebuild: `relight.py`, `looks.py`.
**To use a set:** copy its four files to `src/assets/backdrops`, name it in `stageBackdrops.ts`, run `tools/perf/stripink.mjs`. Still to do then: the drawing check and Pokey's
clearness at each level's own places. I shot one place, on a toy level.
**The front:** `FRONT.md` and `front.json`, for ENG-LIGHT.

## 3. The list
Sizes come from the engine lanes' own stand-ins (herd, basket, leaf, lights, mud, tide, stroke, claw), read from their branches this morning. A painted piece drops in by its name.
Edits start from a picture picked in the same run, or from one we own, so an animal stays the same animal.

### Run 1: everything Worlds 6 and 7 need: 65 pictures, 158 tries
| Picture | Kind | Size in the game, px | First level | Does he stand on it? | Tries |
|---|---|---|---|---|---|
| manatee | new | 336x176 | 6-3 | yes: 156 px of flat back, 26 over the water | 4 |
| calf | new | 221x113 | 6-3 | yes: 100 px, 20 over the water | 3 |
| heron | new | 104x200 body, head 86x40 | 6-3 | yes: his crown is the floor | 3 |
| mudwall | new | 170x185 round a 100x150 box | 6-1, 6-4 | he digs through it | 3 |
| mudmound | new | 196x98 round a 120x86 box | 6-1, 6-4 | he digs through it | 3 |
| mudplug | new | 120x70 box, 25 more down both sides, 35 of belly | 6-4 | yes, on its top edge; it sinks as he digs | 3 |
| mudclods | new | clods 30, and 8 to 16; smear 240x40 | 6-1, 6-4 | no | 2 |
| bigleaf | new | 460x176 | 6-9 | no: he hangs from its vine | 3 |
| bighole | new | 520x190 | 6-9 | no | 3 |
| shutroof | new | 520x120 | 6-9 | no | 3 |
| basket | new | 104x76 | 6-5 | he is in it | 3 |
| lid | new | 112x30 | 6-5 | no | 2 |
| raft | new | 140x40, seven in a row | 6-5 | yes | 2 |
| cheeks | edit | her head 60x50, its foot at the rim | 6-5 | no | 2 |
| cheekshalf | edit | her head 60x50, its foot at the rim | 6-5 | no | 2 |
| spear | new | 30x165 | 6-2 | no: it hurts | 3 |
| fish | new | 104x112 | 6-1 | no: he comes up through rings | 3 |
| table | new | 180x90 | 6-4 | no: behind him | 3 |
| pipe | new | 400x90, repeats | 6-7 | no: he runs along beside it | 2 |
| pod | new | 72x92 | 6-6 | no | 2 |
| rootbars | new | 32x270 | 6-6 | no: a firefly fits through, he does not | 3 |
| rootsprung | new | 132x40 | 6-2 | yes: it throws the fruit | 2 |
| jackfruit | new | 60x78 | 6-2 | no | 2 |
| lunch | new | lunch 52x46, spoon 22x64 | 6-1, 6-4 | no | 3 |
| farstilts | new | 264x400, far away | 6-1 | no: a far view | 2 |
| manateewide | edit | 336x176 | 6-3 | yes | 2 |
| manateeblink | edit | 336x176 | 6-3 | yes | 2 |
| manateevine | edit | 250x160 of her | 6-9 | no | 2 |
| manateechew | edit | 336x176 | 6-3 | yes | 2 |
| mudbite1 | edit | 170x185 | 6-1, 6-4 | he digs through it | 2 |
| mudbite2 | edit | 170x185 | 6-1, 6-4 | he digs through it | 2 |
| moundbite1 | edit | 196x98 | 6-1, 6-4 | he digs through it | 2 |
| moundbite2 | edit | 196x98 | 6-1, 6-4 | he digs through it | 2 |
| calfwide | edit | 221x113 | 6-3 | yes | 2 |
| calfblink | edit | 221x113 | 6-3 | yes | 2 |
| caimanwide | edit | 262x96 | 6-3 | yes: not on the open jaw | 2 |
| fishlook | edit | 104x112 | 6-1 | no | 2 |
| calfhaul | edit | 136x104 | 6-9 | no | 2 |
| heronhaul | edit | 150x104 | 6-9 | no | 2 |
| turtlesit | edit | 96x60 | 6-9 | no | 2 |
| turtlesitshut | edit | 96x60 | 6-9 | no | 2 |
| turtlehaul | edit | 104x66 | 6-9 | no | 2 |
| doorhead | new | 267 across | 7-4 | yes: he trots on it as it rolls | 4 |
| doorbody | new | 300x270, seated | 7-4 | yes: up its arms and shoulders | 4 |
| headside | edit | 267 across | 7-4 | yes | 2 |
| headback | edit | 267 across | 7-4 | yes | 2 |
| headeye | edit | 267 across | 7-4 | yes | 2 |
| headeyeside | edit | 267 across | 7-4 | yes | 2 |
| doorstand | edit | 260x440 to its hands | 7-4 | yes: he climbs its arms | 2 |
| sentrysleep | edit | 96 tall with the spear | 7-5 | no | 2 |
| dustheavy | edit | 96 tall | 7-5 | no | 2 |
| dustlight | edit | 96 tall | 7-5 | no | 2 |
| ledges | new | three, each 84x34 | 7-2 | yes | 4 |
| noseface | new | 370x270 and 265 wide; its nose 140 wide, 70 up | 7-2 | yes: on the upper side of the tip of its nose, nostrils under his feet | 4 |
| ledgesawake | edit | three, each 84x34 | 7-2 | yes | 2 |
| noseopen | edit | 370x270 | 7-2 | yes | 2 |
| nosebreath | edit | 370x270 | 7-2 | yes | 2 |
| nosesneeze | edit | 370x270 | 7-2 | no: he is in the air by then | 2 |
| mossoff (his brow up) | edit | 96 tall with the spear, 75 to his head | 7-5, 7-8, 7-9 | no | 2 |
| bald | edit | 96 tall with the spear | 7-5, 7-9 | no | 2 |
| golemface | edit | 340x640 far off; 505 wide near | 7-1, 7-3, 7-7 | no | 3 |
| greathand | new | 300x110 | 7-6 | yes: in its palm | 3 |
| brokenends | new | 60x300, two of them | 7-3, 7-6 | no | 3 |
| pokeylookup | edit | his own size, 89 standing | 7-6 | he himself | 3 |
| calfup | edit | 136x104 of it | 6-9 | no | 2 |

### Run 3: the ten friends, and what must be painted again: 8 pictures, 20 tries
| Picture | Kind | Size in the game, px | First level | Does he stand on it? | Tries |
|---|---|---|---|---|---|
| friends1 | new | three, each 58 | 7-3, 7-8 | no: he stands on its seat | 3 |
| friends2 | new | three, each 58 | 7-3, 7-8 | no | 3 |
| friends3 | new | two, each 58 | 7-3, 7-8 | no | 3 |
| friends4 | new | two, each 58 | 7-3, 7-8 | no | 3 |
| friends1shut | edit | each 58 | 7-3, 7-8 | no | 2 |
| friends2shut | edit | each 58 | 7-3, 7-8 | no | 2 |
| friends3shut | edit | each 58 | 7-3, 7-8 | no | 2 |
| friends4shut | edit | each 58 | 7-3, 7-8 | no | 2 |

### Run 2: World 6 nicer: 33 pictures, 75 tries
| Picture | Kind | Size in the game, px | First level | Does he stand on it? | Tries |
|---|---|---|---|---|---|
| ribs | new | 512x300, repeats | 6-4 | no: behind him | 2 |
| manateehalf | edit | 336x176 | 6-3 | yes | 2 |
| manateein | edit | 336x176 | 6-3 | yes | 2 |
| manateeout | edit | 336x176 | 6-3 | yes | 2 |
| calfhalf | edit | 221x113 | 6-3 | yes | 2 |
| turtlekind | edit | 160x110 | 6-3 | yes: 108 px of shell | 2 |
| turtlewide | edit | 181x149 | 6-3 | yes | 2 |
| caimanhalf | edit | 262x96 | 6-3 | yes | 2 |
| heronwide | edit | 86x40 | 6-3 | yes | 2 |
| dotthree | edit | 46 tall | 6-4 | no | 3 |
| dotasleep | edit | 46 tall | 6-4 | no | 3 |
| mill | new | 640x420, behind | 6-7 | no: behind him | 3 |
| arch | new | 380x190 | 6-3 | no: he hangs from it | 3 |
| rootclimb | new | 44x255 | 6-8 | he climbs it | 3 |
| inkarch | new | 330x220 | 6-8 | yes: a flat top | 3 |
| weed | new | 46x84 each | 6-1 | no | 2 |
| smallfish | new | 36x20 each | 6-1 | no | 2 |
| sand | new | 512x74, repeats | 6-1 | he may stand on it | 2 |
| deepone | new | 900x260, dim | 6-9 | no | 3 |
| deepoeye | edit | 900x260 | 6-9 | no | 2 |
| clearbody | new | 512x380, repeats | 6-1 | no | 2 |
| graybody | new | 640x380, repeats | 6-1 | no | 2 |
| boat | new | 104x34 | 6-6 | no | 2 |
| breakfast | new | 150x70 | 6-8 | no | 2 |
| otterback | edit | 88 to his crown | 6-5 | yes, on rafts | 2 |
| otterlook | edit | 105 tall | 6-5 | yes, on rafts | 2 |
| otterblush | edit | 80 tall | 6-1 | yes, on a stump | 2 |
| planks | new | 512x54, repeats | 6-4 | yes, on hulls | 2 |
| plankstripe | edit | 512x54, repeats | 6-4 | yes | 2 |
| hullbits | new | hole 100x80, window 46, broken end 60x54 | 6-4 | no | 3 |
| bentrib | new | 23x130 | 6-4 | no | 2 |
| crowsnest | new | 110x110 | 6-4 | yes: its floor | 3 |
| mastpole | new | 34x310 | 6-4 | yes: lying down | 2 |

### Run 8: World 8: 8 pictures, 22 tries
| Picture | Kind | Size in the game, px | First level | Does he stand on it? | Tries |
|---|---|---|---|---|---|
| sleepkey | edit | his own size, 89 standing | 8-1 | he himself | 4 |
| holdtwo | edit | his own size | 8-1 | he himself | 2 |
| holdone | edit | his own size | 8-1 | he himself | 3 |
| holdnone | edit | his own size | 8-1 | he himself | 3 |
| bloom | new | 80x64, on a stem | 8-1 | he hangs from it | 3 |
| bloomhalf | edit | 60x64 | 8-1 | he hangs from it | 2 |
| bloomshut | edit | 30x64 | 8-1 | he hangs from it | 2 |
| firebed | new | 512x40, repeats | 8-1 | yes: he walks on it | 3 |

**Changed since this morning.** Dropped: the whole wreck, stern, mast, keel, tall arch and second boat. 6-4 is built of ENG-W6TIDE's parts (DIRECT-64, 3:48 PM). Those parts in
paint are in run 2: drawn by code they look right already. In: the haulers of 6-9 at SCOUT-W6's sizes, all of World 7.

**Changed at 3:56 PM (the lead):** the green water is out (ENG-W6LEAF's, from World 4's, f16297404). 7-2's ledges are three, told apart by shape, and the great face with the nose is in
(DIRECT-52's page, 9abeb4430: ledges 84 wide, face 370x270 and 265 wide, nose 140). The sentry lifts his cap of moss. The ten friends are in run 3: with them run 1 would have taken up to 175 minutes.
To keep run 1 inside two and a half hours, twelve pictures have one try less.
**7-2's great faces, 4:11 PM (DIRECT-52, ruled by the lead):** a family of their own, not the Golem: broad, brown-green, moss for eyebrows, a cold in the nose. Four states: asleep, awake,
the breath, the sneeze. The green water from the nose and the puff are the engine's, not painted.
**Where they go:** `src/assets/w7/faces/` by name (ENG-W6LEAF b921f72f0, `reference/qa-reports/ENG-W6LEAF/SOCKETS.md`). The small face, 265 wide with the SAME nose of 140, I make from the great one
when I cut it: the cheeks drawn in, the nose left alone. No paint for it.

**World 7, not in the list yet:** the Golem in pieces (7-9) and as the boss, from the sleeping face, after Matt's yes to it. 7-6's sleepers in their niches and the pillar: no sizes yet.

**Needs no paint** (code or a cut): rings, wake, drops, bubbles, glows, light beams, eyes in the dark, the ink (ENG-W6STROKE makes it from the colour picture), paper, blots,
the lit pod (the empty one, graded), the darker baskets, white herons (ours, graded), the pink bell and green feather, gushing water (Matt's sheet).

## 4. The runs, ready
Folder `day/`: `mkspec.py` (every prompt), `spec-1` (`1a` to `1d`), `-2, -3, -8.json`, `run.sh`, `walk8.py`, `sheets.py`, `caps.json`, `price.py`. Each run is ONE machine and ONE tap.
- **Create:** the exact arguments are in `caps.json` ("1", "2", "3", "8"). No bucket (it is refused).
- **In it:** `mkdir -p /sbx/home/w && cd /sbx/home/w && curl -fsSO https://raw.githubusercontent.com/mshaffe1111/Sloths-Adventure-/<commit>/reference/art/w6/day/fetch.sh && sh fetch.sh <commit>`,
  then `nohup sh run.sh 1 > run.log 2>&1 &`.
- **Run 1 paints in four parts** (`mkspec.py`): the manatee and five that others are made from; the Golem's face and every edit of a picture we own; the other new pictures; the other edits.
  The Golem's face comes on a sheet of its own (sheet 1). Nothing in the run hangs on it, so his yes holds nothing up; if he wants it different, `extra.json` paints it again at once as long
  as part b runs (about half an hour), later in part d.
- **Matt sees the first picture before all else:** the manatee in run 1, Pokey walking asleep in run 8. Four tries each. As soon as sheet 0 is whole, fetch it, push it and show him.
  - **He likes it:** its line in `picks.txt` ("manatee 37", "sleepkey 23"). That line is his yes. Only then is painted what is made from it: her calf and all their faces; Pokey's walk.
  - **He wants it different:** new words in `extra.json` (the spec's own form, new seeds). It is painted again next, on the same machine.
  - **He says stop:** `touch stop`. Nothing more is painted after the try in hand. Then end the machine, or it is charged to its limit.
  - **No answer yet:** everything that does not hang on it goes on. What does waits to the end, five minutes more, and is then left out.
- **While it paints:** each other sheet comes as soon as its pictures are whole (`cat sheet-<k>.jpg.b64`). **What others are made from is picked then, by eye:** calf, heron, fish,
  mudwall, mudmound, turtlesit, doorhead, headside, doorbody, sentrysleep, ledges (run 1), bloom (run 8). No line: it takes try 23. In part b `turtlesit` and `sentrysleep` are needed first,
  about 20 minutes after the Golem's face; the others not before part d.
- **His walk (run 8)** is made by Wan, as his idles were on 11-26: the picked picture is its first and its last frame, so it closes on itself. 33 frames, every second one is ours: 16.
- **Bring back:** `python grab.py <tag> <take> ...`, then cat its parts and check the md5; the walk's parts are ready as `walk-s<seed>.p<k>`. Fetch as they land, never at the end: twice a run was lost that way.
- **Run 2 needs run 1's picks** pushed first as `day/refs/pick-manatee.png`, `pick-calf.png`, `pick-heron.png`.
- **Rehearsed here with a stand-in painter,** run 1 with yes, no answer, stop, a different manatee and a different Golem; run 3; run 8 with yes, no answer and "different". Each did what it should. The real painter has not seen these prompts.

**Where the price comes from** (HF-SPEND's real runs, the same machine at $2.75 an hour): 21 new pictures in 513 s (24 s each) on 12-09, 22 at about 21 s on 11-15, 16 tall ones at
about 33 s; edits 62 s on 12-21, about 70 s on 11-14; Wan 79 to 98 s for 33 frames on 11-26, a fifth larger here. So 22 to 30 s a new picture, 60 to 72 s an edit, 95 to 130 s a walk,
4 to 12 min to load, 2 for the sheets.

| Run | Pictures | Tries: new, edits | Minutes | Limit | Price |
|---|---|---|---|---|---|
| 1 | 65 | 84, 74 | 113 to 150 | 150 | $5.17 to $6.88 |
| 3 | 8, and repairs | 12, 8 | 18 to 30 | 45 | $0.84 to $2.06 |
| 2 | 33 | 43, 32 | 54 to 74 | 80 | $2.46 to $3.67 |
| 8 | 8 and 4 walks | 6, 16 | 35 to 57 | 60 | $1.58 to $2.75 |

**Left at Hugging Face:** the log stands at about $52.66 on 12-19. World 5's two runs of 12-21 are not in it (about $4.35 by their reports), so about $48. That is worked out, not
read from the bill. World 5's painting day, if it is still to come, takes up to $8.94 of it.

**6-6's root bars** were tried as a cut from our own roots, twice. One cut was as pale as the way on; the other read as a pole to climb. So they are painted.

## 5. The style page
`sheets/style.jpg`: our own pictures, the colours, six rules. Lay every new take beside it before it is picked.

## Where I doubt, worst first
1. **No picture has been painted from these prompts.** I ran the whole run script here with a stand-in for the painter. The prompts themselves are untested.
2. **Edits may move the animal.** On 12-08 some came back mirrored or re-framed, and one long edit took 176 s instead of 65. If they are that slow, run 1 loses its last edits.
3. **The bright pink behind green things** can leave a pink rim. The cutter handles it, but the leaves will need a look.
4. **The manatee must be kind and also flat enough to stand on.** That is the hardest single picture. Hence four tries and first place.
5. **Two things in one picture** (lunch and spoon; clods; three weeds; three fish) sometimes run together. They are cheap to paint again alone.
6. **World 7's round head must read as a friendly doorkeeper, not as anybody's holy figure.** The prompts say so; I look at each take for it before anybody else sees it.
7. **The Golem's sleeping face is made from the painted face in his lair.** If Matt does not like that face, nothing else of him should be painted.
   **Run 8's disk:** three big painters on one machine. The first two are thrown away before the third comes; if there is still no room, the pictures are safe and only the walk is lost.
8. **Upright, plum and night are darker than I like,** and copper is mostly plain sky above the wreck. The level's own walls should help.
9. **6-8's gold and 6-5's lanterns** were seen at one place only.

## Found on the way, not mine
- `w6dawn-mid.webp` (live in 6-1 and 6-3) has a straight cut wall and a loose ragged piece. My sets do not use it.
- `w6moon-mid.webp` and `w6-mid.webp`: a crown cut straight at the join, and tall crowns fading away flat. Mended in my sets (`relight.py` mend, crowns).
- Upright, the game darkens the middle of the screen by up to 30% in every world (`scenery.ts` VIG).
