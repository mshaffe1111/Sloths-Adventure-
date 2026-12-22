# ENG-W5D: 5-3's pieces, the feast at bug size

**STATE (DRAFT, the bar is still running):** all nine pieces and LET IT BREAK built; code head 16a29fdb957e966ba03f40fb7c8945ae807897dc. At or just before
it: tsc clean, generalitycheck PASS, my three test files green, every bot clean on seed 1. NOT yet run on it: seeds 1-12, drawcheck, the touched files; the lock is running.
**EXACT NEXT STEP:** `tools/engine/lockall.ts` base 8b4c8a2d0 against the head, then `npx tsx tools/engine/w5dtoybar.ts 5-65,5-66,5-67,5-68,5-69 1-12`, then
`DRAWCHECK_SCENARIOS=5-65,5-66,5-67,5-68,5-69 node tools/perf/drawcheck.mjs` alone, then the touched files, then the proof table here.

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
