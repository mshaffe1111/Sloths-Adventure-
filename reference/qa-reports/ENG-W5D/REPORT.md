# ENG-W5D: 5-3's pieces, the feast at bug size

**STATE:** all nine pieces and LET IT BREAK built, tested, pushed. **Final code head f4422f2f7c1930688c90ef975e82a4bf1584a600**; later commits hold only stills,
logs and this page. The touched test files are STILL RUNNING; every other bar line below is done.
**EXACT NEXT STEP:** wait for the touched run (422 files, list in `tools/team/touched.ts 8b4c8a2d0`, gen2 left out), then fill its two rows and the hours.

## For the level builder (read first): each piece, one row of data, its limits, what must never be set
All are rows on a `DirectLayout` beat (`w5Feast.ts` FeastBeat, laid by `layFeast`, checked by `feastFaults`: a bad row THROWS and says why).
Heights are the y of a top; `x` is a middle unless it says x0..x1. Never change a piece's numbers for one level. Nothing here costs a heart.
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
  settings, every cookie gone. Never over a pit.
- **LET IT BREAK** `cookieDrops: [{ x0: 1500, x1: 1720, y: 1000, cliff: 750, hint: '...', fly: '...' }]`: lays the cookie and the big jelly. x0 = the near
  ledge's end, x1 = the cliff's face (200 to 250 apart), `y` = ledge and cookie, `cliff` = the cliff's top, 232 to 266 over the ledge. You lay the ledge
  (160 long), the cliff (260 long, its face down past the jelly) and the floor 186 under the ledge. While the cookie is gone the jelly keeps
  heaving, so a child who missed walks off the ledge and is thrown over. `hint` is said after 8 s by it or 3 s stood still; `fly` as he sails over.
- **Beetle** `beetles: [{ x: 1500, floor: 776 }]` (`flip`): a hard shell 64 up, 92 px of it to stand on, breathing 3 px either way.
- **Sniff cake** `sniffs: [{ x: 600, floor: 800, take: 0 }]`: a hard cake 60 high. Walked into, he sniffs 0.97 s and is tugged 24 px back; hopped, nothing. A Jump
  ends it. At most 4 a level, 600 apart, hard floor and nothing else 110 px both sides. Its lines come by themselves: 1st Dot, 2nd Pokey, 3rd Dot.
- **Ribbon** `ribbons: [{ x: 2724, top: 800, bottom: 1240 }]`: a climb, up or down; a ledge ends within 40 px of it at `top`, a floor under its foot.
- **Icing** `icing: [{ pts: [{x,y}, ...] }]`: a slide, 4-7's rules (32 degrees at most, a floor meeting both ends; finish with a level stretch).
- **Far table** `farTable: [{ kind: 'teapot', x: 500, floor: 1000, h: 340 }]` (fork, spoon, teapot, cup, cakes): never a floor. Set `floor` at the LOWEST cloth in
  view: through a gap its foot shows in the air (seen in 5-69).
Lessons (jelly, cookie, shell) come by themselves as the first of each comes into view.

## The bar, all at f4422f2f7 (counts copied from logs/)
| bar line | result | log |
|---|---|---|
| toys 5-65..5-69 x every bot x both settings x seeds 1-12 | `COUNTS runs 540 bad 0` (bad = no clean shrine, a life, a heart, a rescue, or a sniff in the air) | toybar-seeds1-12 |
| the lock against 8b4c8a2d0 | `COUNTS builds 3264 (head 3264) stages 102 unchanged 102/102 moved 0` | lock-diff |
| drawcheck, five toys, both ways | `played 10 of 10 asked`, `PASS (234 s)`; the whole frame: 31 to 44 pictures upright, 45 to 59 sideways (limit 400); 3.5 to 5.4 screens (limit 7.5); 0 gradients | drawcheck-toys |
| tsc, generalitycheck | `tsc EXIT 0`; `26 literals, 26 known`, `PASS` | tsc-generality |
| my tests (w5Feast 9, feastPlay 15, feastRow 6) | running (green on the last run before the head) | touched |
| test files importing a file I touched, one process each | running | touched |

**Asked for by name (feastPlay.test.ts, the real engine, Normal and Easy together):**
- Jelly bridge from every start speed (0 to 285, walking, hopping, thumb on and off): 240 runs, 240 over, 0 fell between two.
- Nobody stranded by a broken cookie: every cookie gone, from both ledges and the low floor, both ways: 72 of 72 out, lives 0.
- The sniff never causes a fall: 48 sniffs, 0 in the air, longest 0.97 s; a Jump on every frame of the walk up to a cake: 52 of 52 whole jumps.
- LET IT BREAK: 96 falls: 56 over, 28 steered away and back on the ledge, 12 with a foot still on the ledge as it went; 116 tries without the drop, 0 over.
- ROOM-RESTART: `newFeast(row)` twice is equal; restartRoom in the middle of a wobble, sniff, throw, crack or breath equals a fresh start for 3000 frames.
**Planted, each RED:** no wobble; no swell; the jelly never heaves; DROP_SKILL off; one bad row for each fault the maker names (w5Feast.test.ts).
**Two faults of my own the bar caught, fixed at the root:** a Jump on the frame he touches a cake was swallowed by the sniff (the middle bot, seed 3; the test was red
first); the gold sparks of bounce after bounce held four gradients a frame (drawcheck's limit is 2), so a jelly throws none.

## What changed
- New: `w5Feast.ts` (rules :44-110, wobble :181, sniff :212, the drop's flight :241 and faults :291, rows :329, maker :383, no-strand :482, FeastPlay :560 with
  `restartRoom`), `w5FeastArt.ts` (the ONE lookup), `w5FeastLook.ts`, `direct/feastHarness.ts`, three test files, `tools/engine/w5dtoybar.ts`, `w5dshoot.mjs`.
- Hook lines, each marked ENG-W5D: lay.ts, w5Play.ts, w5Kit.ts, w5Lines.ts, dotTips.ts, threadFixtureStage.ts, firsttimer.ts (DROP_SKILL), engine.ts (the throw, the sniff's
  hold and lean, no cap's rim or sparks on a piece with its own art, Dot's card clear of the jellies).
- Beyond the brief's list, small: `types.ts` Platform.throwV / swellV, read by levelCheck.ts and flowerReach.ts (without them the level check calls the cake cliff unreachable);
  mossSlide.ts `look` and mossPiece.ts (an icing run is not drawn as moss); a sheet getter in w5Art.ts and puzzleArt.ts.
- At the join: 5-9's rooms call `w5.feast?.restartRoom(box, t)`.

## Pictures (68, 390x844 and 844x390 at 2x, `no page errors` on all ten runs), looked at one by one
pics-jelly, pics-hill, pics-cookies, pics-sniff, pics-feast. To play: `npx vite`, then `?fixture=jelly`, `hill`, `cookies`, `sniff`, `feast`.
**What looks rough:** every look but the beetle and the sniff cakes is a stand-in. Sugar is little cakes, the cookie a lace plate, jelly the glow mushroom's cap, the ribbon a strip of
cloth. The far things are see-through: the trees show through a huge teapot. Painted solid and misty, with `FAR.dim` (w5Feast.ts:110) set from 0.5 to 1 as the atlas is wired, that goes. Dot is dark while she tugs (the night tints her there; the guide's own Dot glows). The dark squares at a pit's
corners are ENG-STEPFOOT's.

## OWED
1. **Paint**, dropped in by name in `w5FeastArt.ts` (FEAST_ATLAS): cubeA/B, cream, jellyA/B/C, jellyBig 240x96, cookie + cookieCrack1/2, crumbA/B/C, icingTop, icingBody, beetleA/B, ribbonBow/Mid/Tail,
   clothTop, clothFace, farFork, farSpoon, farTeapot, farCup, farCakes; Pokey leaning in to sniff (he is tilted now) and Dot pulling. No fork or spoon exists in the game: lanterns stand there.
   When the beetle and cakes are painted, measure their tops against BEETLE.up 64 and SNIFF.h 60.
2. **Sound:** no snore exists; the beetles are silent. The sniff uses the steam puff.
3. **Dot's card:** `fly` waits behind any card already up; in 5-69 the cookie line held it till he was on the slope. In 5-3 keep the 8 s before the drop free of lines.

## Hours
From 9:27 AM ET. 
