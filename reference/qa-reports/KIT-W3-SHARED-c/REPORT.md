# KIT-W3-SHARED-c: World 3's shared candidate, box 3 (t-kit-w3-shared). Written 12:22 PM ET Mon 11-30 (by `TZ=America/New_York date`)

## EXACT NEXT STEP
NOT FROZEN, NOT LANDED. Code head **673cd050f** unchanged (no code change this box: no still showed a CODE defect I could prove;
the floating-feet item was the harness's pin, settled by REAL=1 at the line).
1. **Gates on the head 673cd050f were started in this box at 12:20 PM ET and run on past the line** (none of box b's suite shards, CI
   line or drawcheck had an `exit N` line, so all were re-run here). Files: `gates/suite3of3-673cd050f.txt`, `suite1of3-…`,
   `suite2of3-…` (CI's glob, `--test-shard=i/3`), `ciline-673cd050f.txt` (gates.yml:157), `drawcheck-673cd050f.txt`. Each ends with
   `exit N`; a file without it is NOT a result. Late counts go to `t-kit-w3-shared-late` and '@parent', never to this branch.
   Box b's own files (lock 102/102 unchanged, known16 100/14 on both trees, the same 14 reds by file:line) stand: `t-kit-w3-shared-late`.
2. **Box d, first:** re-shoot all 14 with `REAL=1` (and Easy), get the lead's ruling on items 2-4, then FREEZE with every
   shard's totals line naming a file it holds; land only on 'your turn'.

## Step 2: THE STILLS (all 14 bricks, Normal, upright 390x844 and sideways 844x390): DONE
- Contact sheet: `stills/SHEET-14-bricks-normal.jpg` (28 of 28 shot). Each still: `stills/<brick>-normal-<land|port>.jpg`.
- Harness: `stills/brickshoot.mjs` (box b's, plus: the page console, CODE / NOWIDE / DROP / PORT env, a seed walk, the title card waited
  out, Dot's cards tapped through). Logs: `stills/run{A,B,D,F,G,H}.log` (each config's code, seed, the planted sections and the spots).
- **ROOT CAUSE of box b's 'TIMEOUT engine'** (not CPU starvation): the page's play-time build (`provenGen2Stage`, pipeline.ts) refused
  the probe's plan, so the stage never started: `gen2 3-2 (normal): no seed of 24 from 3 builds cleanly (the first: tip
  "hint.1-1.noMoss" has no Dot line in the kit's tips; ask: node n13 "Sf1<": threat ocelot*3: laid 2)`. The probe built with
  `buildGen2Stage` and never read `st.gen2.errors`. Fix (harness only): the borrowed World 1-2 sections' tips are merged into the
  probe kit's tips, and only a roll with no errors is planted (seed walk). Seen only because the page console was logged.
- Configs (run logs): A probe CODE_32 seed 3; B a bounce code seed 1; D a bounce code seed 5; F the bounce code with the pair
  dropped from the pool (lays the bounce up); G and H the probe code with the dark climbs dropped (lays the lit descents).
  DROP only takes OTHER bricks out of the pool; the brick shot is the shipped template, unchanged.
- **Easy: two rolls shot at the line** (`stills/easy/`, REAL=1, NOT judged); the full Easy set is the lead's ruling (6): with the re-skin. Every brick's ocelot socket is `easy: 'soften'` (w3LevelBricks.ts:29), so every brick with an ocelot
  lays differently on Easy: `node stills/brickshoot.mjs <dir> <seed> easy` with the same env per config.

## Polish check (each against the still that shows it)
1. **CLOSED, NOT A DEFECT (my pin): Pokey's feet sat about 30-40 px above the painted floor** in the pinned stills where he is pinned on a brick's lowest
   floor: `w3-shelves-dark-normal-land.jpg` (feet ~y280, floor grass ~y315), `w3-fall-climb-normal-land.jpg`, `w3-rise-climb-normal-land.jpg`,
   `w3-shelves-normal-*`. On a pillar top (`w3-bounce-pair-normal-land.jpg`) his feet meet the paint, so the pin itself can seat him:
   that points at the floor's collider top sitting above its painted top (STAGE-RULES §5b.3: nobody stands in the air), but the pin
   takes the LOWEST collider at the brick's middle and he may be in an air pose. Box d: dump `st.platforms` at x 6968 (run A seed 3)
   against the floor art's top before calling it.
   **CHECKED at the line (`stills/platdump.mts`, run A's roll, 0 errors):** under both shelves bricks the floor is ONE solid of style
   **'log'**, 938 x 90 (w3-shelves-dark: y 798, x 6521..7459; w3-shelves: y 734, x 8135..9073); the shelves are style 'branch', 24 tall.
   Pokey's feet sit on 734/798 exactly (the pin), and the painted stone floor's top is ~30 px lower in `w3-shelves-normal-land.jpg`, with
   NO log drawn anywhere. So the collider is real and above its paint: he would stand in the air in play. Not yet proven: whether the
   sprite's feet meet a collider top elsewhere (dump the bounce-pair pillar the same way) and which painter draws a 'log' 90-tall floor
   as stone. That is engine/painter ground (not this kit's WRITE files): box d proves it, then the lead routes it.
   **CORRECTION (12:24 PM, full-size look):** my 'feet meet the pillar top' was a half-size misread. In `w3-bounce-pair-normal-land.jpg`
   his feet are ~45 px above the pillar's painted top too, and that pillar is ALSO a 'log' solid (y 447, 268 x 308, run B seed 1). The
   gap is in EVERY still, on every 'log' solid, and Pokey is in an arms-up (air) pose in several: so it is EITHER the pin (the harness
   sets y = top - player.height, frozen in an air frame) OR every 'log'-style solid is painted as stone ~30-45 px below its top. Box d's
   test that settles it: a still from REAL play (Pokey walked onto the shelves' floor, no pin) on the same roll.
   **SETTLED (12:25 PM): `REAL=1` lets go of the pin and the game's own physics lands him: `stills/REAL-w3-shelves-normal-land.jpg`
   shows his feet ON the painted floor line. The gap was the harness's pin (y = top - player.height), not the art or the collider.
   Box d: shoot every brick with REAL=1 (the stills of record), not the pinned ones.**
   **The lead's ruling (1) met, UPRIGHT, real play (no pin):** `stills/REAL-w3-shelves-normal-port.jpg` (the shelves' floor, run A's roll,
   Normal) and `stills/REAL-w3-bounce-pair-easy-port.jpg` (the bounce-pair pillar, run B's code and seed 1): feet ON the paint in both.
   Plainly: the pillar's real still is that roll on EASY (`runEB-easy.log`), not Normal; Easy only softens ocelots, the pillar is the
   same brick. If the lead wants the Normal pillar too: `REAL=1 PORT=5206 NOWIDE=bounce,climb CODE='<runB code>' node stills/brickshoot.mjs <dir> 1 normal`.
2. **Floating stone** (art-director.md §4: logs, planks and boughs may float; rocks never do): the shelves and the climbs' top shelves are
   mossy STONE slabs in mid-air (`w3-shelves-*`, `w3-rise-climb-*`, `w3-rise-climb-over-*`). A question for the lead: is there a World 3
   ruling for hanging cave shelves? If not, they fail the floating rule.
   **The lead's ruling (2): the rule stands; R-165.646, K3's next job, not a landing blocker.** The pieces that float as stone: the
   shelves' slabs (w3-shelves / -dark: two or three 'branch'-style solids, 24 tall, painted as mossy stone, e.g. y 628 x 6859..7069 on
   run A's roll) and the top shelf of w3-rise-climb, w3-rise-climb-over and their dark twins. Stand-ins: I found NO float_class (or
   floatClass) field in src/game/art/inventory/w3.json or any world's inventory file (grep at the line), so I cannot name inventory
   pieces that may float; K3 starts by finding where the floating rule is carried for World 3 pieces, or asks for slung-slab / fungus-
   bracket / hanging-root art.
   **Ruling (3): R-165.647, K3's next job. Ruling (4): noted with `w3-bounce-up-dark-normal-land.jpg`. Ruling (6): Easy not needed for
   this landing; Easy stills of two rolls were shot anyway (REAL=1, `stills/easy/`, 18 stills; not judged in this box).**
3. **The hollow reads as a bottomless drop** from its lip (`w3-fall-climb-hollow-normal-land.jpg`: dark blue, no floor seen), while it is
   the safe way down. A safe drop should look safe before the player commits (STAGE-RULES §5b.3).
4. **Dark bricks: the next step is unreadable outside Pokey's light**: `w3-bounce-up-dark-normal-land.jpg` shows the bounce wall as a flat
   dark block with hard edges and the cap only inside his circle. Light fits the place (§5b.4), but every obstacle must stay readable.
5. PASS: lit vs dark are clearly distinct on every pair; no tile seams on the lit stone banks; steps and pillar tops read as standable at
   Pokey's size (`w3-bounce-pair-normal-*`, `w3-bounce-up-normal-*`); glowworms read as creatures.
6. Harness artifacts, not the game: a 'SECRET GOLDEN SEED' toast where the pin lands on a find (`w3-bounce-pair-dark-*`), one Dot card
   left in `w3-bounce-up-normal-port.jpg`. 3-2's opening line 'Stay where I can see you, oh, I can't, hear you, then.' reads clumsily
   (story keeper's call; not a brick).

## Learned
- A draft harness that builds with `buildGen2Stage` must read `st.gen2.errors` before planting: the play path (`provenGen2Stage`)
  refuses a roll the harness accepted, and the symptom is a silent 240 s wait. Log the page console in every harness.
- `npm install` fails on a fresh container (ERESOLVE, vite 8 vs esbuild 0.25); CI uses `--legacy-peer-deps`: `npm ci --legacy-peer-deps`.
- DROP (take other bricks out of the pool) lays a rarely picked brick in one run instead of a seed hunt.

## Lessons applied
D15, D40 (no code patch on a brick until the item is proven), D151, D153 (no gate claimed without its counts line), D168, law 3 (item 1
named UNVERIFIED, not claimed).
