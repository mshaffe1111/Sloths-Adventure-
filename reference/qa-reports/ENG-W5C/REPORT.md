# ENG-W5C: 5-2's pieces, THE POLITE CHAIRS (branch t-eng-w5c, base 8b4c8a2d0)

**STATE at 3:50 PM ET, 12-22:** the chairs job is DONE (a3fe44a68, the bar below). This lane became THE LEVELS' JOINER. Take a line by hash, never the tip.
- **LINE A, RELEASE A, FINAL: 225d1abe9af2fe853b3b8a071c932a50b7f1c8a3** (5-1 to 5-4 new on J5.2; 5-5 to 5-9 as live). REL-51 carries it as 0.10.19.
- **LINE B, RELEASE B, RESTING: 37936b9d67abd3d06851270ce2733577ddda5209** (A up to b41c9e3ec, ENG-W5JOIN's J6 so far fda6e2733, all nine new levels).

**EXACT NEXT STEP on B (the lead stopped it for 12-22):**
1. `git checkout -B lineB 37936b9d6`, merge 225d1abe9, then ENG-W5JOIN's newest J6 (J6.1), then ENG-W5E's be5dba3ce (5-3) and 2d75b02d5 (5-4): one row each.
2. The reds on B, each with its owner:
   - petals: 5-5 has 2,960 px bare from x 14,843, 5-9 3,700 px from 3,090 (limit 2,080): DIRECT-55, DIRECT-59.
   - stageQuality 1: 5-9 is too short, 68 s typical, 125 wanted (REPORTED by DIRECT-52): DIRECT-59, the lead.
   - stageQuality 21, one species in a row: take six generated stages a world, 157 neighbours (the lead's yes); write it beside the test.
   - wayside 1 wants four asides: the lead's "My aunt nested in a teapot once. Very warm." on 5-5; DIRECT-55 has it.
   - w5RealReach on 5-5: first a person gets past x 20,524, then the search player is taught the piece (the lead's order).
   - levels 7 and fallPrice 3: read, not looked into. artDress 7: no World 5 pair wears a set any more.
   - w5Play, w5Order 4 and 6, w5QA5, w5QA6, w5Fair, w5Lips, w5Teach, w5SpiderView, medalStats: they play the old pieces (soft chairs, cakes, tray
     butlers, threads, spiders, closing orchids, silk line). **No World 5 stage lays any of those any more** (CHECKED on ec13db44c over 5-1 to 5-9 and 5-M).
     The lead: a test moves to a level or fixture that still has the thing; it goes only if the thing has left the game, named to the lead, one line each.
     If they go, their code goes with them (new replaces old).
3. For B, small: the vine in 5-4's little pit (x 2,354) nearer the far bank; the shadow on 5-3's cherry cake and the left end of 5-1's rug.

## For the level builder (each piece, one row of data, its limits, what must never be set)
All are rows on a `DirectLayout` beat (`src/game/direct/lay.ts`); the maker THROWS on a bad one. Never change a piece's numbers per level.
Play them (DEV): `?fixture=chair | chairs | dining | cushion | ladder` or `window.__play('5-60')` to `'5-64'`.
- **Chairs** (`Beat.chairs`): `chairs: [{ x0: 900, x1: 2100, floor: 900, at: [1100] }]`. `x0..x1` = their bodies never leave it; `at` = each
  chair's middle (78 wide, 102 apart at least; three in a row = three numbers). They wait BESIDE the path, bow as he passes, and come out only
  behind a dawdler (under 120 px/s for 0.6 s). `lane: 'left'` = on the road from the start, seat opening left (5-2 beat 2). `card: '...'` = the last
  chair bows and holds out that card (beat 9). Limits: hard floor under it all and 110 px past each end; 194 px clear over the floor; nothing
  standing on it. Never: a flag or the spawn on it; soft, a gap, a prop, a table on it; two stretches within 110 px on one floor.
- **Bring a chair** (`ladder` on a chairs row): `chairs: [{ x0: 900, x1: 1936, floor: 1100, at: [1100], ladder: { x: 2000, floor: 880, say: "Don't
  look at it. Let it come.", thanks: "Thank you. I'll stand." } }]`. `ladder.x` = the ledge's face, `ladder.floor` = its top. **Ledge over the
  floor: Normal 206 to 236 (use 220), Easy 130 to 188 (use 170).** End the stretch 64 px short of the face. `say` comes after 8 s at the ledge with
  no chair under it, `thanks` as he steps up off its back; at 12 s the chair comes even while watched. Start the chair 400 to 900 px from the
  ledge (it arrived in 7 to 15 s with him at the face). Both reach the card on Tips too: `say` is said by Dot, `thanks` by Pokey.
- **`carry: true`** (harder, Normal; toy 5-98): once the silk is on him the chair hops back with him, 96 px a hop, the first at once and then one a
  beat, to its `at`, and tips him out there. Free fast costs one hop, doing nothing costs it all; no heart. Give it a long way: `at` far behind where it
  catches him. Keep pots and threads off that stretch (the maker checks floor, flags, spawn and other solids, not those). Easy: it stays put.
- **`lip: true`** (harder; toy 5-99), on the ledge a ladder ends at: `{ x0: 2000, x1: 2600, floor: 880, at: [2149], lane: 'left', lip: true, say: '...' }`.
  `x0` = the ledge's face; its front starts 60 px from it at least (`at` = x0 + 39 + gap). From below he keeps it still by facing it; his back turned,
  it creeps to the edge, and its seat tosses him down; then it hops all the way back. `say` = Dot's line the first time. Over a real drop: end the ladder's
  floor at its stretch's end. **It asks little of a player who just faces the ledge** (bots: tossed once in 54 runs); it bites whoever looks back.
- **`still: true`** (never moves or bows; needs `lane`) and **`bow: false`** (moves, never bows): 5-9's look-alikes.
- **A stump on a stretch** (beat 4): lay a `stumps` row inside a chairs stretch. It fills only while he FACES the nearest chair of it.
- **Dining room** (`Beat.dining`): `{ kind: 'table', x0: 800, x1: 1080, floor: 900, tier: 1 }`, `{ kind: 'back', x: 1160, floor: 900, tier: 2 }`,
  `{ kind: 'seat', x: 1207, floor: 900 }`. Tiers' tops 56 / 84 / 112. Table 120 long at least; back 30 wide; seat 64 wide, 47 px (middle to
  middle) from a back on EACH side. A tier 3 needs a neighbour within 110 px on both sides. Petals on the backs: a `petals` row, `floor` = 900 - top.
- **Cushion bounce** (`Beat.cushions`): `cushions: [{ x: 1090, y: 930 }]`, a bloom's rules exactly: over water it needs a teaching pool under it or a
  flag within 700 px before it. Never soft: he cannot sit on it.
- **Napkin card, confirmed:** a table's own `card` row says "The cakes are fresh." with no new code; or put `card` on a chairs row, so a chair holds it.
- **Rooms (5-9):** `W5Play.chairs.restartRoom({ x0, x1, y0, y1 })` puts every stretch, dining seat and cushion wholly inside the box back to its start,
  and may be called every frame for a room he is not in: nothing of his changes.
- **5-7's great tree:** three rows, `greatTree`, `treeArch` and `crown`; the exact edit is tree-rows-57.patch, the pictures tree/. The tree takes `tall`,
  4635 to 5665 px (5150 painted).

## What a child meets (the rules, w5Chairs.ts)
One beat, 1.1 s, on the stretch's own clock. A hop a beat on Normal, one every 2 beats on Easy; 56 px, 96 when far: at most 87 px/s against his 285.
Faced, it freezes in a silly pose (mid-hop it lands first, and wobbles); it creeps again 0.5 s after he looks away, 1.4 s on Easy. Right behind
him it bows for a beat, then its seat slides under his feet; SOFT does the rest, unchanged. ONE such catch a stretch. A chair that has sat him goes
back beside the path for good. It never moves while he is in the air near it, on it, or sat; it stops 240 px off if a chair is close on his other side.
Two rulings of mine inside the brief, told to the lead: pushing against the wood inside a seat counts as "stopped" (so walking into the front
sits him), and the second sit in one dining seat pops him onto the FAR back, on his way.

## The bar at a3fe44a68 (logs/)
| Check | Result |
|---|---|
| tsc, generality | 0 errors; PASS |
| Lock (every stage, both settings) | 102 of 102 unchanged, 3264 builds |
| Seven toys, bots | 756 runs, bad 0 |
| Draw check on the toys | PASS, 346 s |
| Test files that touch the change | 262 of 263 pass; the one red is under "Found" |

**Planted, each RED as planted:** the pocket rule out (shut in), the once-a-stretch rule out (caught again), a slow walker (they come), no restart
(states differ), the stump rule out (fills with his back turned), the dining count forgotten (near back again), backs over any jump (boxed in), the
12 s rule out (never comes), a 176 px Normal ledge (jumped from the floor), `carry` left out (no ride), a room's box he IS in
(he is let go of), a ladder's line sent bare (Tips drops it), `CHAIR_SKILL.ladder` off (no bot up on Normal), `CHAIR_SKILL.look` off (no
petal), and every bad row the maker refuses (w5Chairs.test.ts).
**The lead's three proofs:** (1) a minute doing nothing at 12 spots over the five toys, both settings: sat at most once, no heart, no life. (2) The
ladder chair arrives in all 108 bot runs on 5-64 (seeds 1-12, both settings; 19.1 to 21.3 s into the run, his walk there included) and from 15
pairs of starts a setting; from the floor 0 of 198 jumps make 206 or 236 on Normal. (3) Wood against soft: the stills.

## Pictures (390x844 and 844x390 at 2x, looked at)
chairs/ (one sheet each way: every scene of the five toys, the shared sit look on beds, trolley, soft floor and live 5-1; shot at 32188c068),
hard/ (`carry`, `lip`, and 5-2's tables with the darker edge), tree/ (5-7, six places).

## What changed
- New: `src/game/w5Chairs.ts` (rules: CHAIRS :23, LADDER :73, newStretch :179, stepChairs :242, DINING :392, chairFaults :433, diningFaults :472);
  `w5ChairsPlay.ts` (runtime; restartRoom :69, popOf :170); `w5ChairsLook.ts` (the one art lookup FRAMES :22); `direct/chairsHarness.ts` (toys),
  `direct/chairsToy.ts`; tests `w5Chairs`, `w5ChairsReal`, `w5ChairsBots`; `tools/engine/w5ctoybar.ts`, `w5cshoot.mjs`.
- New since the draft: `greatTreeArt.ts`, `backdrop.ts` (GREAT_TREE, TREE_ARCH, crownFaults), `tools/art/w5/greattree.py` and `tabletop.py`, six pictures
  (`assets/w5tree/`, `backdrops/w5crown-*`), `w5ChairsHard.test.ts`, `greatTree.test.ts`, `w5TwoStorey.test.ts`; `scenery.ts` setCanopy and
  `paintedBackdrops.ts` canopyFor take a stage's `crown`; `w5Chairs.ts` LIP, stepLip, lipCatches, lipToss.
- `lay.ts` stopAtFloor: World 5's blocks stop at a THIN floor, so they never wall off a road under it (DIRECT-57's find).
- Line numbers below are the draft's and have moved a little.
- Hook lines, each marked ENG-W5C: `lay.ts` (rows :884, faults :1422), `w5Play.ts` (:235, :277, :326, :434, :443, :454, :497, :753, :841, :866), `w5Kit.ts`
  (extras, the two lines), `w5Lines.ts`, `dotTips.ts`, `engine.ts:11699` (dust, thup), `bounceArt.ts` (a cushion paints itself), `w5Art.ts` (drawW5Part),
  `threadFixtureStage.ts:385`, `tools/inspect/firsttimer.ts` (CHAIR_SKILL, ladderPad, chairLook).
- **The sit look, every soft piece in the world** (the lead's rulings 12-22; new replaces old): held in a seat he is drawn in his painted low crouch,
  eyes shut (`heroStandard.ts` stdPick, 'duck'), sunk in (chair 10 px, trolley 3 as before, beds and the rest 4), with four threads over his lap that
  snap one by one as he wiggles (`w5ChairsLook.ts` drawLapThreads, called from `w5Play.ts` drawFront). The silk wrap's drawing (drawSilkOnPokey) is
  deleted. The rule (SOFT, stepSoft) is untouched. No W5A test named the wrap; `w5Draw.test.ts` now holds the new look (two checks).

## Owed
- **Art:** every frame is a STAND-IN from the two painted World 5 sheets (the backs are tree-trunk pieces, the seats the trolley's cushion, the
  tabletop the lace board). Painted frames drop in by name in FRAMES: followStand, followBow, followHop, followFreezeA/B/C, followCard,
  followSeatFront, back (56/84/112 tall), trapSeat, trapSeatFront, tableTop, tableLeg, bounceCushion, bounceCushionSquash, lapThread. The three
  freezes are leans of one picture until then. Pokey's own sleepy sit frame is still W5A's owed one (his painted crouch stands in, by the lead's ruling).
- **5-7's leaf crowns** are plain ovals beside painted bark: one try with our own canopy edges was not clearly better (the lead's rule: owed painting).
- **Words:** none. A cushion bounce has no line of its own, by the lead's ruling (5-1's bloom taught it).
- **The join:** the gen2 bot files listed in logs/gen2-bots-not-run.txt were not run on this lane; they are in the whole suite REL-50 runs on line A.

## Found, not mine
- `padRide.test.ts` 27 was red on this lane's base 8b4c8a2d0 as well as on a3fe44a68; green on main db5991b36 and on the joined lines.
- The soft ground's pop (`w5Play.ts`, SOFT.past) can set him down INSIDE a bank that stands higher at the soft's end: on a toy he fell through it and
  respawned. It was in 5-1, 5-2 and, worst, 5-4: 13 of 20 sits on Normal fell out of the world. ENG-W5T cured it (e60ca70f0); softPop.test.ts holds it.
- The pouch scene (release B), held sideways: each close-up on Pokey cut the top of his head off. ENG-W5F cured it (4b6d10b81, on line B); looked at again, whole.

## Learned
- A chair that can block the road must not sit him twice: the bots showed 18 and 22 sits in a row before the rule. Run the slow child bot first.
- A solid that moves should not be solid while the stage is being read: a bot's road was traced over a chair that later left (w5ChairsPlay.ts).
- `RealPlay.stand` over 260 px is a respawn (W5Play.calm): a test that needs a piece's memory places him by hand.
- A line in `sim.said` was SENT, not SEEN: test what the card shows (`sim.shows`), on Tips. DIRECT-52 found this on the real page; my test had passed.
- **My own fault:** a chair's landing sound and dust never played from the day I built it (I compared a frame with itself), and I had told the lead he
  hears it. No test listened. Every sound a rule leans on needs a test that counts it.

## Learned as the joiner
- Run the files that read EVERY stage (stageQuality, petals, levels, fallEnds, w5RealReach) on each level as it comes, not at the end: each found a real red.
- Never take a file whole over a merge without reading what ours had in it; and never publish before tsc: I did each once, and cured both.
- Name a hash only after it is pushed.
- When a level's bot count drops, ask first whether the bots in that line are the cured ones.

## Hours
Start 9:27 AM ET. Chairs, the great tree, `carry` and `lip`: to about noon. The join: from 11:54 AM to 3:50 PM.
