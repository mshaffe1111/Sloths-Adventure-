# World 6's art: what we own, the nine skies, the paint list and its price (ART-W6, Wed 12-23)

**In short.** The nine skies cost nothing and are done. The list is short: 71 pictures in three runs, in the order of worth. **Nothing is spent. Every run is Matt's own tap.**

| | Buys | Price | With one repair run |
|---|---|---|---|
| **The least** | Run 1: World 6 looks finished. No stand-in is left in a place a player looks at | **$3.02 to $4.35** | up to $5.95 |
| **The middle** | Runs 1 and 2: the in-between faces, the kind turtle, Dot's three feathers, the mill, the painted river bed | **$4.69 to $6.87** | up to $8.47 |
| **All of it** | Runs 1, 2 and 3: the giant asleep under 6-9, the painted water, breakfast, three more otters | **$5.52 to $8.48** | up to $10.08 |

The high figure is each run's whole time limit, which is what we have charged since 12-17. **Count on the repair run ($1.60 at most):** nearly every past job needed one.
My advice: run 1, then look at the levels, then decide run 2 from what still bothers us.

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

### Run 1: the least: 44 pictures, 113 tries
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
| cheeks | edit | her head 60x50, its foot at the rim | 6-5 | no | 3 |
| cheekshalf | edit | her head 60x50, its foot at the rim | 6-5 | no | 2 |
| spear | new | 30x165 | 6-2 | no: it hurts | 3 |
| fish | new | 104x112 | 6-1 | no: he comes up through rings | 3 |
| wreck | new | 650 to 700 x 330 | 6-4 | he goes through it, and swims over it | 3 |
| stern | new | 130x860, a hole at its foot | 6-4 | he digs through its foot, and dives through it | 3 |
| keel | new | 120x220 | 6-4 | yes: its top | 2 |
| mast | new | 150x520, pole 30, nest floor 380 up | 6-4 | yes: the nest standing, the pole lying | 3 |
| tallarch | new | 150x560 | 6-4 | yes: a flag stands on it | 3 |
| boat2 | new | 800x150, its wheelhouse 160x180 | 6-4 | yes, on the way home | 3 |
| ribs | new | 512x300, repeats | 6-4 | no: behind him | 2 |
| table | new | 300x150 | 6-4 | no: behind him | 3 |
| pipe | new | 400x90, repeats | 6-7 | no: he runs along beside it | 3 |
| pod | new | 72x92 | 6-6 | no | 3 |
| rootbars | new | 32x270 | 6-6 | no: a firefly fits through, he does not | 3 |
| rootsprung | new | 132x40 | 6-2 | yes: it throws the fruit | 2 |
| jackfruit | new | 60x78 | 6-2 | no | 2 |
| lunch | new | lunch 52x46, spoon 22x64 | 6-1, 6-4 | no | 3 |
| farstilts | new | 264x400, far away | 6-1 | no: a far view | 3 |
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

### Run 2: the middle: 18 pictures, 42 tries
| Picture | Kind | Size in the game, px | First level | Does he stand on it? | Tries |
|---|---|---|---|---|---|
| manateehalf | edit | 336x176 | 6-3 | yes | 2 |
| manateein | edit | 336x176 | 6-3 | yes | 2 |
| manateeout | edit | 336x176 | 6-3 | yes | 2 |
| calfhalf | edit | 221x113 | 6-3 | yes | 2 |
| calfup | edit | 136x104 of it | 6-9 | no | 2 |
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

### Run 3: all of it: 9 pictures, 19 tries
| Picture | Kind | Size in the game, px | First level | Does he stand on it? | Tries |
|---|---|---|---|---|---|
| deepone | new | 900x260, dim | 6-9 | no | 3 |
| deepoeye | edit | 900x260 | 6-9 | no | 2 |
| clearbody | new | 512x380, repeats | 6-1 | no | 2 |
| graybody | new | 640x380, repeats | 6-1 | no | 2 |
| boat | new | 104x34 | 6-6 | no | 2 |
| breakfast | new | 150x70 | 6-8 | no | 2 |
| otterback | edit | 88 to his crown | 6-5 | yes, on rafts | 2 |
| otterlook | edit | 105 tall | 6-5 | yes, on rafts | 2 |
| otterblush | edit | 80 tall | 6-1 | yes, on a stump | 2 |

**Needs no paint** (code or a cut): rings, wake, drops, bubbles, glows, light beams, eyes in the dark, the ink (ENG-W6STROKE makes it from the colour picture), paper, blots,
the lit pod (the empty one, graded), the darker baskets, white herons (ours, graded), the pink bell and green feather, gushing water (Matt's sheet).

## 4. The runs, ready
Folder `day/`: `mkspec.py` (every prompt), `spec-1, -2, -3.json`, `run.sh`, `sheets.py`, `caps.json`, `price.py`. Each run is ONE machine and ONE tap.
- **Create:** the exact arguments are in `caps.json` ("1", "2", "3"). No bucket (it is refused).
- **In it:** `mkdir -p /sbx/home/w && cd /sbx/home/w && curl -fsSO https://raw.githubusercontent.com/mshaffe1111/Sloths-Adventure-/<commit>/reference/art/w6/day/fetch.sh && sh fetch.sh <commit>`,
  then `nohup sh run.sh 1 > run.log 2>&1 &`.
- **Matt sees the manatee first:** her four tries are painted before anything else. As soon as sheet 0 is whole, fetch it, push it to this branch and show him.
  - **He likes her:** write her line in `picks.txt` ("manatee 37"). That line is his yes. Only then are her calf, her yawns and the calf's painted.
  - **He wants her different:** put new words in `extra.json` (the spec's own form, new seeds). She is painted again next, on the same machine.
  - **He says stop:** `touch stop`. Nothing more is painted after the try in hand. Then end the machine, or it is charged to its limit.
  - **No answer yet:** everything that does not hang on her goes on. What does waits to the end, five minutes more, and is then left out.
- **While it paints:** each other sheet comes as soon as its pictures are whole (`cat sheet-<k>.jpg.b64`). Picks for calf, fish, mudwall and mudmound go in `picks.txt` too; with no
  line it takes try 23.
- **Bring back:** `python grab.py <tag> <take> ...`, then cat its parts and check the md5. Fetch as they land, never at the end: twice a run was lost that way.
- **Run 2 needs run 1's picks** pushed first as `day/refs/pick-manatee.png`, `pick-calf.png`, `pick-heron.png`.
- **Tries:** three a new picture, four for the manatee, two an edit, three for Dot.

**Where the price comes from** (HF-SPEND's real runs, the same machine at $2.75 an hour): 21 new pictures in 513 s (24 s each) on 12-09, 22 at about 21 s on 11-15, 16 tall ones at
about 33 s; edits 62 s on 12-21, about 70 s on 11-14. So 22 to 30 s a new picture, 60 to 72 s an edit, 4 to 12 min to load, 2 for the sheets.

| Run | Pictures | Tries: new, edits | Minutes | Limit | Price |
|---|---|---|---|---|---|
| 1 | 44 | 84, 29 | 66 to 91 | 95 | $3.02 to $4.35 |
| 2 | 18 | 18, 24 | 37 to 52 | 55 | $1.68 to $2.52 |
| 3 | 9 | 11, 8 | 18 to 29 | 35 | $0.83 to $1.60 |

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
6. **6-4's seven pictures** are at DIRECT-64's sizes, final since the lead's GO at 11:04.
8. **Upright, plum and night are darker than I like,** and copper is mostly plain sky above the wreck. The level's own walls should help.
9. **6-8's gold and 6-5's lanterns** were seen at one place only.

## Found on the way, not mine
- `w6dawn-mid.webp` (live in 6-1 and 6-3) has a straight cut wall and a loose ragged piece. My sets do not use it.
- `w6moon-mid.webp` and `w6-mid.webp`: a crown cut straight at the join, and tall crowns fading away flat. Mended in my sets (`relight.py` mend, crowns).
- Upright, the game darkens the middle of the screen by up to 30% in every world (`scenery.ts` VIG).
