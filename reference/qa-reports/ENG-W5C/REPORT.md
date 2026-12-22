# ENG-W5C: 5-2's pieces, THE POLITE CHAIRS (branch t-eng-w5c, base 8b4c8a2d0)

**STATE:** @@STATE@@
**EXACT NEXT STEP:** @@NEXT@@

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
  ledge (it arrived in 7 to 15 s with him at the face). Both lines need their rows in w5Lines.ts; `thanks` is POKEY's, so give it his speaker.
- **A stump on a stretch** (beat 4): lay a `stumps` row inside a chairs stretch. It fills only while he FACES the nearest chair of it.
- **Dining room** (`Beat.dining`): `{ kind: 'table', x0: 800, x1: 1080, floor: 900, tier: 1 }`, `{ kind: 'back', x: 1160, floor: 900, tier: 2 }`,
  `{ kind: 'seat', x: 1207, floor: 900 }`. Tiers' tops 56 / 84 / 112. Table 120 long at least; back 30 wide; seat 64 wide, 47 px (middle to
  middle) from a back on EACH side. A tier 3 needs a neighbour within 110 px on both sides. Petals on the backs: a `petals` row, `floor` = 900 - top.
- **Cushion bounce** (`Beat.cushions`): `cushions: [{ x: 1090, y: 930 }]`, a bloom's rules exactly: over water it needs a teaching pool under it or a
  flag within 700 px before it. Never soft: he cannot sit on it.
- **Napkin card, confirmed:** a table's own `card` row says "The cakes are fresh." with no new code; or put `card` on a chairs row, so a chair holds it.
- **Rooms (5-9):** `W5Play.chairs.restartRoom({ x0, x1, y0, y1 })` puts every stretch, dining seat and cushion wholly inside the box back to its start.

## What a child meets (the rules, w5Chairs.ts)
One beat, 1.1 s, on the stretch's own clock. A hop a beat on Normal, one every 2 beats on Easy; 56 px, 96 when far: at most 87 px/s against his 285.
Faced, it freezes in a silly pose (mid-hop it lands first, and wobbles); it creeps again 0.5 s after he looks away, 1.4 s on Easy. Right behind
him it bows for a beat, then its seat slides under his feet; SOFT does the rest, unchanged. ONE such catch a stretch. A chair that has sat him goes
back beside the path for good. It never moves while he is in the air near it, on it, or sat; it stops 240 px off if a chair is close on his other side.
Two rulings of mine inside the brief, told to the lead: pushing against the wood inside a seat counts as "stopped" (so walking into the front
sits him), and the second sit in one dining seat pops him onto the FAR back, on his way.

## The bar, all at 0343e473ebfb795be10674778bb329a26aab3fb1 unless a line says otherwise
| bar line | result | log (logs/) |
|---|---|---|
@@BAR@@

**Planted, each RED as planted:** the pocket rule out (shut in), the once-a-stretch rule out (caught again), a slow walker (they come), no restart
(states differ), the stump rule out (fills with his back turned), the dining count forgotten (near back again), backs over any jump (boxed in), the
12 s rule out (never comes), a 176 px Normal ledge (jumped from the floor), `CHAIR_SKILL.ladder` off (no bot up on Normal), `CHAIR_SKILL.look` off (no
petal), and every bad row the maker refuses (w5Chairs.test.ts).
**The lead's three proofs:** (1) a minute doing nothing at 12 spots over the five toys, both settings: sat at most once, no heart, no life. (2) The
ladder chair arrives in all 108 bot runs on 5-64 (seeds 1-12, both settings; 19.1 to 21.3 s into the run, his walk there included) and from 15
pairs of starts a setting; from the floor 0 of 198 jumps make 206 or 236 on Normal. (3) Wood against soft: the stills.

## Pictures (390x844 and 844x390 at 2x)
@@PICS@@

## What changed
- New: `src/game/w5Chairs.ts` (rules: CHAIRS :23, LADDER :73, newStretch :179, stepChairs :242, DINING :392, chairFaults :433, diningFaults :472);
  `w5ChairsPlay.ts` (runtime; restartRoom :69, popOf :170); `w5ChairsLook.ts` (the one art lookup FRAMES :22); `direct/chairsHarness.ts` (toys),
  `direct/chairsToy.ts`; tests `w5Chairs`, `w5ChairsReal`, `w5ChairsBots`; `tools/engine/w5ctoybar.ts`, `w5cshoot.mjs`.
- Hook lines, each marked ENG-W5C: `lay.ts` (rows :884, faults :1422), `w5Play.ts` (:235, :277, :326, :434, :443, :454, :497, :753, :841, :866), `w5Kit.ts`
  (extras, the two lines), `w5Lines.ts`, `dotTips.ts`, `engine.ts:11699` (dust, thup), `bounceArt.ts` (a cushion paints itself), `w5Art.ts` (drawW5Part),
  `threadFixtureStage.ts:385`, `tools/inspect/firsttimer.ts` (CHAIR_SKILL, ladderPad, chairLook).
- `w5Play.ts:841` draws threads instead of the silk wrap in THIS lane's seats only (the lead's ruling 12-22); every other soft piece is unchanged.

## Owed
- **Art:** every frame is a STAND-IN from the two painted World 5 sheets (the backs are tree-trunk pieces, the seats the trolley's cushion, the
  tabletop the lace board). Painted frames drop in by name in FRAMES: followStand, followBow, followHop, followFreezeA/B/C, followCard,
  followSeatFront, back (56/84/112 tall), trapSeat, trapSeatFront, tableTop, tableLeg, bounceCushion, bounceCushionSquash, lapThread. The three
  freezes are leans of one picture until then. Pokey's own sleepy sit frame is still W5A's owed one ('blink' stands in).
- **Words:** a cushion has no lesson of its own (5-1's bloom teaches the bounce); asked the lead 9:59 AM.
- **The join:** the gen2 bot files not run here, listed in logs/gen2-bots-not-run.txt.

## Found, not mine
@@FOUND@@

## Learned
- A chair that can block the road must not sit him twice: the bots showed 18 and 22 sits in a row before the rule. Run the slow child bot first.
- A solid that moves should not be solid while the stage is being read: a bot's road was traced over a chair that later left (w5ChairsPlay.ts).
- `RealPlay.stand` over 260 px is a respawn (W5Play.calm): a test that needs a piece's memory places him by hand.

## Hours
Start line 9:27 AM ET. @@HOURS@@ Cost: get_session gives no figure.
