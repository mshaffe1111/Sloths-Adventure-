# ENG-W5D: 5-3's pieces, the feast at bug size

**STATE:** all nine pieces and LET IT BREAK built, tested, pushed. **Final code head c32405f32228e4242cc933c62e26f4caf9fbd35a**
(release A takes 7b7e22dfeb17f04fd96a3d97e6e92d56623b9bbe, one drawing commit before it); later commits hold only stills, logs and this page. J4 (262b76e18) is merged in. Every check below has run; the four red files are red the same on J4 without my code.
**EXACT NEXT STEP:** none for me. ENG-W5C takes the hash (release A: 7b7e22dfe with DIRECT-53's rows, t-direct-53 abe831783; J6 or later: c32405f32); then the paint under OWED.

## For the level builder (read first): each piece, one row of data, its limits, what must never be set
All are rows on a `DirectLayout` beat (`w5Feast.ts` FeastBeat, laid by `layFeast`, checked by `feastFaults`: a bad row THROWS and says why).
Heights are the y of a top; `x` is a middle unless it says x0..x1. Never change a piece's numbers for one level. Nothing here costs a heart but a fall off a run over a real drop.
- **Table and cake** `cloths: [{ x0: 0, x1: 1500, y: 1000 }]`: hard ground drawn as tablecloth; `cake: true` draws iced cake (hills, cliffs).
- **Sugar** `cubes: [{ x: 700, floor: 1000, n: 2 }]`: a hard column 60 wide, 56 a cube, n 1 to 3. Never a step of more than one cube on the way on
  (stairs: x 60 apart, n 1, 2, 3, then a floor 224 up).
- **Cream** `cream: [{ x0: 1200, x1: 1390, floor: 776 }]`: SOFT, 90 to 480 long, 20 up (he walks onto it). Never anything, nor an edge, within
  60 px of either end: a wiggle sets him down there, and a slot narrower than he is held a bot hopping.
- **Jelly bridge** `jellies: [{ x0: 1714, y: 908, n: 4, petalOver: 1 }]`: 2 to 4 jellies 96 wide, 16 apart (`gap` 4 to 20). The low floor is exactly
  70 under `y`; a hard bank within 20 px of each end, from 110 over `y` to 40 under; the far bank 340 long. He cannot fall between them.
  Onto the next one as it swells he goes 224 px up, on the spot 168. `petalOver` hides a petal only a swell and a second jump reach.
- **Cookies** `cookies: [{ x0: 1750, y: 860, n: 4, apart: 60 }]`: 130 wide, break 1.1 s after he lands, back in 30 to 35 s off screen or on a set-back.
  No gap over 90. Always over a low HARD floor 60 to 96 down (or jellies), under the whole row: the maker flies him out of it both ways, both
  settings, every cookie gone. Over a pit only as the next row.
- **A cookie run over a REAL DROP** `cookies: [{ x0: 1250, y: 880, n: 3, drop: true }]` (Normal's real ask; the lead's ruling C): he drops onto it from a hard ledge
  230 to 250 over it (160 long, within 90 px) and can't hop back, so nobody waits on a ledge with the way on gone; a fall makes every cookie whole. At most 4, gaps 90
  at most, a hard far ledge within 90 px (96 up at most), a flag within 700 px before the edge, and nothing else by it to stand on or hold. The first holds 1.8 s, to look.
  Easy: the same row over one low floor under all of it, 80 under the cookies, that he hops out of onto the far ledge. Toy 5-96 (`?fixture=cookierun`).
- **LET IT BREAK** `cookieDrops: [{ x0: 1500, x1: 1720, y: 1000, cliff: 750, hint: '...', fly: '...' }]`: lays the cookie and the big jelly. x0 = the near
  ledge's end, x1 = the cliff's face (200 to 250 apart), `y` = ledge and cookie, `cliff` = the cliff's top, 232 to 266 over the ledge. You lay the ledge
  (160 long), the cliff (260 long, its face down past the jelly) and the floor 186 under the ledge. While the cookie is gone the jelly keeps
  heaving, so a child who missed walks off the ledge and is thrown over. `hint` is said after 8 s by it or 3 s stood still; `fly` as he sails over.
- **Beetle** `beetles: [{ x: 1500, floor: 776 }]` (`flip`): a hard shell 64 up, 92 px of it to stand on, breathing 3 px either way.
- **Sniff cake** `sniffs: [{ x: 600, floor: 800, take: 0 }]`: a hard cake 60 high. Walked into, he sniffs 0.97 s and is tugged 24 px back; hopped, nothing. A Jump
  ends it. At most 4 a level, 600 apart, hard floor and nothing else 110 px both sides. Its three lines come by themselves, in order (Dot, Pokey, Dot), each once it was really shown.
- **Ribbon** `ribbons: [{ x: 2724, top: 800, bottom: 1240 }]`: a climb, up or down; a ledge ends within 40 px of it at `top`, a floor under its foot. After a long floor or an icing slide make its ledge 480 px or
  more: he comes off them with the leaf open and sails over a shorter one, under the table (DIRECT-53, REPORTED: 420 was too short on Normal).
- **Icing** `icing: [{ pts: [{x,y}, ...] }]`: a slide, 4-7's rules (32 degrees at most, a floor meeting both ends; finish with a level stretch).
- **Far table** `farTable: [{ kind: 'teapot', x: 500, floor: 1000, h: 340 }]` (fork, spoon, teapot, cup, cakes): never a floor. It stands behind the cloth or
  cake laid under it by itself, a slope too, and takes the colour of the sky being played; over a drop wider than about 0.6 of it its foot melts into the haze. `floor` counts only where the feast laid no ground.
  They pass at 0.22 of his pace: keep one every 1500 to 2700 px of road, so NO SCREEN IS BARE (farSky.test.ts, every level with a far table, both settings, both ways up). Bare only where a LET IT BREAK
  is in view: nothing within about 1650 px of its x, so he reads the arc on clear sky.
- **Lessons a level takes as known** `known: ['soft', 'pads']` (top of the layout; any World 5 lesson of w5Kit.ts W5_TEACH): Dot leaves them unsaid there; a wrong name throws.
Lessons (jelly, cookie, shell) come by themselves as the first of each comes into view.

## The bar, all at c32405f32 unless it says so (counts copied from logs/)
| bar line | result | log |
|---|---|---|
| toys 5-65..5-69 and 5-96 x every bot x both settings x seeds 1-12 | `COUNTS` summed over 24 slices: runs 648 bad 0 (bad = no clean shrine, a life, a heart, a rescue, or a sniff in the air; on 5-96 Normal a fall into the drop is counted, not bad: `hearts` over 12 runs each: kid 4, child 14, middle 10, adult 0, expert 0; no life; Easy 0) | toybar-seeds1-12 |
| the lock against J4 262b76e18 | `COUNTS builds 3264 (head 3264) stages 102 unchanged 102/102 moved 0` | lock-diff |
| drawcheck, six toys, both ways | `played 12 of 12 asked`, `PASS (246 s)`; the whole frame: 31 to 59 pictures (limit 400); 3.5 to 5.5 screens (limit 7.5); 0 gradients | drawcheck-toys |
| tsc, generalitycheck | `tsc EXIT 0`; `26 literals, 26 known`, `PASS` | tsc-generality |
| my tests (w5Feast, farSky, feastPlay, feastRow, feastReach, heldThumb, w5Soft, w5OwnRows) | 77 pass, 0 fail | my-tests |
| test files importing a file I touched, one process each (at 287bc080a; only w5Feast.ts, w5FeastArt.ts, w5FeastLook.ts and tests changed after) | 92 files: 1148 tests pass, 4 fail (artUse, padsRow 5-73, rudeRow's tree, treeFold), each red on J4 too; the 22 that reach the feast's files run again at c32405f32: 21 green, artUse red | touched |

**Asked for by name (feastPlay.test.ts, the real engine, Normal and Easy together):**
- Jelly bridge from every start speed (0 to 285, walking, hopping, thumb on and off): 240 runs, 240 over, 0 fell between two.
- Nobody stranded by a broken cookie: every cookie gone, from both ledges and the low floor, both ways: 72 of 72 out, lives 0.
- The sniff never causes a fall: 48 sniffs, 0 in the air, longest 0.97 s; a Jump on every frame of the walk up to a cake: 52 of 52 whole jumps.
- LET IT BREAK: 96 falls: 56 over, 28 steered away and back on the ledge, 12 with a foot still on the ledge as it went; 116 tries without the drop, 0 over.
- ROOM-RESTART: `newFeast(row)` twice is equal; restartRoom in the middle of a wobble, sniff, throw, crack or breath equals a fresh start for 3600 frames; a room he is not in,
  restarted on every frame, changes nothing of his (ENG-W5JOIN's find; red first).
- A fall off that run costs what World 5's drops cost (ENG-W5T): one heart, back on the ledge before it, every cookie whole.
- THE HELD THUMB (heldThumb.test.ts, through the game's own touch input; each red first): after a sniff, a soft seat, a trap chair, at Meeca's trunk and on 7-4's slide a finger
  still held still counts; 48 World 5 toys on both settings, held right and slid down: no beat of any lane forgets it.
- THE REAL-REACH SEARCH (feastReach.test.ts): every feast toy to its shrine, nothing missed, no trap, both settings. On 5-3 itself (t-direct-53 b8ab1e382 with this code)
  w5RealReach passes whole; it stopped at x 18997 before.
- The run over a real drop: back up to a ledge 218 px over it 0 of 675 tries on each setting (at 180: 131 Normal, 209 Easy; the highest he gets is 195 and 214); off the ledge at
  any speed onto a cookie 40 of 40; on from every cookie with those behind gone 3 of 3.
**Planted, each RED:** no wobble; no swell; the jelly never heaves; DROP_SKILL off; one bad row for each fault the maker names (w5Feast.test.ts).
**Two faults of my own the bar caught, fixed at the root:** a Jump on the frame he touches a cake was swallowed by the sniff (the middle bot, seed 3; the test was red
first); the gold sparks of bounce after bounce held four gradients a frame (drawcheck's limit is 2), so a jelly throws none.

## What changed
- New: `w5Feast.ts` (rules, the wobble, the sniff, the drop's flight, the far things' foot, the maker's faults, FeastPlay with
  `restartRoom`), `w5FeastArt.ts` (the ONE lookup), `w5FeastLook.ts`, `direct/feastHarness.ts`, three test files, `tools/engine/w5dtoybar.ts`, `w5dshoot.mjs`.
- Hook lines, each marked ENG-W5D: lay.ts, w5Play.ts, w5Kit.ts, w5Lines.ts, dotTips.ts, threadFixtureStage.ts, firsttimer.ts (DROP_SKILL), realReach.ts (the feast's three moves, a wait at a stump, a floor under jellies is buried), engine.ts (`giveBackThumb`, `takeShown` tells the feast a line was shown; the throw, the sniff's
  hold and lean, no cap's rim or sparks on a piece with its own art, Dot's card clear of the jellies).
- Beyond the brief's list, small: `types.ts` Platform.throwV / swellV, read by levelCheck.ts and flowerReach.ts (without them the level check calls the cake cliff unreachable);
  mossSlide.ts `look` and mossPiece.ts (an icing run is not drawn as moss); a sheet getter in w5Art.ts and puzzleArt.ts.
- 5-9's rooms take the feast by one line in W5Play's constructor (ENG-W5JOIN's).

## Pictures (111 with horizon/, 390x844 and 844x390 at 2x, `no page errors` on every toy run)
(cookies, feast, cookierun and 5-3-shade at the final look; feast-gold and sniff at 24902ea51 and hill, jelly before that: older shade in their recesses.)
pics-jelly, pics-hill, pics-cookies, pics-sniff, pics-feast, and pics-feast-gold (the feast under 5-3's sky), pics-cookierun and pics-5-3-shade. To play: `npx vite`, then `?fixture=jelly`, `hill`, `cookies`, `sniff`, `feast`, `cookierun`.
**What looks rough:** every look but the beetle and the sniff cakes is a stand-in. Sugar is little cakes, the cookie a lace plate, jelly the glow mushroom's cap, the ribbon a strip of
cloth, the far fork and spoon lanterns. The tablecloth's folds repeat like wallpaper (clothFace is the cure). Dot is dark while she tugs (the night tints her there;
the guide's own Dot glows). The dark squares at a pit's corners are ENG-STEPFOOT's.

## The lead's four fixes and what followed (looks, plus one line of play)
1. Cake was wallpaper: now layers of sponge, cream and jam that never line up twice. 2. Far things were see-through: solid, misted with the played sky (night and 5-3's gold both shot),
standing behind the ground they are over. 3. The cookie's card comes down as it breaks. 4. A pit under a cookie has a shadowed back wall, also while its floor is under the screen.
5. The first laugh could be lost (DIRECT-53's real plays): bumping a cake and jumping used up "Pokey. No." unsaid. A sniff's line now counts only when Dot's guide reports
it shown (`guideShown.ts`, the game's own rule: its card up 1.5 s); else the next cake says it again. Both red first, both settings (feastPlay.test.ts, the sniff).
6. Painted far things will take the played sky's colour too (w5FeastArt.ts `haze`): paint them in plain colours. MY MISTAKE: I sank them by every real drop, judged on a toy
   with one drop; 5-3 has 29, and half of it lost its feast (DIRECT-53 saw it). Undone (8df8d3a65). With ENG-LIGHT's mist only the one wide drop still showed a foot in the air: there it melts away (7b7e22dfe). Pictures: horizon/.
   The lesson: judge a look on the real level, not on a toy; and a look that can empty a screen gets a test that counts screens (farSky.test.ts). It found 5-3 bare upright for his x 24564..25404
   and 26064..27604: two rows for level53.ts sent to DIRECT-53 (fork 23300 to 24000, a cup at 27500), green with them.
7. The recesses' flat dark box is now their own cake or cloth in a soft warm shade, deepest under the lip: one baked picture where the flat fill was. Shot on 5-3 itself: pics-5-3-shade.
8. A THUMB STILL HELD WAS FORGOTTEN after a sniff (DIRECT-53), and after every beat that takes his steering. Cured in one place, engine.ts `giveBackThumb`: what a step takes of what he holds is given
   back as the frame ends. LIVE ON MAIN db5991b36 today: 5-M (its trap chairs, and sliding away from a carving trunk: 0 px) and 7-4 (no steering on the slide till he lifts).
9. An upright line at the slide's top (the lead's eye): the icing's drips began again there and a sliver of background showed. One coat over the join now (c32405f32; horizon/slide-top-seam-before.png and -after.png).

## The table (12-22 evening, written 6:47 PM ET; replaces the back walls, the hung far things and the swagged cloth)
What it does, all from the level's own rows, no row changed:
- **Cakes** are a few layers deep and stand on a china plate (cut from the painted cake's own) on a lace-covered table, with a crust, crumbs and round icing ends. `standings()` in `w5FeastTable.ts` says where each foot is; cakes against each other share one plate.
- **Tables**: `tables()`; three cloths in turn (ivory, rose, blue), never two alike side by side, each with its own folds; the lace hangs round where it ends free.
- **No box** stands in a hollow: the forest shows through. A test refuses any plain fill in `w5FeastLook.ts` but the dusk under a cloth.
- **The far feast** stands whole on one far table, near its painted size, everywhere; small things are laid between the row's own. `farTable`'s `floor` and `h` no longer change the picture.
- **The ribbon** is rose satin (it was two squares of silk that did not meet).

- **The cookies** are biscuits hung on two silk threads (`w5FeastSweets.ts`, `hungSilk.ts`): a crack runs down where he stands, it snaps along that crack, and golden crumbs and two chips fly up (`Platform.ownCrumbs`: the engine throws no earth there). Size, place and timing as before. No plate under them: left hanging it would look like a floor (the lead agreed).
- **The jellies** are turned out of a fluted mould, their edges lighter and seen through; the squash on landing is the one they had. **The cakes' insides** have crumb, soft patches, and sides that turn out of the light.

Polish check, all in `pics-table/`: `pieces-up.jpg`, `pieces-side.jpg` (the cookie whole, cracking, breaking, whole again; both jellies at rest and pressed; two tall cakes), `walk-up.jpg`, `walk-side.jpg` (the whole of 5-3 on Normal, a still every 850 px, about 3 s), `before-after-up.jpg`, `before-after-side.jpg`. Easy was looked at in 8 places; there the slope's cake was cut short above its cloth: fixed. The walk and before/after sheets are from e002553b7, before the golden crumbs.

### The join must
1. **Look at the pit just past the tall cake** (x about 25950 to 26700; walk-side row 8, third; pieces-up "tall cake 2"): its dark stands as a flat slab from the far table's lace down, with hardly any mist. ENG-LIGHT's new mist may cure it; nothing was built for it here.
2. **Have `protoArt.ts` import `drawHungSilk` from `hungSilk.ts`** and drop its own copy (ENG-W5E's, on t-eng-w5e; copied here word for word).
3. Take from this branch onto main 88d80496d: `git checkout 49bf048dd -- src/game/farSky.test.ts src/game/hungSilk.ts src/game/w5Draw.test.ts src/game/w5Feast.test.ts src/game/w5Feast.ts src/game/w5FeastArt.ts src/game/w5FeastIcing.ts src/game/w5FeastLook.ts src/game/w5FeastSweets.ts src/game/w5FeastTable.ts src/game/engine.ts src/game/types.ts` (engine.ts one line, types.ts one field: merge those two if others touched them).

### Checks
On 382bafe3b: tsc clean; feast, sky, draw, feastPlay and directLevel53 tests 55/55; generality, build and chunkcheck PASS; clipcheck PASS; frame: struck, see 5-2's section.
On e002553b7, before the crumbs: drawcheck PASS on 5-3, 5-65 to 5-69 and 5-96; floorsee (t-eng-w5f's) PASS on all of 5-3, both settings and shapes.
paintcheck PASS on 382bafe3b.
Whole suite not finished: 3,553 passed in the part that ran (begun on e002553b7, before the crumbs' 3 lines of play code), killed by a restart; left to the join. Its one "not ok" is a TODO on main too (R-165.312), not a failure. On 382bafe3b the 77 files this work can touch (crumbling floors, engine, all w5, sky, draw, art, direct levels): 836 passed, 0 failed.

Still stand-ins, worth a painting: the jelly, the cookie, the cloths' folds, the cake's inside, the icing, the satin ribbon.

Learned: judge Easy's own ground too, its stairs meet a slope where Normal has none; a repeat that does not add up to its tile's height shows as a hairline; a still of each piece in each state goes with the first push, not on request.

## 5-2's dining room (12-22 evening; accepted by the lead on d762f6bf8; not part of 5-3's take)
Carved chairs, seats on rails with front legs, turned table legs, a round bounce cushion, the polite armchairs' back in carved wood: `w5ChairsWood.ts`, baked over World 5's own painted trunk; the frame names in `w5ChairsLook.ts` are as they were. No size, top or box changed. Sheets, before above after: `pics-dining/dining-side.jpg`, `pics-dining/dining-up.jpg`; the whole of 5-2, a still about every 3 s: `walk52-side.jpg`, `walk52-up.jpg`. The two cushions over drops hang on silk (`hungSilk.ts`) and dip with him.
Frame: NOT PROVEN here. My timing scripts did not hold the picture quality or the polish, and kept no canvas sizes; every frame figure in this report from 12-22, 5-3's too, is struck. REL-52 measures.

### The armchair's wood under his feet (12-22, late; b43dfa2ae, one commit on 81731f7e2)
floorsee went red, now and then, on 5-2's armchair above the ladder (Normal, upright, x 20910): on live 88d80496d too, the same numbers. Cause: the DRAWING of the chair as it moves. It bobbed and crouched to hop even with him on it, and the wood went with it: up to 16 px below his feet, in as many as 52 frames of 112. Cure: the wood is stiff, only the cushions give; and a chair he stands on stands straight and still. Two new tests (every pose, every moment of the beat), the first red without the cure. floorsee after it: no armchair red or LOOK in two whole runs. Stills: `pics-dining/armchair-stood-on.jpg`, `armchair-poses.jpg`.
My earlier test of the wood's top looked past tilt and squash, so it could not have seen this.
The release's own red, x 14137 to 14389, y 1190 (block 99, the ladder's floor): THE TOOL, cured in 46e91ba5b. It took the block away and compared the floor with what was then drawn there: a pit's dark mist nobody ever sees. Stepped over nine commits from live to the release: the floor's edge is the same colour in all (81 66 60 upright, within 1); the number moved only with that mist (0.10 live, 0.07, 0.41, then 0.03 from ENG-LIGHT's 6e4744773 on). Now both pictures are drawn without the mist, but only in columns where none lies on the floor in play. It reads 1.00 both ways. Planted there: a wall, no floor, mist over it: each RED. 5-3's two hidden boughs (before f1529bcc2): RED in both shapes. The bar is 0.05 as before. Whole: 5-2 on both settings and shapes PASS (with the armchair cure); 5-1, 5-3, 5-4 Normal, both shapes, PASS. Still: `pics-dining/ladder-floor.jpg`.
In that whole run five armchairs read LOOK sideways (0.28 to 0.56): the checker stands him there without running the chair's clock, so it can see one tilted in a bow or a pose. In play it straightens under him.
Checks on d8e23cf67: clipcheck, drawcheck (5-2), build, chunkcheck, generality, paintcheck PASS; 188/188 tests. On b43dfa2ae: tsc, the chairs, 5-2 and draw tests 137/137.

## OWED
1. **Paint**, dropped in by name in `w5FeastArt.ts` (FEAST_ATLAS): cubeA/B, cream, jellyA/B/C, jellyBig 240x96, cookie + cookieCrack1/2, crumbA/B/C, icingTop, beetleA/B, ribbonBow/Mid/Tail,
   clothTop, clothFace (one big 1024x960 picture: set FEAST_FRAMES.clothFace to that as it is wired), farFork, farSpoon, farTeapot, farCup, farCakes; Pokey leaning in to sniff (he is tilted now) and Dot pulling. No fork or spoon exists in the game: lanterns stand there.
   When the beetle and cakes are painted, measure their tops against BEETLE.up 64 and SNIFF.h 60.
2. **Sound:** no snore exists; the beetles are silent. The sniff uses the steam puff.
3. **Dot's card:** `fly` waits behind any card already up; in 5-69 the cookie line held it till he was on the slope. In 5-3 keep the 8 s before the drop free of lines.

## Hours
From 9:27 AM ET. Written 1:46 PM, 12-22: about 4 and a quarter hours, past the 4 h stop on the lead's word (12-22, after 1:24 PM) to finish the checks.

## 12-22/23: no speech card over a live danger in World 5 (12:02 AM ET; code: df3418c8e0daeca4a1d6e9f2f8243c18ddd24b7f, one commit on J7 50bc1c35a)

**Root cause.** The butlers HAD a keep-out (RudePlay.keepOuts), but (1) it is only weighed when a card is put down, so nothing saw a butler walk in under one already up; (2) it is as
long as his bough, so sideways no spot was clear of it and it lost. The wants' boxes have both cures already (in the law, and watched while a card is up).

**Cure.** GuideView.dangers, filled each frame by W5Play.guideDangers with what is live NOW, where it is; the wants' own rules read it. A card is put down with 56 px beside it.

| World 5's pieces | can cost him | in the list |
|---|---|---|
| pouring butler, his tea (5-6, 5-9) | a heart, a sit | yes: he always; the tea from its tip; over a rail its one place always |
| butler with a cup (5-6) | a sit | yes, held out |
| chairs that hop (5-2, 5-8, 5-9) | a sit | yes, out on the road; not still or latched ones |
| polite trolley (5-1, 5-6, 5-7) | a sit | yes, from when it rolls; not one on a rail (his ride) |
| cake tray, teapot steam (older stages only) | sleepy | yes, held out / from its rattle |
| spiders (older stages only) | a heart | already v.enemies |
| soft beds, seats, carvings, cocoons, Seamstress | sit / none | no: they never move (keepOuts) |
| feast, web, moonflowers, posts, lifting steam; 5-7's camp and Meeca's things | nothing | no |

**Measured on the real page** (dev server, he is moved along by script; samples with a card on a live thing, before -> after, sideways): 5-6's row 40 -> 0 (a second pair 28 -> 1); its rail
butler 9 -> 1; 5-9 23 -> 1; 5-2's chairs 7 -> 0. Upright 0 -> 0. What is left is a card on its way off him. Cards ON POKEY in 5-6's row, sideways: 1 -> 3 of about 70 samples in both
runs that counted him: more than before, never two pictures' rest; the move off a butler can pass over him.

**The older worlds do not move:** 1-2, 2-3, 3-1, 3-9, 4-1, 4-4, 6-2, 7-3, 8-2, 9-2, 10-2: 120 card places each, the same to the last digit; 5-6 (the control) differs.

**The door and Pokey.** A room's way out has its own mark already: 3 of about 470 samples in 5-9's 13 rooms touched it, in passing. DIRECT-59's card over the door was a TABLE's card, cured
on its own branch (6d43ba5577). Pokey climbing into a card (5-7): it is off him in one or two samples (about 0.2 s), 13 of 388. NOT changed: it is the rule of every world.

**Tests.** w5Danger.test.ts, 7; red seen for each kind with its line taken out, and planted. 329 of 329 neighbours. tsc, generality, build, chunkcheck PASS. The wider run: 1,141 of
1,153; **the 12 red are red on J7 50bc1c35a without this too** (j7-red-tests.txt; w5Fair, w5Lips, w5Order, w5Play, w5QA5, w5QA6, w5SpiderView). NOT run: the whole suite,
drawcheck and clipcheck (nothing drawn changed), frame time.

Stills: pics-cards/. Also tonight: 5-6's table and limb (pics-56/), taken by the lead; DIRECT-56 has put them in, with green_A09_0 for green_A03_0 in the limb's leaves (artUse.test.ts).

## 12-23: "Touch the door!" only with the door in the picture (12:11 AM ET; code: 46afd845649ffb628e0e547d3e2456d1e452fefa, on df3418c8e)

safeLabelX slides a label back inside the screen, so with the door out of the picture its words stood at the edge alone. Now both places that draw them (sanctuaryDoor.ts, every world's
gate; w5Look.ts, World 5's shrine) ask halfOnScreen first: at least half of the painted door's area. Counted on the real page, words drawn or not, Pokey walked up to the exits of 5-6 and
9-2: upright they were up with 0 of the door in view, now first at 0.54 (none at 0.33); sideways as before. (1-2's exit drew no words in either build in this run: it shows nothing here.)
Test: labelSafe.test.ts, red with the door file as it was. lockall.ts, 3 layouts, both settings: 102 of 102 stages unchanged. generality, tsc PASS. Stills: pics-door/.

## 12-23: farSky.test.ts and floorsee (1:02 AM ET; code: b89e3d26019dcf6d8eb906ead72dc5fbf6613b41, on 46afd8456)

**farSky (4d9b7e054).** A far thing counts only where it STANDS on the far table, by the drawing's own list of its lengths (farTables, used by both). Planted: a gap with no table under it is
RED on every phone shape, and so is a level with no table at all; a gap with the table is clean, as before.

**floorsee on 4-9: 18 places (each setting, each shape) to 0.** Both causes proven:
- 17 pillars: a pillar and the ledge it carries have one top line. Only the pillar was taken away, the ledge still showed, "nothing changed". Now the floor on that LINE is taken away.
- Her ledge (x 35,570): painted from the tower's data (spire.herLedge), so taking away the platform left its picture. Now its data goes too.
Planted, still RED: no floor and a wall, at a pillar and at her ledge; no floor, a wall and mist on 5-2. 7 of 7.

**Why LOOK readings moved between runs: three causes seen, one guarded against.** (1) The game's clock stood wherever loading had left it, and what sways behind a floor goes by it (5-4: 0.55 or
0.56 here; the release's own 0.53 against 0.58 at x 14,945 I did not see again: likely this, not proven).
(2) Polite chairs bob on the stage's time (5-2 Normal: one chair back read 0.00 in one run, 1.00 in others). (3) The camera kept showing a landing from the last place: he was judged at
the screen's EDGE for 5-2's first 3,400 px or so, and wherever looked at alone (1.00 alone, 0.57 whole). (4) It did not wait for the place's pictures: it does now, but
no reading was seen to move by that. So the old "0 red" on 5-1 to 5-4 was partly
read from the wrong view. Now: two whole runs of 5-2 sideways, both settings, 418 rows, the same in every field; alone and whole the same.

**Read again with the cured tool** (floorsee-1223.txt), 4-9 and 5-1 to 5-4, both settings, both shapes: 0 RED, 6 LOOK (0.47 to 0.58). The lowest, 5-4 upright x 6,777, opened: a drawn bough,
green on dim flowers; it could stand off better. NOT judged by it: 43 of 5-4's stretches are shut at the start (singing leaves). NOT run: other stages.

## 12-23, the day: what shipped to the joiner, and three checks (9:45 AM ET)

| what | code | proof |
|---|---|---|
| "Touch the door!" only on the door's own floor (30 px) | dc61d885f52ddf85a52be85f733d5891cf1b4114 | 324 tests, 4 red known before it; lock, 2 layouts, 102 of 102 the same |
| A limb floor drawn with no backdrop behind it, in its place's light | 509c91e865ae6751cc8b5f902104e8e65a82332e | 20 of 20; red on the old code |
| World 5: a flick beside a narrow top lands on it | 33b6c0d81b59fdd70c9d233485aa54cdf8b726cf | 4 of 4, 32 flicks on both settings; lock 102 of 102. NOT run: the whole suite, a bot's play of 5-2 |
| waysee: can he see where he goes next | f98ac186a965548b822246d6d6d9db124aa1b3ca | 5-5 to 5-9: 0 RED; 4-9: 2 blind glides (x 27,908 and 29,629), given to DIRECT-58 |
| floorsee --false: a bank painted behind that reads as ground | 210a6c41409a32106d2f51a292bf0a7457ea4293 | red at every place the lead or a stranger named (x 8,918 only by the gap beside it), false-1223/list.txt; none on 5-8's night mist |

**floorsee did not look where play looks: four causes, all in my tool, all cured in a5c8d4d2.** Every "0 RED" from it before that commit is unproven, on every level.
1. The place's light follows him as he walks; set down there, he was judged in the level's START light.
2. What the view is asked to hold is asked in the stage's own step, which stands still here: the first card's zoom stuck, and upright the view never opened to the landing across.
   Against play itself (12 floors each of 5-4 and 5-5 upright, 5-6 sideways): 5-6 the same; upright 22 of 24 the same, the other two a floor that crumbles and a landing that moves.
3. He was lifted 4,000 px out of the picture; the drop's mist lies by where he stands. Now he is hidden and left standing.
4. The mist eases by the game's clock, which stood still. Now it has settled before the picture.
A piece's own frame is still not asked for (it would mean stepping the piece): a spot where a piece moves the view can still read otherwise.

**5-4's bough at x 6,777: not changed.** Its 0.47 came from cause 2. In play's own view it stands clear of its flowers, facing either way.

**--false, as it stands (210a6c41409a32106d2f51a292bf0a7457ea4293), and its limits.** Each crossing that kills is seen from both ends, twice from the air, from its vine, and gliding on past a narrow
foothold: in the air the view keeps the height of the floor he left, on a vine it rises to his hands, and a far meadow comes up level with the boughs (the lead's play; nothing seen from either end showed it).
RED: an edge on 0.45 of the crossing with 115 px of it truly there, moss, earth or wood under it, from 75 px over his feet to 90 under. Higher, as far as a leap, it is LOOK at most (5-1's treetops score like
a ledge). A lone short hop is not counted. Known false alarm: 5-5 upright x 7,930, the foot of the far trees. Not looked for: a block of mist with an upright side (5-5 x 5,988). Its bars were set on
5-5, 5-6, 5-8 and 5-9: a new light or a new backdrop wants an eye on its stills first.

**Learned.** A tool that makes a picture is checked against the game first, spot by spot, before anything it says is passed on. Three times today a stranger's or the lead's eye found what it had passed. And a hero who stands still is only half the game: look from the air as well.

## 12-23, the afternoon: J9 read, what the tools learned, World 6 begun (3:34 PM ET)

| what | code | proof |
|---|---|---|
| floorsee --false: an even, light sheet; from the air, a vine, past a foothold; looking down from every floor | bb3c76e8ac5b6006813adb41574146a55904acb5 | J9 852382d716, 5-6 and 5-7: 0 RED; 5-5, 5-6, 5-8, 5-9 on the join 1a956c44b: 0 RED, eight places on 5-5 looked at by the lead |
| heldcheck: what holds this up? | 45767051cda83762dd5d2b1d97469300454db159, claw roots grown out of a stilt 92a041223452fd2680fab8bd5bc1e70dd5767b8b | 7 of 7; 5-5 to 5-9 on b3ffceed29: 0 RED; 6-1 at 637b4acd95: PASS |
| floorsee, the floors | 6d3cfb621ef129642ce25504250321598121b4aa | below |

Floors, both shapes, both settings: 5-6 and 5-7 on J9 852382d716: 0 RED (floorsee-1223/J9-5-6.txt, J9-5-7.txt). 5-5, 5-8 and 5-9 on J9 too, with the finished tool: 0 RED (J9-5-5-5-8-5-9.txt; 2 shut a run on 5-8, 3 or 5 on 5-9).
6-1 at 637b4acd95 and 6-4 at 2175e76143: 0 RED, 0 LOOK. Shut floors that never opened are not judged: 24 or 25 a run on 5-6, 1 on 5-7, 1 on 6-4.

**Five faults, all in my tool, each found by looking at a still or at a run that said nothing:**
1. Walking to a shut floor he picked up a find; its card paused the stage and the tool waited 50 minutes without a word. The card is put away; a clock that stands still is now FAILED.
2. The great tree and its limbs come as one stamped picture since REL-51: a limb read as its trunk, 3 false RED on 5-7. Asked of the drawing the squares are made by. Stamped against live, ten places: at most 41 of 352,000 px differ by more than 8 of 765.
3. World 6: a plank bridge, a water's sand, deep water's bottom and a trunk's end read RED, 163 on 6-1. The first two are asked whose drawing begins there; the last two are counted and not asked.
4. **A false pass:** a far painting whose edge lay just over his feet counted as a floor (6-1's bridge taken out of the picture still read ok). A far painting is never a floor now. The rows already read were searched for it: only 5-8 Easy's petal at x 12,634 turned RED.
5. That petal was caught folding, at the one moment every floor is judged at. A floor that opens and folds by itself is judged once it is open (J9-5-8-easy-petal-12634-one-breath.jpg).

A limb and a plank bridge left unpainted are now RED when planted (--plant <x>,none), a wall before them too.

**Learned.** Plant the fault on every NEW kind of floor before believing a pass on it: the plant found number 4, no level did. And a long run says how far it has come, or it is not known to be running.

### 5:31 PM ET: a sixth fault, and everything read again
6. The tool copied each picture with a rougher smoothing than the game's; at a wide view it did not know its own copy, and a plain raft on 6-5 was RED. It could as well have hidden a thing lying over a floor. Cured in 73cb4caed620a09714df3f513361507cc6aaccff.

Read with it, both shapes, both settings, all 0 RED: J9 852382d716, all five levels (J9-all-five-second.txt); 6-1 at 63ba8f8233, 6-5 at 94b24b6a4e, 6-6 at e7cfd4dcd2. 6-3 at 7e077f4e94 and 6-4 were read before it; their second reading runs as this is written.
heldcheck found one real fault: a forgotten plank in the air on 6-6 (x 3,160), now a hump of ground. The herons of 6-3 carry him about 10 px over the beak (6-3-heron-in-play.jpg): with DIRECT-63.
6-6 wants one more reading when ENG-LIGHT's glow is in it; 6-4 when its last hash comes.

After that: 6-3 at 44c9668503 (the heron's floor follows her painted head: seen in play, 6-3-heron-cured.jpg) and 6-4 at 16f63f1636, whole levels, both shapes, both settings: 0 RED, heldcheck PASS.

### 6:53 PM ET: stopped for the release; what is measured and what is open
**Measured, 0 RED on the hashes named in floorsee-1223/:** World 5's 5-5 to 5-9 on J9 (twice); World 6's 6-1 to 6-6, 6-8, 6-9; World 7's toys 7-92 (7-2's third), 7-60 (halls, standing, and six of its seven halls riding), 7-81 to 7-84 (dug earth, two halls after they fell), 7-70, 7-71 (rolling stones, Normal).
**Open:** 7-2 whole (7-52 at 40015b2d84, stopped part way; DIRECT-52's branch has moved on); 7-72's two RED (hollows, x 2,160 and 4,160), not looked at yet; the ceilings toy; 7-81 to 7-84 on Easy; 6-7; 6-6 with the glow; --false on World 6, whose tool must first learn a water's own top (6-1-false-trial.txt; x 2,220, 2,560 and 5,350 sideways want an eye).

## 12-23, the evening: Matt's slide as one row of a laid level (7-4; 7:31 PM ET)
Code: ed5e7d5b7595891a3d62c8b0225e4dcdd998bf65, one commit on World 7's base fa69c7ebd6b185ace4f37e10b05a85b6a5e6e0cd. Take that, not this branch's head (a merge with World 5's release). User: DIRECT-58.
`slide: { breaks: { x0, x1, y }, out: { x, y }, flag: { x, floor } }` on the hall's beat (direct/lay.ts Beat.slide, w7Slide.ts SlideRow). The piece of floor that breaks and the flag are the row's own. Toy: 7-57, `?fixture=slide`.

- **The slide is the same to the frame.** Every step taken down on the base before a line was touched, both settings, three players (all right, nothing, only steers), 3,285 to 3,364 frames each; w7SlideRow.test.ts holds its own stage, the toy and a level 5,300 deep to it. On the page, sideways Normal and upright Easy, two places in the slide: 0 px differ (slide-1223/).
- **One more flag, at 80.8 s**, not 82: the climax's first thing stands at 82.0 itself. No dice are spent on it; 40 rolls of each setting are otherwise the course they were.
- **Lock:** 101 of 102 stages unchanged on 2 layouts; 7-4 alone moved: its slide record (flag, where it breaks), and its platforms' fields in another order, the same value for value.
- **Tests:** 7 of 7 new. The whole suite was stopped for the machine after about 2,746 tests, not finished: 9 red lines, every one red on the untouched base in the same trimmed checkout.
- **Not done:** a player's own thumb through DIRECT-58's level; the Android app's return to a flag after a phone call (engine.ts leaves out every stage with a slide: he would begin at the hall again).
- buildSlideStage (today's 7-4) stays till DIRECT-58's level takes its place; then it goes, with its hall and chamber.

**First thing next time (REPORTED by DIRECT-58, not checked by me yet):** w7SlideArt.ts:376, `P(v, X, CAVE_ROOF, farZ)![0]` throws in the slide's last frames: the far point is at most 4 m past the end, he runs on to 12.2 m past it, so from about 7.9 m on it lies behind the camera, P gives null, and the rest of that frame is not drawn (plain dark). Likely in today's 7-4 too: play that first, then skip the rock where there is none left, and hold the frames before it to the pixel.

**The slide's price (REPORTED by ENG-LIGHT, 12-23, 10:36 PM ET; not checked by me; no change before the lead's word):** in the new 7-4 (73d19fe7e, walked beside 4-3, bar 1.2) the slide is the level's dearest stretch, up to 2.2 upright and 2.4 sideways over 2 s; the whole level 1.36 and 1.00. drawSlide's own drawImage calls, 794 to 846 a frame upright and 735 sideways, are 22 of about 36 ms upright and 31 of 47 sideways; its two full-screen fills 2.7 to 2.9; walls and props 4 to 9. Places: steps 1,750, 1,930, 2,050. Stills: 3b6b4582ff2f62e08ded821da76857d04980aa2a, reference/qa-reports/ENG-LIGHT/w7/. Today's 7-4 draws the same slide and has not been walked. Any cure is held to the pixel, like the dark frames above.

## 12-25: 9-8, Pell's Thread, in gray (written 3:42 PM ET)
Code: d08f332f3f0e8be9751452a9fc21a3d02f24e429 (three commits on main f4ea3b3b5d). Take that, not this branch's head. Page: `python3 tools/testlink/build.py --toy w98`; the switch starts at any of its five parts.
A tower that folds upward. The thread lies where he went; the spark burns along it 1.5 s later, hop for hop. A lantern on his way; one behind him; one at a dead end, so he meets the spark and hops it; two for one gate; the last knot, held.

- **Played (CHECKED), one finger on the built page, both ways up:** plays.txt in w98-1225/. Headless: three hands, both settings, eight seeds each, all to the end (behindHimPlay.test.ts).
- **Found by the last finger play:** a slow child at the FIRST gate had 0.9 s to go through and was caught ten times running. The lantern hangs earlier on his way now. 60 slow children headless on Normal: median 35 s, worst 59 s (was 86), at most 4 catches in a row, in the two-lantern room. The four stills are from the build before this; only the first lantern moved.
- **Every hand knows the way.** None of them shows that a child FINDS the turn.
- **Tests:** 27 of 27 (behindHim, behindHimPlay, pieceSounds, copyHand) on the last commit; the two World 5 chair tests on the first; tsc 0; generality PASS. The full suite was not run.
- **The breath is the level's measure.** At 2 s on Easy he met the spark in the shaft and no hand got by. Easy has the same 1.5 s, a longer flame and a smaller body for the spark to touch.
- **Found on the way:** three tests (copyHand, w5ChairsHard, w5ChairsReal) compared a heart count the engine does not have, so "no heart lost" proved nothing. They read his real hearts now, and are green.
- **Learned:** where he meets what follows him is half a breath of way back from a dead end. Lay open floor there, never a shaft or an edge.

### 9-8 again, with the lead's five rulings (written 4:20 PM ET)
Code: db9412de89a5917267eef7f44c558eb8bd9bd849 (four commits on main f4ea3b3b5d). It takes the place of d08f332f3f.
1. **Glint:** the first time he stands near a cold lantern, a bright bit runs along the cord to its gate, 0.8 s, once.
2. **Rest:** he stands on any knot, an old one too, and the spark waits where it is. When he goes, it is a breath behind him again, no more.
3. **Kind knot:** after three catches from the two-lantern knot the spark comes at half pace, once, and the lanterns burn twice as long. The dead end below it has the same (my addition).
4. **Sideways:** the view is closer, 430 tall and not 540, so the tower fills 54 in 100. The price: the spark is out of the picture 13.6% of the time and not 5.9% (measured on the page). Upright: never. A tower wider only sideways would need two layouts, and he may turn the phone in mid-level.
5. **The hop for nothing:** one high lantern over bare floor, then two; then one in a dead end, where he lands as the spark takes off and runs out under it.

- **Finger plays (CHECKED, w98-1225/plays.txt):** a hand that knows the way needs 59 s; the child's hands 58 to 72 s; all to the end, both ways up. The six plays below the first two are from one build earlier; since then only the glint's moment moved and a camera wish that gained nothing went.
- **60 slow children headless a setting:** see the lines here.
  - normal lost 0 secs median 58 worst 72 zings median 0 worst 4 by knot {"knot0":5,"knot6":28,"knot5":2,"knot1":5,"knot2":4,"knot4":2} most in a row {"knot0":2,"knot6":3,"knot5":1,"knot1":1,"knot2":2,"knot4":1}
  - easy lost 0 secs median 57 worst 75 zings median 0 worst 4 by knot {"knot5":2,"knot6":26,"knot1":4,"knot2":7,"knot0":3,"knot3":1} most in a row {"knot5":1,"knot6":3,"knot1":1,"knot2":1,"knot0":2,"knot3":1}
- **Tests:** 32 of 32 (behindHim, behindHimPlay, pieceSounds, copyHand); tsc 0; generality PASS. Not the full suite.
- **Learned:** the spark goes only where he was, so it can never light what he cannot touch himself. What proves he understood is a hop with no other reason.

## 12-25: 9-9's base, a thing in each hand, in gray (written 4:32 PM ET)
Code: 5502d380597ac1ce09b62d29a310ee6ad5838406 (six commits on main f4ea3b3b5d, 9-8 among them). Page: `python3 tools/testlink/build.py --toy w99`. Finger player: `node tools/testlink/w9play.mjs w99 <out>`.
He takes up what he walks over, one in each hand. A tap puts down the last he took; at a shape it fits, it goes in; at a filled shape, with a hand free, it comes out. Both full at a vine: the older one falls down the shaft and he follows. What is lost down the crack lies where it lay at first. A door stands open while its shapes are filled.

- **Played (CHECKED):** ten finger plays on the built page, four hands, both ways up, all out in 24 to 40 s (w99-1225/plays.txt).
- **Nobody is locked out:** a test walks every state the two rooms can come to and finds a way to the end from each; 60 random players of 40 s never put a thing in a wall, or a key behind the door it opens.
- **Three faults of my own, found by playing and cured:** a thing flew through a shut door (his key lay behind its lock); at the vine's foot he dropped what he had just taken, for ever; the view opened so wide that he was tiny.
- **Tests:** 42 of 42 (the two toys, pieceSounds, copyHand); tsc 0; generality PASS. Not the full suite.
- **Not in it:** things as tools, the knock at a door, a last thing that wants empty hands, any sound I have listened to.

**9-8, the lead's question (4:38 PM ET): is the spark ever out of the picture as it lights something?** Measured on the built page (w9play.mjs, f9692621a8ac91b6ef1146b94c9c5d7820245e68): no, by three hands, both ways up; the lantern is in the picture each time as well. A picture planted 170 px smaller at top and foot is told.

### 9-8 after SCOUT-W7's cold read, the lead's eight points (written 5:12 PM ET)
Code: c1c166e9a8af7c985ab5597cc7e24ce43ffae86c. It takes the place of db9412de89. ENG-W9HEAT's heat and 9-9's tools are under it; 9-8 uses neither.
1. **A ring on the gate of the two-lamp floor.** He pushes at the shut gate, as everybody does, and has it in both paws: the spark goes at 0.4 of its pace, small, and what burns burns slower with it. He lets go, it runs.
2. **The end.** He holds the last ring; it comes slowly, does his last hop, stands beside him and breathes as he does. He turns and looks at it, about two seconds. The gate opens, and it goes out with him. No word there.
3. The one line goes after 4 s; sideways it hangs at the top.
4. The first lamp stays lit once it has burned.
5. Stone hangs down between the two lamps: tested from every 10 px, both ways, one hop or two.
6. No hoops: a lamp that hangs high is simply a bigger one.
7. The view opens to hold lamp and gate. Measured on the page: they are in the picture at every shut gate, but for the half second in which the view opens (16 of 105 steps, once, sideways at the dead end's gate).
8. The long way round is out. Seven floors with a question, and the plain way in.

- **Finger plays (CHECKED, w98-1225/plays.txt):** eight, both ways up, all out in 51 to 71 s. 120 slow children headless: none lost, worst 64 s.
- **Tests:** 66 of 66 (behindHim, behindHimPlay, pieceSounds, copyHand, heatGround, twoHands); tsc 0; generality PASS. Not the full suite.
- **Rough, and known:** as he holds, two code-drawn arms are laid over his picture, so he has four. That wants a painted pose.

### 9-9 again: WHICH TWO? The things are tools (written 5:17 PM ET)
Code: 8565642f024f30ef8ce14d2ae5235432a77c9a79, on ENG-W9HEAT's bcbdfd7f8e. It takes the place of the two rooms of 5502d38059.
The loft (sock, stick, lid; two in his hands at the vine, and the older goes down before him); the hot floor and a door that wants the sock, so he lacks it on the way home for what he left; the high ledge; the low passage with the coal.
- **The sock:** on hot ground he is in it by himself, hops along, nothing warms him, his jump is low. On cool ground he has it in his hand again.
- **The stick:** he flicks up, leaves his thumb there, and bounces, higher each time: over a ledge of 230 px that two hops do not reach. No leaf opens meanwhile. A STAND-IN for 9-1's own.
- **The lid:** a coal bounces off it. Without it the coal takes him back out of the passage, never a heart. The lid on its hole ends the coals and opens the way out.
- **A filled shape's thing stirs** as he stands there with a hand free; just filled, it holds for 0.9 s, so a tap too many does not undo it.
- **Any layout is checked before a thumb plays it** (hoardWays.ts, hoardFaults): a level lays its rooms as places and ways; laid so that there is no way to the end, it is refused.
- **Nobody is locked out.** Of the 438 states these rooms can come to on paper, 171 have no way to the end. In play what he lacks comes home after 1.2 s. In 24 random plays of a minute each it was never needed, and from wherever they stood a hand got out; that it works is tested on the rule alone.
- **Finger plays (CHECKED, w99-1225/plays.txt):** eight, both ways up, all out in 31 to 42 s, by hands that ask the rule for the shortest way.
- **Found by playing:** he slipped through the door as it shut, with its key in his hand; at the vine's foot, his thumb still down, he dropped what he had just picked up. Both cured and tested.
- **Tests:** 71 of 71 (9-9, 9-8, heatGround, pieceSounds, copyHand); tsc 0; generality PASS. Not the full suite.

### 9-8, what was left before Matt (written 5:34 PM ET)
Code: 57346b855418506f77b22080851bb35bf0e9a3fc. It takes the place of cacd62937f and c1c166e9a8 (9-9's tools, 8565642f02, are under it).
1. **Two arms.** While he holds a ring he is climb_6 of his own sheet: a foot braced on the gate, one paw closed over the top of the ring, one round its foot. The ring hangs at that height and is that big. The drawn arms are deleted. ART-W6 has nothing to carve.
2. **The way out.** Past the last gate the tower ends and he walks over open ground to the door. A test holds it: from the open gate to the door 1.3 to 2 s with the thumb down, the spark never 60 px from him.
3. **Through the door** (SCOUT-W7's wish): he goes into its light, the spark stands there a moment, and does his hop in after him. 1.35 s; a tap ends it; the end card waits.
- New in the engine: a stage that is one room may have a way out at its right; past it, on that floor, the view goes on with him (cameraFollow.ts RoomOut).
- **Finger plays (CHECKED, w98-1225/plays.txt):** 8, both ways up, all out in 51 to 66 s.
- One earlier play took 92 s with six catches at the dead end, while my test suite loaded the machine; the same hand alone on the machine 52 s and none.
- **Tests:** 88 of 88 (cameraFollow, behindHim, behindHimPlay, copyHand, twoHands, twoHandsPlay, heatGround, pieceSounds); tsc 0; generality PASS. Not the full suite.

## 12-26: 9-8 as the full level, in ART-W6's paint (written 3:04 PM ET)
Code: 21555be6f9f5df78d746825f2c3d9779e0f851e3, on main b1670be5f; ART-W6's paint up to bcf92a10e is in it. Toys: w98p (paint), w98 (gray). Pictures and plays: w98-1226/.
**The lead's rulings:** the floor counts the moment he stands on it, and what follows him waits till he has come by the knot (if he does not find it, a small light goes from him to it); on the three vines a thumb held to one side carries him over all three; Round and round shows the round once with a light after the second catch; the tenth floor is only climbed, with a window and the whole cloth far off in it; last of all the needle sews a small sloth beside the bird. No word but the one line. Petals and flags are in.
**Found on the page today, and cured:**
- **One gate kept a slow child for good.** "It rides away", Easy, sideways: 44 catches in a row. The gate opened about a second before what follows him was there. Headless, a hand half a second behind was lost there in 9 of 12. Now, once it has had him on a floor, it stays by the lamp that opens his gate, 0.8 s, then 1.6 s; the first try is as it was. And a lamp that rode away from him three times rides home and stays. The same hand now: 0 of 48 lost. A test holds it, red without the rule.
- **The bird was a tangle** once a whole real way was sewn in. Her beak, feathers and feet stay themselves now; his wiggles are down her front, back and wing. A test holds it, red with the old picture.
- The small sloth in green thread was a snowman: he is brown now, with fur, a light face and his eye patch.
**Times, from the first step to the end card, by hands I wrote:**

| Hand | Headless | On the page, paint |
|---|---|---|
| sure | 2:02 to 2:07, no catch | 2:20 both ways up, no catch |
| child | middle 2:08 to 2:13, slowest 2:31 | 2:27 (Easy, upright, before the cure) |
| small, half a second behind | middle 2:18 to 2:20, slowest 2:36 | 2:45 sideways, 2:56 upright, 4 and 5 catches |
| never stops | 1:54 to 1:56 | 2:26 upright, 2:33 sideways, 2 catches each |

**Where catches fall** (24 small hands, Normal): the first turn 22, "It rides away" 22, the first floor 6, "Under it" 4, all others 1 or none. Middle 2 for a whole level, most 5 (Easy 7).
**Checks:** 56 of 56 (behindHim, behindHimPlay, threadPicture, vineField, setDowns, pieceSounds); tsc 0; generality PASS. Drawing: at most 337 pictures and 3.3 screens a frame, far inside the limits. The whole suite: its first third green at c592294aa; the rest runs now on 21555be6f.
**Not trusted:** no child has played it; sideways it is out of the picture 6 to 8% of the time (it lights nothing there); nobody has listened to it. It is a toy still: LEVEL_98 in world9.ts and taking out Dot's "way.9-8" are to do.

## 12-26: the thin floor over a wall, an engine fault (written 3:04 PM ET)
ee3d7f4b8e1f9348a2354382905bcf48aa80658e, one commit on main, given to ENG-W6MUD for 0.10.28. He came down on a thin floor with a wall close under it and sank up to 24 px into it for one frame. Red with the old call. Levels with such a floor: 3-4, 5-1 to 5-9, 6-7, 7-1, 7-2, 7-4 to 7-7, 7-10.

## 12-26: 9-9's two cures (written 3:04 PM ET)
Code: 2ab6cafc56fc17bbfa4b1c2cc9649ac5a9d1444e, in 9-8's hash above.
- **Always a way, on paper:** 804 states, none without a way to the end (12-25: 171 of 438). What shuts behind him lets a rope down that brings the thing back. The shortest way: 19 moves, the hot floor crossed three times.
- **The hot floor really needs the sock:** without it he sits down, hops up and trots back, no heart. No leaf, hop or bounce of the stick gets him over.
- A shape takes its thing from 60 px. The sock in the wall looks at him.
- Hands: 31, 35 and 42 to 51 s; on the page 39 s both ways up. 42 of 42 tests, tsc 0. The table for two and the empty hands that knock are to do.

## 12-26, afternoon: 9-8's petals, its place in the game, 9-9 whole in gray (written 3:59 PM ET; paused by the lead)
- **Petals:** in paint the tower was drawn over them, and a toy page left their picture out. Both cured in 2ee3051ab; the flags are the knots and were always seen. Tested.
- **9-8 in its place:** e8bf7b904. Played whole in the real game by the sure hand, both ways up: 2:12, no bump.
- **9-9 whole in gray:** b8e19ca86, work in progress. Pictures and plays: w99-1226/. What is open and what was not checked: TURNOVER.md.

## 12-27: 9-8 after READ-1's cold read (written 5:30 PM ET)
Main at e99c7d561 (World 8) is merged in. Pictures and plays: w98-1227/.

**The eight:**
1. **The shaft's last gate** holds. The step stood too close under the floor's end, so a jump took him through. 0 of 2,860 jumps from that step pass it now. Tested.
2. **Turning back is taught** where he first turns back, in room two, and once more in room three. What comes out of those two knots sits down on the floor before him and waits till he has hopped over it. It never comes out in his face, and it does not sit if he is past it already, so a quick player loses no time.
3. **A lantern touched too early** clinks dully with a wisp, and a small light goes back to the knot at once.
4. **The three wicks: bounces on the spot still do not count.** If they did, he could solve the room standing still, and it is the level's best room. But now each pass of his that counts winds a loop of thread on a wick at once, and one too soon clinks. So he sees what counted.
5. **The third gate** stands open 2.2 to 2.4 s before the one behind him is there (it was about 1 s).
6. **Sideways** he sees two floors now, and no lantern lights outside the picture (measured on the page in every play).
7. **Green stitches** are on the cloth in the window, and there is a second window further up with more of the bird sewn.
8. **Room three** is no longer room two mirrored: its lantern hangs high, he has walked past it, and he goes back and hops for nothing he can see yet.

**Small ones:** the burnt cord leaves no crumb in the air. At the end, upright, the ground stands low and the mountain has the picture (it was half rock). The flat gray drawing under the paint is gone.

**On the built painted page, by one finger, both ways up:**
| hand | upright | sideways | catches |
|---|---|---|---|
| late, normal | 2:25 | 2:21 | 0, 0 |
| child, normal | 2:31 | 2:44 | 0, 2 |
| small, normal | 2:44 | 2:35 | 1, 1 |
| child, easy | 2:34 | 2:28 | 0, 0 |
| small, easy | 2:41 | 2:31 | 1, 0 |

The five catches: two in the dead end under the hop (small), two at the end of the four floors (a child, a small one), one on the first floors (a child, 8.6 s in). None in room two or three. A catch costs the way back from the last knot, never a heart.

**Headless, 10 seeds each:** nobody is lost. Late 126 s, child 134 to 135 s, small 135 to 138 s in the middle; the one that never stops 118 s. Catches: none in the middle, three at worst (small, normal).

**Is everything seen?** thingsee on the real page, both ways up, both settings: 35 petals and Meeca's album seen, 0 hidden. It is RED on one thing, the way out: the cloth hangs before it on purpose till it is sewn. The three flags are knots its own piece draws; the tool does not judge those, I saw them. The lead's rule (nothing opaque painted over a petal, flag or find, for every level that paints its own wall) is src/game/seenOrder.test.ts.

**In the real game** (vite's own page, not the toy): played to the cloth by the late hand, both ways up, no catch, on this code.

**Not done:** no real thumb on a real phone; the sounds were not listened to; the whole test list is running and is reported after.


## 12-27, evening: 9-8 after READ-2 and the lead's play (written 7:51 PM ET)
Pictures and plays: w98-1227b/.

**The last room** (READ-2 was caught nine times there and never found that he must hold on):
- What follows him wants to come to him there, from the first moment: small and soft, slower the nearer it is, and it can do him nothing. If he does not hold, it sits down before him and waits. Quiet sound.
- He holds, and at once something grows: the thread between them fills with gold from him to it, and the ring sinks. He lets go, and it goes back.
- After the second letting go a small light flies to the ring and stays there, and one line is said: "Hold on. Let it come." Again after 20 s.
- **Pokey says it, not Dot.** Dot is away for all of 9-8 and the engine lets no line of hers through there; the level's only other line ("It does what I did.") is his own thought too.
- Tested on both settings: who flees twice is told once, and is through within 15 s. On the page 3.7 s after the line.

**The root, the first ring:** the moment he takes hold, the spark shrinks to half, goes dim, throws off its sparks and drags, and the thread glows; he lets go, and it flares up and runs. After two catches the small light shows him that ring too.

**The three wicks upright, late hand, seed 7:** played again on this code: 2:16 upright, 2:16 sideways, no catch.
- Most of the lead's five catches were, I believe, my tool (not measured on that code again). A play drawn twice as sharp paints so long upright on these machines that the finger is felt 0.1 to 0.25 s late, as on no phone. A play without pictures is now drawn once as sharp, and both ways up are the same.
- But looking for it I found real tight spots, and cured them in the level: the step to the dead end, its lantern and its seesaw left a late thumb a few px; in the flower room he came down with the spark 0.16 s behind him (READ-2's five catches there). One hop now wakes the second flower. The light he has just lit does nothing to him while the spark stands in it.
- Without a picture, ten seeds each of late, child and small, both settings, with 0 to 0.13 s of lag on top of the hand's own: every one gets to the door.

**The climb is felt** (threadClimb.ts; no new picture, all from the sheets that are there): low down the mountain's fire behind the stone, in cracks and holes; the middle quiet, with its windows; at the top the holes show the night, moonlight falls in, and a wind moves loose threads and the vines. Sideways on the right the wall's blocks reach raggedly into the rock, and the rock has the same three hours. Every lantern he has lit burns on below him. Not so: the flowers, for an open one is a step, and it is shut; and the gates below stay shut. The search fern does not move in the wind.

**Found by the whole list and cured:** two petals lay inside the stone steps of the run (moved); the level check knew nothing of gates that open, seesaws and flowers, so it saw no way up (behindView.ts, tested); a font on 9-9's sign.

**On the built painted page, by one finger, both ways up at once:**
| hand | upright | sideways | catches |
|---|---|---|---|
| late 7, normal | 2:16 | 2:16 | 0, 0 |
| late 3, normal | 2:16 | 2:16 | 0, 0 |
| child 3, normal | 2:27 | 2:25 | 0, 0 |
| small 2, normal | 3:04 | 3:00 | 4, 3 |
| child 2, easy | 2:22 | 2:26 | 0, 0 |
| small 5, easy | 2:43 | 2:46 | 2, 2 |
| flees 5, normal | 2:23 | 2:24 | 0, 0 |

After these plays only the hand was changed (it goes back for its thread), not the level.

**Draw check** 9-8: PASS both ways up. **thingsee:** 35 petals and the album seen, both ways up, both settings; RED only for the way out, which the cloth hides on purpose.

**Not done:** no real thumb, no real phone, the sounds not listened to; the whole list runs now.


## 12-27, night: the whole test list, and the draw check of 9-8 (written 11:46 PM ET)
**The whole list ran through:** 1,367 files in 23 parts, on 3d10761480583be454778160d6d06f524fdb3e4b, finished 11:45 PM. **8 reds, all 9-8's, all mine.** (One more "not ok", R-165.312, the flag placer, is marked as a known to-do and does not count.) None is cured yet. Not found by it: anything wrong in another level, or from the vine change.
It was cut off once, at 9:59 PM, by the two-hour limit on a command here; part 10 was begun again from its start, the rest went on. After that commit only 9-8's painting (threadClimb.ts, threadPaint.ts) and the play tool changed; the 73 tests in the files that touch 9-8, and those of seen order and fonts, are green on 349bf723c90c10de9f1987433f47fc94fb769009. The whole list was not run on that one.

| # | test | what it says of 9-8 | root |
|---|---|---|---|
| 1 | handMade.test.ts:86 | 11 of its 13 climbing vines top out in a bough, on both settings | A real fault of the level: the vines at the left and right wall (34, 38, 462, 466) and the one at 250 end inside the width of the ledge they lead to. The rule is 26 px beside its end. Vines or ledges must move, and then the level is played again. |
| 2, 3 | handMadePace.test.ts:27, normal and easy | the quick player is lifted on 17 to 21 times, "nothing can be read" | The bot does not know what follows him. 9-8 has no hand of its own in tools/inspect/wayHands.ts, as 8-1 to 8-8 have. Mine is written, but only lives in my own tests and the page tool. |
| 4 | stageQuality.test.ts:125 | typical and quick: no time | The same missing hand. |
| 5 | stageQuality.test.ts:211 | a stage that cannot be timed | The same missing hand. |
| 6 | helpVoice.test.ts:30 | 9-8 has goal words of its own | "follow the thread up" is new and right; the test's list of such levels ends at 8-8. 9-8 is to be added, with its card's words asked for as the others' are. |
| 7 | wayside.test.ts:119 | 9-8 has no wayside line | I took the line out on 12-26, for nobody speaks in 9-8. But it was the plant "a thread dropped where he will find it". **The lead's to decide:** does the level itself now carry it (the thread is the whole way), or does another level say the line? |
| 8 | zones.test.ts:200 | lays nothing of World 9's kind (geyser) | The test has no ruling yet for World 9 by hand; it still asks for the old generator's geyser. **The lead's to rule:** what follows him as a kind of World 9, as was done for Worlds 6, 7 and 8. The test then has to see it built and reachable. |

With the hand put in (2 to 5) the times are asked for the first time by these tests; I expect them to pass from my own plays (late 2:16), but the quick one is NOT measured against the 120 s.

**Draw check** of 9-8 on 349bf723c90c10de9f1987433f47fc94fb769009, with the new painting: PASS both ways up. Screens painted a frame 4.70 upright, 3.43 sideways (limit 7.5); pictures drawn 354 upright, 259 sideways (limit 400: upright is the nearest to its limit).

**The engine's vine change** (3d10761480: between two vines the nearer one; within about 24 px of alike, the one he pushes to or faces; it was whichever was laid first) is NOT yet played in 1-4, 1-10, 3-7 and 10-2.


## 12-28: 9-8, the list's reds cured, and it is longer (written 1:45 PM ET)
Level d94d12a7be121016fcfc496f5604b18275d14023, main 0.10.29 in it. Pictures and plays: w98-1228/.

**The vines (red 1).** 11 of 13 came up through a thin lid over the opening. The lids are gone: each ledge begins 26 px beside its vine, and he is swung in onto it. The vines hang where they hung.
What that did, found by playing:
- In the dead end he hopped short of the shelf and fell a storey. There is a low step before the opening now, and the shelf hangs straight over it. (First it hung beside the vine: a flick up took hold of the vine instead.)
- A low step was 44 px high, and the engine takes only 48 and more for a wall: he walked into its stone, in the round room since the day it was laid. Both are 50 now.

**The two minutes (reds 2 to 5).** 9-8 has its hand in tools/inspect/wayHands.ts. Measured for the first time, the quick player needed **117 s**: too short by the rule of 120. So the level has more in it, nothing to wait for:
- the shaft has five lamps, not three;
- the run has six storeys, not four, in two runs of three with a gate and a knot between. Six in one go was tried first: one catch near the top cost a child all of it.
- Now: quick 124 s, typical 128 s (normal and easy; 125 asked of the typical one).

**The words (6, 7, 8).** The goal card is asked for by name. The dropped thread: the test sees that it lies on his way from the start to the first knot. World 9's own kind is "what follows him": it counts where he can come to a knot of it, and it does not count with no lamp to light, no knot, or out of his reach (tested, both settings).

**By touch on the built painted page, both ways up at once:**
| hand | upright | sideways | catches |
|---|---|---|---|
| late 7, normal | 2:26 | 2:26 | 0, 0 |
| child 3, normal | 2:33 | 2:38 | 0, 1 |
| child 2, easy | 2:36 | 2:35 | 0, 0 |
| small 2, normal | 2:56 | 2:57 | 2, 2 |
| small 5, easy | 2:46 | 2:38 | 1, 0 |

The six catches: three at the ring in the room with two lamps, two in the round room, one on the first floor.
A play with pictures looked at whole, both ways up: dust, flowers, thorns are there.

**Draw check** PASS both ways up: 4.87 and 3.47 screens a frame (limit 7.5), 360 and 275 pictures drawn (limit 400).

**Not done:** no real thumb on a real phone; the sounds not listened to; the whole list not run on this one.


## 12-28: the vine change in the four live levels, by touch (written 2:06 PM ET)
Before = c730e43e0400bff73a5c5ecae9d3c4092b49e033, now = d94d12a7be121016fcfc496f5604b18275d14023. He is stood between two vines and a real finger flicks up; facing left and right, upright and sideways; every step written down (vines-1228/plays.txt, 80 flicks: 40 before, 40 now).
| level | before | now |
|---|---|---|
| 1-4, x 448, facing left | the vine at 490, behind his back | the vine at 410, before him |
| 1-4, x 256, facing right | the vine at 214, behind his back | the vine at 294, before him |
| 1-4, facing the other way | the one he faces | the same |
| 1-10 | the vine at 780 | the same. The level's edge holds him at x 774, and the other one (720) is out of his reach from there |
| 3-7, x 506 and 536 | the vine at 500, after a small hop off the top of the one that ends there | the same vine, at once |
| 3-7, x 542 | the vine at 584, after such a hop | the same vine, at once when he faces it |
| 10-2, x 512 to 545 | the vine at 540, after such a hop | the same vine, at once at x 525 and 545 (at 525 when he faces it) |

So he takes another vine in one live level, 1-4, and there it is the one he faces. In its live stage there are 42 such pairs, all of vines 80 px apart, so the two played stand for all; and nowhere does he take one that is behind him and farther off.
My table of 12-27 was wrong for 1-10, 3-7 and 10-2: it read the stage as the generator lists it, and there he was at the top of a vine or could not stand.


## 12-28, afternoon: the lead's two finds in 9-8, and how fast he answers a thumb (written 3:38 PM ET)
**No way back up.** A storey became his as he stood on its floor, but what follows him sets out from its knot. Who fell before he had come by the knot was alone below: at the seesaw under the window and at the buds. Now the storey he falls to is his again, with its knot. Tested: below every knot, at every hole he can come to, both settings.
**The shaft, nine catches.** He lit all the lamps and then fell the whole way down: over the end of a side vine he was thrown off into the air, and out of the middle one he could land on the wrong side of the hole. Now a vine that ends in the air ends the climb (Vine.ends, an engine rule), the middle one swings him out to the right onto a step, and every vine ends 14 px under its ledge, so a flick for a hop never takes hold of it again.
**No more than about three at one place without help, at every knot:** from the third catch it comes later and half as fast, and what he has lit stays lit, till he ties the next knot. (It was five knots' only, and once.)
**With uneven lag** (0 to 0.2 s, and about every 5 s the page stands still for up to 0.45 s; w9play LAG=100 STALLS=5), late hand, seeds 5 to 8, both ways up: before these cures 3 of 8 at the door within 250 s; now 8 of 8, in 167 to 225 s, none caught in the shaft; at one knot three catches at most, but for one 4 and one 5. That was on b41ed6938947e0d4028537e6eff3551ba558a399; on 375473a036e2293431de88738f3eb975ca976677 the child 8 and the late 5: 192 to 214 s, three at most. Without lag late 7 and child 3: 2:25 and 2:32, no catch.
**The picture sideways** lost the light for 1.5 s where he stands at the last gate and it is still under him on the seesaw. The view holds both now: out of the picture 0.6% of the time (was 2.1%), 14 steps at most (was 44).

**How fast he answers** (built page, real touches, 20 strokes a row, uneven: length, slant, tremble, a moment's rest first; w98-1228b/thumb-times.txt, scripts-1228/react98.cjs.txt). One step is 33 ms.
| stroke | from the stroke's beginning till he moves, median | of that the game's own part, once the thumb has gone far enough | lost, upright and sideways |
|---|---|---|---|
| swipe, he runs, 0.12-0.2 s | 83, 116 ms | 16 ms | 0, 0 of 20 |
| slow swipe, he runs, 0.35-0.6 s | 216, 215 | 16 | 0, 0 |
| flick up, he jumps, 0.12-0.2 s | 114, 114 | 14 to 19 | 0, 0 |
| sloppy, up, he jumps, 0.12-0.35 s | 178, 155 | 46, 18 | 0, 0 |
| resting thumb pulls: he runs / he jumps | 17, 16 / 20, 34 | 16 / 20 | 0, 0 / 0, 0 |
| flick up, he takes the vine, 0.12-0.2 s | 86, 112 | 17 | **5, 4** |
| sloppy, he takes the vine | 150, 184 | 14, 34 | **5, 4** |
| slow swipe up, he takes the vine | 316, 316 | 67, 51 | **10, 8** |
| resting thumb pulls up, he takes the vine | 18, 21 | 15 | **5**, 0 |
| flick up and over, he lets go | 118, 153 | 50, 84 | **6, 5** |
| sloppy, he lets go | 280, 282 | 117 | **5, 3** |
| slow swipe up and over, he lets go | 383, 355 | 117 | 0, 0 |
| resting thumb pulls up and over, he lets go | 67, 69 | 45, 52 | **9, 11** |
| flick straight to the side on a vine | none | none | 20, 20: so by the rule, a sideways stroke never lets go |
| he runs, the second thumb flicks up, 0.12-0.35 s (12 strokes) | 129, 119 | 34, 19 | **9, 6** |
| he runs, the second thumb rests, then pulls up (12) | 51, 51 | 17 | 0, 0 |

What is lost, each traced step by step. All of it is in the shared controls, none of it is 9-8's own:
1. **A resting thumb pulled up and over does not let go of a vine**: the quick stroke is timed from when the finger came down, its rest counted in (touchGestures.ts vineFlickMs, 480 ms). The same hole as in 9-1. It should be timed from where the thumb last lay still.
2. **A flick beside a vine is a hop, not a grab**, when he stands 8 px or more to one side of it and the flick leans 20 degrees or more the other way (engine.ts aimedAway). Meant for a leap away from a tree; at 10 to 20 px he stands in front of the vine to any eye.
3. **A slow swipe up at a vine's foot does nothing** under about 0.25 px a ms: on the ground a slow rise is no jump, and nothing asks whether a vine is there.
4. **The second thumb's slow flick is no jump** under about 0.35 px a ms, where the first thumb's is one from 0.25.
Not measured: a real thumb on a real phone.
