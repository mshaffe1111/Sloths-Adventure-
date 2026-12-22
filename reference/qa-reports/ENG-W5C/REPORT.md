# ENG-W5C: 5-2's pieces, THE POLITE CHAIRS (branch t-eng-w5c, base 8b4c8a2d0)

**STATE:** DRAFT at 10:12 AM ET. All five toys built and pushed; candidate final code head 32a5a4dfbe56f0f0d7b15a224d92264c7689dd23. Its bar is still running (table below).
**EXACT NEXT STEP:** finish the bar on 32a5a4dfb (lock over 102 stages, drawcheck on 5-60..5-64, the 260 touched test files), shoot the final stills, fill this page.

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

## The bar, all at 32a5a4dfbe56f0f0d7b15a224d92264c7689dd23 unless a line says otherwise
| bar line | result | log (logs/) |
|---|---|---|
| toy bar: 5-60..5-64, every bot, both settings, seeds 1-12 | 540 runs, bad 0 (108 a toy; rescues 0, lives 0, hits 0, inside 0, strayed 0) | pushed with the final report |
| tsc; generalitycheck | EXIT 0; PASS | pushed with the final report |
| lock, 102 stages against the base | RUNNING | |
| drawcheck on the toys | NOT RUN YET | |
| touched test files (260; 7 gen2 bot files left to the join) | NOT RUN YET | |

**Planted, each RED as planted:** the pocket rule out (shut in), the once-a-stretch rule out (caught again), a slow walker (they come), no restart
(states differ), the stump rule out (fills with his back turned), the dining count forgotten (near back again), backs over any jump (boxed in), the
12 s rule out (never comes), a 176 px Normal ledge (jumped from the floor), `CHAIR_SKILL.ladder` off (no bot up on Normal), `CHAIR_SKILL.look` off (no
petal), and every bad row the maker refuses (w5Chairs.test.ts).
**The lead's three proofs:** (1) a minute doing nothing at 12 spots over the five toys, both settings: sat at most once, no heart, no life. (2) The
ladder chair arrives in all 108 bot runs on 5-64 (seeds 1-12, both settings; 19.1 to 21.3 s into the run, his walk there included) and from 15
pairs of starts a setting; from the floor 0 of 198 jumps make 206 or 236 on Normal. (3) Wood against soft: the stills.

## Pictures (390x844 and 844x390 at 2x)
Working stills only so far, in wip/ (each shot before the final head). The final set is NOT SHOT YET.

## What changed
- New: `src/game/w5Chairs.ts` (rules: CHAIRS :23, LADDER :73, newStretch :179, stepChairs :242, DINING :392, chairFaults :433, diningFaults :472);
  `w5ChairsPlay.ts` (runtime; restartRoom :69, popOf :170); `w5ChairsLook.ts` (the one art lookup FRAMES :22); `direct/chairsHarness.ts` (toys),
  `direct/chairsToy.ts`; tests `w5Chairs`, `w5ChairsReal`, `w5ChairsBots`; `tools/engine/w5ctoybar.ts`, `w5cshoot.mjs`.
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
- **Words:** none. A cushion bounce has no line of its own, by the lead's ruling (5-1's bloom taught it).
- **The join:** the gen2 bot files not run here, listed in logs/gen2-bots-not-run.txt.

## Found, not mine
Nothing so far; the touched tests have not run yet.

## Learned
- A chair that can block the road must not sit him twice: the bots showed 18 and 22 sits in a row before the rule. Run the slow child bot first.
- A solid that moves should not be solid while the stage is being read: a bot's road was traced over a chair that later left (w5ChairsPlay.ts).
- `RealPlay.stand` over 260 px is a respawn (W5Play.calm): a test that needs a piece's memory places him by hand.

## Hours
Start line 9:27 AM ET. Still open at 10:12 AM ET. Cost: get_session gives no figure.
