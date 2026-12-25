/**
 * THE BOTS' SKILL FOR THE DARK, third part: an end that is TWO RIMS, a ledge over him, a dark stop at the LIP, a light that has woken, the hop toy and the double. Cut out of
 * darkBots.test.ts (REL-52, 12-24) by whole tests, not a word of one changed. What it is about and how it is built: darkBots.test.ts.
 */
import '../headlessDom.ts';
// (3-1 is LISTED: built ROLL BY NUMBER, as the game builds a listed stage off its list and as its draft was built: tools/engine/byNumber.ts,
//  the one helper every listed-3-1 test uses; READY-31-a, R-165.649's release: the draft row is gone, so readyDraft threw)
import { rollByNumber } from '../../../tools/engine/byNumber.ts';
// (the dark's toy row: World 3's manifest frozen, so a test that pins a roll, an x or a y keeps it while 3-1's build grows; darkHarness.ts)
import { onDarkToy } from './darkHarness.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const DRAFT = '3-1';

/** (ENG-DARK box 16's change 89ef9a985, glowWait's second rim; its toy written box 18 as a SHAPE toy: the real run's child Normal 22
 *  unlit at piece 106 no longer comes on the final lay) piece 106's left end (699, 5658) on Normal roll 22 is two rims: its own (its
 *  landing's light) and the run off's (the light of the sleeping rim the run meets on 590-811, runOffRims). The child is put on 106 at
 *  0.5 s 63 px in, facing that end, its OWN rim's light woken by hand long ago and the met rim's asleep. He stops at the end until the
 *  met rim's light has been lit DARK_AHEAD, then goes. Planted: glowWait takes the FIRST rim there (its own, lit) and goes at once,
 *  the met rim's light asleep */
async function secondRim() {
  rollByNumber(DRAFT);
  const { firstTimer, FT_CHILD } = await import('../../../tools/inspect/firsttimer.ts');
  const { darkRims, runOffRims, DARK_AHEAD } = await import('./dark.ts');
  // (ENG-31FIX 12-05, FOUND BY ITS SHAPE: piece 106's end at (699, 5658) on roll 22 went with the tower's lay (thorn, then the head-room
  //  rule and the drop column). The toy is a PLACE: an end that is two rims with two lights, its own (darkRims) and the run off's
  //  (runOffRims, the same x, y and way), the met rim's light asleep, and 70 px of its own piece behind it to stand him on. Roll 22
  //  first (its old home), then rolls 1-40 in order; the first such end is the toy's, whichever way it faces)
  const tried: number[] = [];
  for (const roll of [22, ...Array.from({ length: 40 }, (_, i) => i + 1).filter((n) => n !== 22)]) {
    let placed = false, none = false, metId = -1, at: { x: number; y: number; dir: -1 | 1 } | undefined, left: { t: number; woke: number | undefined } | undefined;
    firstTimer(DRAFT, roll, { ...FT_CHILD, setting: 'normal' }, { cap: 8, onFrame(sim, b) {
      const wake = (sim.e as unknown as { glowWake: Map<number, number>; gameTime: number }).glowWake;
      if (placed) {
        if (!left && !sim.p.grounded && (at!.dir < 0 ? sim.p.x < at!.x : sim.p.x > at!.x)) left = { t: sim.e.gameTime, woke: wake.get(metId) };
        return;
      }
      if (none || sim.e.gameTime <= 0.5) return;
      const st = sim.stage as never;
      const runs = runOffRims(st, 'normal');
      const pair = darkRims(st).map((own) => ({ own, met: runs.find((q) => q.x === own.x && q.y === Math.round(own.y) && q.dir === own.dir) }))
        .find(({ own, met }) => own.light?.id !== undefined && met?.light?.id !== undefined && own.light !== met.light && !wake.has(met.light.id)
          && (own.dir < 0 ? own.piece.x + own.piece.width - own.x : own.x - own.piece.x) >= 70);
      if (!pair) { none = true; return; }
      const { own, met } = pair;
      assert.ok(own.light?.id !== undefined && met?.light?.id !== undefined && own.light !== met.light, 'the end is two rims, two lights');
      at = { x: own.x, y: Math.round(own.y), dir: own.dir };
      metId = met.light.id;
      wake.set(own.light.id, -100);
      assert.ok(!wake.has(metId), "the met rim's light sleeps");
      (b as { placeAt(x: number, y: number): void }).placeAt(at.x - at.dir * 63, at.y);
      sim.p.facing = at.dir;
      placed = true;
    } });
    tried.push(roll);
    if (!placed) continue;
    console.log(`TWO RIMS counts: found on Normal roll ${roll} (${tried.length} roll(s) tried): the end at (${at!.x}, ${at!.y}) facing ${at!.dir > 0 ? 'right' : 'left'}, its own rim's light lit by hand, the met rim's asleep`);
    assert.ok(left, `he was put 63 px in from the end at (${at!.x}, ${at!.y}) and went off it`);
    return { left: left!, ahead: DARK_AHEAD.normal };
  }
  assert.fail(`no Normal roll of 1-40 holds an end that is two rims with two lights, the met rim's asleep (tried ${tried.length})`);
}

test("a dark stop at an end that is two rims waits for the rim not yet lit: Normal roll 22's piece 106, its own rim lit, the run's rim asleep: he goes only once that rim's light is lit DARK_AHEAD (GREEN; planted: glowWait takes the first rim)", () => onDarkToy(async () => {
  const { left, ahead } = await secondRim();
  assert.ok(left.woke !== undefined && left.t >= left.woke + ahead, `he left the end at ${left.t.toFixed(2)} s, the met rim's light woke at ${left.woke}`);
}));

/** roll 19's dip on the way down (ENG-DARK box 21): the child on Normal comes down the vine at x 99 onto 79-289 (y 8689) and walks
 *  right to a 97 px dip (289-386, 70 px deep); the route runs level across it; over its lip lies the catch of the storey's end above
 *  (284-464, y 8501, 188 px over his floor), the shape of every storey of the way down (622 such catches over the 80 rolls). Read as a
 *  step up (stepUp), the bough got a double: he stood his time, the standing double's second press came after the flick's hop had
 *  landed, he was steered back and went back up the vine, 8.7 s at the lip. The read at the lip (his first stand there), and the row to
 *  240 s (with the read fixed he reaches the lip later, about 195 s: the bot's draws run differently from the first read on) */
/** the plant's live case, found BY ITS SHAPE (R-165.637, ENG-BOTS31-b; D151: the test finds its place, no roll number). It had moved
 *  twice by roll number (R-165.432: roll 19, then roll 2's lip by x 458, y 6602); the better down-tower bots (t-eng-bots31: the wall-band
 *  turn vine, the thorn bed crossed) bring the planted child to roll 2's lower dips another way, and that pin no longer stands. The case
 *  is a PLACE: on the toy's way down, a dip the planted child (noLevelRead) stands in (a stuck line with its `dip`), where the bough over
 *  his floor reads a double planted and a single unplanted, and the unplanted child has no stand within 60 px of it. The child Normal
 *  rolls are searched in order (1-100; 1-40 until 12-02, when the W3 landing (ENG-LAND31-a) held none there, the first at roll 42)
 *  and the first such place is the RED's. The bar unchanged: the read a double
 *  AND a stand in that dip, planted; a single and no stand there, unplanted. The GREEN stays on roll 19 (below, unchanged) */
type LipAt = { x: number; y: number };
async function lipRun(roll: number, noLevelRead: boolean, at: LipAt[]) {
  rollByNumber(DRAFT);
  const { firstTimer } = await import('../../../tools/inspect/firsttimer.ts');
  const { CAST_BOTS } = await import('../../../tools/inspect/castBots.ts');
  const reads = new Map<number, string>();
  const r = firstTimer(DRAFT, roll, { ...CAST_BOTS.child.normal!, noLevelRead }, { cap: 240, dotSetting: true, onFrame(sim, b) {
    const p = sim.p;
    if (!p.grounded) return;
    at.forEach((q, i) => {
      if (reads.has(i) || Math.abs(p.y - q.y) > 2 || Math.abs(p.x - q.x) > 40) return;
      const bot = b as unknown as { jumpFor(p: unknown, dir: number, here: unknown): string; floorAt(x: number, y: number, d: number): unknown };
      reads.set(i, bot.jumpFor(p, p.facing < 0 ? -1 : 1, bot.floorAt(p.x, p.y, 6)));
    });
  } });
  const near = (q: LipAt) => r.stuck.filter((s) => s.dip !== null && Math.abs(s.y - q.y) < 4 && Math.abs(s.x - q.x) < 60);
  return { r, reads, near };
}
let lipFound: Promise<{ roll: number; at: LipAt; planted: string; plain: string; stand: string[]; plainStand: string[]; tried: number } | null> | undefined;
function lipShape() {
  return lipFound ??= (async () => {
    for (let roll = 1; roll <= 100; roll++) {
      const first = await lipRun(roll, true, []);
      const at: LipAt[] = first.r.stuck.filter((s) => s.dip !== null).map((s) => ({ x: s.x, y: s.y }));
      if (!at.length) continue;
      const plain = await lipRun(roll, false, at);
      const keep = at.map((q, i) => ({ q, i })).filter(({ q, i }) => plain.near(q).length === 0 && plain.reads.get(i) === 'single');
      if (!keep.length) continue;
      const planted = await lipRun(roll, true, keep.map((k) => k.q));
      for (let j = 0; j < keep.length; j++) {
        const stand = planted.near(keep[j].q);
        if (planted.reads.get(j) === 'double' && stand.length) {
          return { roll, at: keep[j].q, planted: planted.reads.get(j)!, plain: plain.reads.get(keep[j].i)!, stand: stand.map((s) => s.what), plainStand: plain.near(keep[j].q).map((s) => s.what), tried: roll };
        }
      }
    }
    return null;
  })();
}

test("every ledge over him read as a step up (noLevelRead, the plant): at the first child Normal dip, by its shape, where the plant decides it, the child reads a double and stands at its lip; unplanted a single and no stand (RED; R-165.637: was roll 2 by x 458, roll 19 before)", () => onDarkToy(async () => {
  const found = await lipShape();
  assert.ok(found, 'a dip on the toy, child Normal rolls 1-100, where the planted child reads a double and stands, and the unplanted reads a single and does not');
  assert.equal(found.planted, 'double', `the bough over his floor read as a step up (roll ${found.roll}, x ${found.at.x}, y ${found.at.y})`);
  assert.ok(found.stand.some((w) => /in a dip \d+ px deep/.test(w)), `stuck at the dip's lip (${JSON.stringify(found.stand)})`);
  assert.equal(found.plain, 'single', 'unplanted, the way on runs level across the dip: no step up');
  assert.deepEqual(found.plainStand, [], 'unplanted, no stuck line at that dip');
}));

// (ENG-31FIX 12-05: the GREEN on roll 19's own dip (the vine at x 99 onto 79-289 at y 8689, the dip 289-386) is FOUND BY ITS SHAPE too:
//  the tower's lay moved roll 19 (thorn, then the head-room rule and the drop column) and the child no longer comes to rest on that
//  floor, so the pinned read was never taken ('undefined'). The place is the one lipShape() finds for the plant above: a dip on the
//  toy's way down, a ledge over its lip, the way on level across it. Its bar is the roll-19 test's own, on that place: the unplanted
//  child reads a single there, and no stuck line at its lip; and the place is a real one (the plant reads a double and stands there))
test("going down, a ledge over him is a step up only where the way rises: at the first child Normal dip found by its shape, the way level across it, the child reads a single, and crosses without a stand at its lip (GREEN; planted: noLevelRead; was pinned to roll 19's dip)", () => onDarkToy(async () => {
  const found = await lipShape();
  assert.ok(found, 'a dip on the toy, child Normal rolls 1-100, a ledge over its lip, the way on level across it');
  console.log(`DIP counts: found on child Normal roll ${found.roll} (rolls 1-${found.tried} tried): the dip's lip at (${found.at.x}, ${found.at.y}); unplanted read '${found.plain}', stuck lines there ${found.plainStand.length}; planted read '${found.planted}', stuck lines ${found.stand.length}`);
  assert.equal(found.plain, 'single', 'the way on runs level across the dip: the bough over it is no step up');
  assert.deepEqual(found.plainStand, [], 'no stuck line at the dip');
}));

/** the SHAPE of roll 19's dip, hand-built (ENG-DARK box 22, the lead's ruling: a toy each way, N 19's row and the shape alone). On the
 *  draft's own way down (gen2.tower.flow 'down'), his ground and the route are set aside for one read and the shape put in their place:
 *  a floor 0-289, a dip 289-386 70 px down (97 px wide), the floor on 386-700, and a bough 284-464 188 px over his floor, over the dip's
 *  lip; he stands 20 px from the lip facing it. With the route level across the dip the bough is no step up: a single; with the route
 *  rising 120 px within 300 px the same bough is one: a double (the read is of the way, not every ledge dropped). The plant
 *  (noLevelRead) reads every ledge over him as a step up: a double on the level way */
function shapeRead(noLevelRead: boolean, rise: number) {
  return (async () => {
    rollByNumber(DRAFT);
    const { firstTimer } = await import('../../../tools/inspect/firsttimer.ts');
    const { CAST_BOTS } = await import('../../../tools/inspect/castBots.ts');
    let read: string | undefined, flow: string | undefined;
    firstTimer(DRAFT, 1, { ...CAST_BOTS.child.normal!, noLevelRead }, { cap: 2, dotSetting: true, onFrame(sim, b) {
      if (read !== undefined) return;
      flow = (sim.stage as { gen2?: { tower?: { flow?: string } } }).gen2?.tower?.flow;
      const Y = 1000, keep = sim.platforms.slice(), like = keep[0];
      const piece = (x: number, y: number, width: number) => ({ ...like, x, y, width, type: 'solid' as const, broken: false });
      const floor = piece(0, Y, 289);
      sim.platforms.length = 0;
      sim.platforms.push(floor, piece(289, Y + 70, 97), piece(386, Y, 314), piece(284, Y - 188, 180));
      const bot = b as unknown as { prog: { pts: Array<{ x: number; y: number }>; cur: number }; jumpFor(p: unknown, dir: number, here: unknown): string };
      const pts = bot.prog.pts.slice(), cur = bot.prog.cur;
      const way = [200, 269, 330, 363, 420, 500, 600].map((x) => ({ ...pts[0], x, y: x > 400 ? Y - rise : Y }));
      bot.prog.pts.splice(0, bot.prog.pts.length, ...way);
      bot.prog.cur = 1;
      try { read = bot.jumpFor({ x: 269, y: Y }, 1, floor); }
      finally {
        sim.platforms.length = 0; sim.platforms.push(...keep);
        bot.prog.pts.splice(0, bot.prog.pts.length, ...pts); bot.prog.cur = cur;
      }
    } });
    return { read, flow };
  })();
}

test("going down, a ledge over him is a step up only where the way rises: the SHAPE hand-built (a 97 px dip, a bough 188 px over its lip): the way level across it, a single; the way rising 120 px past it, a double (GREEN; planted: noLevelRead)", async () => {
  const level = await shapeRead(false, 0), rising = await shapeRead(false, 120);
  assert.equal(level.flow, 'down', 'the draft is laid going down');
  assert.equal(level.read, 'single', 'the way level across the dip: the bough over its lip is no step up');
  assert.equal(rising.read, 'double', 'the way rising past the dip: the same bough is a step up');
});

test("every ledge over him read as a step up (noLevelRead, the plant): the SHAPE hand-built, the way level across the dip, reads a double (RED)", async () => {
  const { read } = await shapeRead(true, 0);
  assert.equal(read, 'double', 'the bough 188 px over his floor read as a step up');
});

/** the lip, hand-built (ENG-DARK box 22's lip; the lead's ruling A, ENG-CATCH-k, R-165.561). It REPLACES the pinned real row (child Easy
 *  roll 8, the rim at x 515, y 4375): a test pins properties, never a roll's x (ENGINE.md traps), and the tower's catch trims
 *  (R-165.573) moved roll 8 off its lay; no child Easy roll 1-96 on the tower's lay holds an own-light lip the plant bites (proof-k).
 *  The lip as box 22 found it: the child on Easy runs along a piece toward its dark rim, his stop starts (glowWait, within its reach of
 *  the rim), his slide carries his middle past the piece's end while the engine still stands him on it (standingOnId), and the stop read
 *  by the piece's span alone dropped there: he walked over the rim dark. On the draft's own engine, his ground and his dark are set
 *  aside for the toy's: a floor, its right end a dark rim over a landing below and past it; the rim's light sleeps (an id no stage
 *  light has) and wakes the frame his stop is taken. Every number is the toy's own pieces' (a floor his run-up long, the landing
 *  his height under it; his run in at full speed, from the engine's physics). The run's frames of a stop held at the toy rim with his middle past its end, and the run's dark verdict
 *  (FTRun.dark.unlit: litAhead over the toy rim's crossings) */
async function lipToy(noLipHold: boolean, inset: (tall: number, width: number) => number, air = false, noAirStop = false) {
  rollByNumber(DRAFT);
  const { firstTimer } = await import('../../../tools/inspect/firsttimer.ts');
  const { CAST_BOTS } = await import('../../../tools/inspect/castBots.ts');
  const { RimWatch } = await import('./dark.ts');
  const { PHYS, STAND_SIDE, airStep } = await import('../physics.ts');
  type Piece = { id: number; x: number; y: number; width: number };
  type Rim = { piece: Piece; dir: 1; x: number; y: number; light: { id: number; sleep: boolean } };
  type Bot = {
    e: { gameTime: number; glowWake: Map<number, number>; standingOnId: number };
    glowStop: { rim: unknown } | null; glowRims: unknown; rimWatch: unknown;
    prog: { pts: Array<{ x: number; y: number }>; cur: number }; placeAt(x: number, y: number): void; watchRims(): void;
  };
  let rim: Rim | undefined, past = 0, held = 0, woke: number | undefined, start = 0, stopped: number | undefined, side = 0;
  let landed: { inset: number; vx: number } | undefined;
  const r = firstTimer(DRAFT, 1, { ...CAST_BOTS.child.easy!, noLipHold, noAirStop }, { cap: 30, dotSetting: true, onFrame(sim, b) {
    const bot = b as unknown as Bot, p = sim.p;
    if (!rim) {
      // (the toy's pieces, under where he stands: a floor four of his heights of run-up long, and a landing his height under its rim,
      //  as long, a body's width past it; ids past every stage piece's)
      side = STAND_SIDE * p.width;
      const like = sim.platforms[0], tall = p.height, Y = p.y, id = Math.max(...sim.platforms.map((q) => q.id)) + 1;
      const floor = { ...like, id, x: p.x - tall, y: Y, width: tall * 5, type: 'solid' as const, broken: false };
      const end = floor.x + floor.width;
      const land = { ...like, id: id + 1, x: end + p.width, y: Y + tall, width: tall * 4, type: 'solid' as const, broken: false };
      sim.platforms.length = 0;
      sim.platforms.push(floor, land);
      const light = { x: land.x + land.width / 2, y: land.y - tall, r: tall * 2, sleep: true, id: Math.max(0, ...lightIds(sim.stage)) + 1 };
      rim = { piece: floor, dir: 1, x: end, y: Y, land: { x: land.x + p.width, y: land.y }, light, onto: land, drop: true } as unknown as Rim;
      bot.glowRims = [rim];
      bot.rimWatch = new RimWatch([rim as never]);
      // (he comes in at a full run, `inset` inside the rim: his stop is taken there, on the piece within its reach)
      start = end - inset(tall, p.width);
      if (air) {
        // (or he comes down onto the floor from his height over it at a full run, the steer held, so a held run lands him `inset` inside
        //  the rim: his flight is the engine's own air step, airStep, from the top of that drop to the floor)
        const fl = { x: 0, y: 0, vx: PHYS.maxRun, vy: 0 };
        while (fl.y < tall) airStep(fl, 1 / 30, 1);
        bot.placeAt(start - fl.x, Y);
        sim.fly(start - fl.x, Y - tall, PHYS.maxRun * rim.dir, 0);
        p.facing = rim.dir;
      } else {
        bot.placeAt(start, Y);
        Object.assign(p, { vx: PHYS.maxRun * rim.dir, facing: rim.dir });
      }
      // (the harness's own watch, for the frame he is put on the piece: this frame's step ran before the toy's pieces were laid)
      bot.watchRims();
      const pts = bot.prog.pts, way = [floor.x, end - tall, end, land.x + p.width, land.x + land.width / 2]
        .map((x) => ({ ...pts[0], x, y: x > end ? land.y : Y }));
      pts.splice(0, pts.length, ...way);
      bot.prog.cur = 2;
      return;
    }
    if (!landed && p.grounded && bot.e.standingOnId === rim.piece.id) landed = { inset: (rim.x - p.x) * rim.dir, vx: Math.abs(p.vx) };
    const stop = bot.glowStop;
    if (stop && stop.rim === rim) {
      held++;
      if (woke === undefined) bot.e.glowWake.set(rim.light.id, woke = bot.e.gameTime);
      if (p.grounded && bot.e.standingOnId === rim.piece.id && (p.x - rim.x) * rim.dir > 0) past++;
      if (stopped === undefined && p.grounded && p.vx === 0) stopped = (p.x - start) * rim.dir;
    }
  } });
  return { past, held, woke, stopped, side, landed, unlit: r.dark?.unlit ?? [], crossed: r.dark?.crossed ?? 0, rim: rim && `the rim at x ${rim.x}, y ${Math.round(rim.y)}` };
}
/** every light id the stage's zones carry (the toy's light takes one none of them has) */
function lightIds(stage: unknown): number[] {
  const zones = (stage as { zones?: Array<{ lights?: Array<{ id?: number }> }> }).zones ?? [];
  return zones.flatMap((z) => (z.lights ?? []).map((l) => l.id ?? 0));
}

/** his stopping distance at the toy's rim (the thumb's let-go after his release lag, then the slide): a first pass from one of his
 *  heights inside the rim, where his stop stands him on the piece; the lip pass starts him that far in less half the engine's
 *  stand-side (STAND_SIDE of his width), so the stop leaves his middle past the end, still stood on the piece */
async function lipInset(noLipHold: boolean) {
  const first = await lipToy(noLipHold, (tall) => tall);
  assert.ok(first.stopped !== undefined, 'the first pass: his stop stood him still');
  const reach = first.stopped!;
  return lipToy(noLipHold, () => reach - first.side / 2);
}

test("a dark stop holds at the lip: the toy's child on Easy slides his middle past the dark rim's end while the engine still stands him on its piece; he stands there until its landing is lit, and does not go over it dark (GREEN; planted: noLipHold)", async () => {
  const { past, held, woke, unlit, crossed } = await lipInset(false);
  assert.ok(woke !== undefined && held > 0, 'his stop was taken at the toy rim (its light woke then)');
  assert.ok(past > 0, `the stop was held with his middle past the end (${past} of ${held} frames)`);
  assert.ok(crossed >= 1, `he went over the toy rim, its light lit (${crossed})`);
  assert.deepEqual(unlit, [], 'he did not go over that rim with its landing dark');
});

test("the stop read by the piece's span alone (noLipHold, the plant): the toy's lip: his middle past the rim's end, the stop drops and he walks over it before its landing is lit (RED)", async () => {
  const { unlit, rim } = await lipInset(true);
  assert.equal(unlit.length, 1, `he went over that rim dark (${JSON.stringify(unlit)})`);
  assert.ok(unlit[0].includes(rim!), `the toy rim (${unlit[0]})`);
});

/** R-165.580 (ENG-SLIDE): the slide-off, hand-built on the lip toy's pieces. The real row (draft 3-1, child Easy, roll 74 on 4f49571e0):
 *  in the air at his run over the piece 247-514 (y 4917), he lands 6 px inside its own-light rim at x 514, his stop is taken on his
 *  first grounded frame (glowWait reads the piece only grounded), and his thumb's late lift-off (4 frames drawn) runs him on at his run
 *  off the piece, the stop still set: over it dark (proof/trace-74-4f49571e0.txt). The engine let him: the steer was held every frame
 *  he moved over the end. In the toy: he comes down onto the floor from his height over it at a full run, landing inside his own
 *  stopping distance (his median lift-off, round(exp(release mean)) frames at his run, then the slide: the engine's groundStep) less
 *  the engine's stand past the end on Easy (STAND_SIDE + ASSIST.landSide of his width, engine.ts's `side`), halved */
async function slideInset() {
  const { CAST_BOTS } = await import('../../../tools/inspect/castBots.ts');
  const { PHYS, STAND_SIDE, ASSIST, groundStep } = await import('../physics.ts');
  const who = CAST_BOTS.child.easy!;
  const lag = Math.max(who.releaseMax[0], Math.min(who.releaseMax[1], Math.round(Math.exp(who.release[0]))));
  const g = { x: 0, y: 0, vx: PHYS.maxRun, vy: 0 };
  for (let i = 0; i < lag; i++) groundStep(g, 1 / 30, 1);
  while (g.vx > 0) groundStep(g, 1 / 30, 0);
  return (tall: number, width: number) => (g.x - (STAND_SIDE + ASSIST.landSide) * width) / 2;
}

test("a dark stop taken from the air holds: the toy's child on Easy comes down onto the dark rim's floor at a full run, inside his own stopping distance of the rim; he stands short of it, or at its lip, until its landing is lit, and does not go over it dark (R-165.580, GREEN; RED on 4f49571e0 and 7a580aefc; planted: noAirStop)", async () => {
  const { landed, unlit, rim, woke } = await lipToy(false, await slideInset(), true);
  assert.ok(landed && landed.inset > 0, `he came down on the rim's floor, inside its end (${JSON.stringify(landed)})`);
  assert.ok(woke !== undefined, 'his stop was taken at the toy rim');
  assert.deepEqual(unlit, [], `he did not go over ${rim} with its landing dark`);
});

test("no dark stop from the air (noAirStop, the plant): the toy's child on Easy comes down at a full run inside his stopping distance of the rim, his stop taken only on landing, and his late lift-off and the slide run him over it dark (RED)", async () => {
  const { landed, unlit, rim } = await lipToy(false, await slideInset(), true, true);
  assert.ok(landed && landed.inset > 0 && landed.inset < 15, `he came down on the rim's floor just inside its end, at his run (${JSON.stringify(landed)})`);
  assert.equal(unlit.length, 1, `he went over that rim dark (${JSON.stringify(unlit)})`);
  assert.ok(unlit[0].includes(rim!), `the toy rim (${unlit[0]})`);
});

test("the bot's own put-back (placeAt: a rescue, a room's put-back) starts the dark's rim watch again: a teleport is no crossing (dark.test's put-back toy; GREEN; planted: placeAt without RimWatch.put)", async () => {
  rollByNumber(DRAFT);
  const { firstTimer, FT_EXPERT } = await import('../../../tools/inspect/firsttimer.ts');
  let watched: unknown = 'not reached';
  firstTimer(DRAFT, 1, { ...FT_EXPERT, setting: 'normal' }, { cap: 20, onFrame(sim, b) {
    const bot = b as unknown as { rimWatch: { onPiece: unknown } | null | undefined; placeAt(x: number, y: number): void };
    if (watched !== 'not reached' || !bot.rimWatch || !bot.rimWatch.onPiece) return;
    bot.placeAt(sim.p.x, sim.p.y);
    watched = bot.rimWatch.onPiece;
  } });
  assert.equal(watched, null, "the bot's put-back started the watch again");
});

// One line for one lesson (ENG-DARKW box 2, the lead's ruling): the zone fallback (3.dark.fallback, dotTips zoneLine) waits while the
// stage's own teach of the same thing ahead (StageHint.teach, keyed in FIRST_OF) is unshown; once the teach has played the fallback is
// never said. 3-1's first dark box is 256 px ahead at his height, close by the zone loop's 420 px (proof/zbox-wip.txt), so without the
// wait the fallback came at 0.03 s and the kit's arrival teach after it: two lines for one lesson. The real engine, draft 3-1 roll 1, a
// dark teach planted 200 px ahead (the kit's own teach is not on this line yet): he walks to it; only the teach is said. And the control:
// with no teach on the stage the fallback is still said (the wait is for a teach, not a silence). On the dark's toy row (darkHarness.ts:
// World 3's manifest frozen, no kit tips), so the planted teach is the stage's only one when 3-1's build adds its own.
test("one line for one lesson: the dark's fallback waits while the stage's own teach of the dark ahead is unshown, so only the teach is said", async () => {
  rollByNumber(DRAFT);
  const { RealPlay } = await import('../realPlay.ts');
  const { generateAllLevels } = await import('../worldsData.ts');
  const { firstOf, ZONE_LINE } = await import('../dotTips.ts');
  const { onDarkToy } = await import('./darkHarness.ts');
  const still = 'Stand still. Glowworms wake for still sloths!';
  assert.equal(firstOf(still), 'dark');
  const darkSaid = (teach: boolean) => onDarkToy(() => {
    for (const k of [DRAFT, 'first-of']) localStorage.removeItem(`sloth_tips_${k}`);
    const r = new RealPlay(DRAFT, 1, { ...generateAllLevels().find((c) => c.id === DRAFT && !c.secret)!, unlocked: true });
    const hints = (r.e as unknown as { proto: { hints: Array<{ x: number; text: string; pad: string; keys: string; teach?: true }> } }).proto.hints;
    assert.ok(!hints.some((h) => firstOf(h.text) === 'dark'), "the draft's own hints teach no dark yet: the planted one is the only teach");
    const at = r.p.x + 200;
    if (teach) hints.push({ x: at, text: still, pad: still, keys: still, teach: true });
    for (let i = 0; i < 150 && r.p.x < at + 60; i++) r.frame({ right: true });
    assert.ok(r.p.x >= at, `he walked past the teach (x ${Math.round(r.p.x)})`);
    return r.said.filter((s) => firstOf(s.text) === 'dark').map((s) => `${s.t.toFixed(2)} s x ${Math.round(s.x)}: ${s.text}`);
  });
  const plain = await darkSaid(false);
  assert.equal(plain.length, 1, `no teach on the stage: the fallback is said once\n${plain.join('\n')}`);
  assert.match(plain[0], new RegExp(`${ZONE_LINE.darkStill.replace(/[?.]/g, '\\$&')}$`));
  const both = await darkSaid(true);
  assert.deepEqual(both.map((s) => s.replace(/^.*: /, '')), [still], `one line for one lesson, the teach's:\n${both.join('\n')}`);
});

/** R-165.601's give-ups (ENG-DARKW box 6): on 3-1 x40 the child on Easy gave up 3 dark stops whose light HAD woken (rolls 23, 24, 57:
 *  each a run-off rim landed on facing away; the step back, the turn and the stand woke the light 2.1-2.3 s in, lit his lead ~4.3 s in,
 *  and GLOW_GIVEUP (4 s from the stop's start) fired first). A woken light is waited for; the give-up is for a light that never wakes.
 *  On the toy row (onDarkToy), roll 23: the rim at x 876, y 5509 */
test("a dark stop's light that has WOKEN is waited for, never given up: the child on Easy toy roll 23 waits at the run-off rim at x 876, y 5509 until its light is lit, and goes over lit (GREEN; planted: noWokeWait)", () => onDarkToy(async () => {
  const { firstTimer, FT_CHILD_EASY } = await import('../../../tools/inspect/firsttimer.ts');
  const r = firstTimer(DRAFT, 23, { ...FT_CHILD_EASY, setting: 'easy' }, { cap: 130, dotSetting: true });
  assert.ok(r.dark, 'a dark record');
  assert.deepEqual(r.dark.gaveUp, []);
  assert.deepEqual(r.dark.unlit, []);
}));

/** the plant's live case, BY ITS SHAPE (R-165.637, ENG-BOTS31-b; D151): with the better down-tower bots (t-eng-bots31) the planted child
 *  on Easy no longer stops at roll 23's rim the way he did (he passes it lit; no child Easy roll 1-40 of the toy, cap 400, gives up any
 *  stop planted: the shape is gone from the rolls, not the skill). The shape hand-built in lipToy's way: on the draft's own engine his
 *  ground and his dark are set aside for the toy's (a floor, its right end a dark rim over a landing his height below and past it; the
 *  rim's light sleeps, an id no stage light has). He stands a body's height in from the rim facing it, his stop is taken there; the
 *  light WAKES inside the give-up's window but is lit his lead after it (R-165.601's case: woke 2.1-2.3 s in, lit ~4.3 s in, given up
 *  at 4 s). Where that window ends is the planted run's own: a first run with the light never woken gives the moment his give-up
 *  fires (FTRun.dark.gaveUp); the light then wakes half his lead (DARK_AHEAD.easy) before it. Planted (noWokeWait): the woken light is
 *  given up. Unplanted: he waits, and goes over lit */
async function wokeToy(noWokeWait: boolean, wakeIn: number | null) {
  rollByNumber(DRAFT);
  const { firstTimer, FT_CHILD_EASY } = await import('../../../tools/inspect/firsttimer.ts');
  const { RimWatch } = await import('./dark.ts');
  type Piece = { id: number; x: number; y: number; width: number };
  type Rim = { piece: Piece; dir: 1; x: number; y: number; light: { id: number; sleep: boolean } };
  type Bot = {
    e: { gameTime: number; glowWake: Map<number, number> };
    glowStop: { rim: unknown; since: number } | null; glowRims: unknown; rimWatch: unknown;
    prog: { pts: Array<{ x: number; y: number }>; cur: number }; placeAt(x: number, y: number): void; watchRims(): void;
  };
  let rim: Rim | undefined, since: number | undefined, woke: number | undefined;
  const r = firstTimer(DRAFT, 1, { ...FT_CHILD_EASY, setting: 'easy', noWokeWait }, { cap: 30, dotSetting: true, onFrame(sim, b) {
    const bot = b as unknown as Bot, p = sim.p;
    if (!rim) {
      const like = sim.platforms[0], tall = p.height, Y = p.y, id = Math.max(...sim.platforms.map((q) => q.id)) + 1;
      const floor = { ...like, id, x: p.x - tall, y: Y, width: tall * 5, type: 'solid' as const, broken: false };
      const end = floor.x + floor.width;
      const land = { ...like, id: id + 1, x: end + p.width, y: Y + tall, width: tall * 4, type: 'solid' as const, broken: false };
      sim.platforms.length = 0;
      sim.platforms.push(floor, land);
      const light = { x: land.x + land.width / 2, y: land.y - tall, r: tall * 2, sleep: true, id: Math.max(0, ...lightIds(sim.stage)) + 1 };
      rim = { piece: floor, dir: 1, x: end, y: Y, land: { x: land.x + p.width, y: land.y }, light, onto: land, drop: true } as unknown as Rim;
      bot.glowRims = [rim];
      bot.rimWatch = new RimWatch([rim as never]);
      bot.placeAt(end - tall, Y);
      Object.assign(p, { vx: 0, facing: rim.dir });
      bot.watchRims();
      const pts = bot.prog.pts, way = [floor.x, end - tall, end, land.x + p.width, land.x + land.width / 2]
        .map((x) => ({ ...pts[0], x, y: x > end ? land.y : Y }));
      pts.splice(0, pts.length, ...way);
      bot.prog.cur = 2;
      return;
    }
    const stop = bot.glowStop;
    if (since === undefined && stop && stop.rim === rim) since = stop.since;
    if (wakeIn !== null && since !== undefined && woke === undefined && bot.e.gameTime - since >= wakeIn) bot.e.glowWake.set(rim.light.id, woke = bot.e.gameTime);
  } });
  const mine = rim && `the rim at x ${rim.x}, y ${Math.round(rim.y)} `;
  const at = (g: string) => Number(/ at ([\d.]+) s$/.exec(g)?.[1]);
  const gave = (r.dark?.gaveUp ?? []).filter((g) => mine && g.startsWith(mine));
  return { since, woke, gave, giveUpIn: gave.length && since !== undefined ? at(gave[0]) - since : undefined,
    unlit: (r.dark?.unlit ?? []).filter((u) => mine && u.includes(mine.trim())), crossed: r.dark?.crossed ?? 0 };
}
/** the window's end, from the planted run's own give-up on a light that never wakes; the light then wakes half his lead before it */
let wokeWhen: Promise<number> | undefined;
function wokeWake() {
  return wokeWhen ??= (async () => {
    const { DARK_AHEAD } = await import('./dark.ts');
    const never = await wokeToy(true, null);
    assert.ok(never.since !== undefined, 'his stop was taken at the toy rim');
    assert.ok(never.giveUpIn !== undefined && never.giveUpIn > DARK_AHEAD.easy, `a sleeping light is given up (${JSON.stringify(never.gave)})`);
    return never.giveUpIn - DARK_AHEAD.easy / 2;
  })();
}

test("the give-up taken on a WOKEN light too (noWokeWait, the plant): on the toy rim (R-165.601's shape: the light woken inside the give-up's window, lit his lead after it) the child on Easy gives the woken light up (RED; R-165.637: was roll 23's rim at x 876, y 5509)", () => onDarkToy(async () => {
  const wake = await wokeWake();
  const r = await wokeToy(true, wake);
  assert.ok(r.woke !== undefined, `the light woke during his stop (${wake.toFixed(2)} s in)`);
  assert.equal(r.gave.length, 1, `the woken light was given up (${JSON.stringify(r.gave)})`);
  assert.ok(r.giveUpIn! > wake, `given up after it woke (${r.giveUpIn} s in, woke ${wake.toFixed(2)} s in)`);
}));

test("a woken light is waited for on the same toy rim: the child on Easy waits past the give-up's moment and goes over it lit (GREEN; planted: noWokeWait)", () => onDarkToy(async () => {
  const wake = await wokeWake();
  const r = await wokeToy(false, wake);
  assert.ok(r.woke !== undefined, `the light woke during his stop (${wake.toFixed(2)} s in)`);
  assert.deepEqual(r.gave, [], 'never given up');
  assert.ok(r.crossed >= 1, `he went over the rim (${r.crossed})`);
  assert.deepEqual(r.unlit, [], 'and went over it lit');
}));

/** THE HOP TOY, hand-built (ENG-31FIX 12-05, the lead's order; doubleToy's way, below): the jump hold where a JUMP is the press. On the
 *  draft's engine his ground and his dark are set aside for the toy's: a floor, its right end a hop rim over a 90 px gap, the landing
 *  level with it past the gap, its light asleep (an id no stage light has; it wakes the frame his stop is taken). The expert on
 *  Normal is stood 100 px in from the rim (past GLOW_NEAR 90, inside GLOW_JUMP 200), running at it at full speed, his thumb given a
 *  single toward it. TWO holds stand between that press and the dark: glowJump (the press judged by its distance) and jumpOver (the
 *  press flown as planned, R-165.597). Either alone holds him here; with BOTH not read he presses 100 px out and goes over the rim
 *  with its landing dark. So the plant that bites is the pair (noGlowJump + noJumpFlight); glowJump removed alone is green, and the
 *  test says so */
async function hopToy(flags: { noGlowJump?: boolean; noJumpFlight?: boolean }) {
  rollByNumber(DRAFT);
  const { firstTimer, FT_EXPERT } = await import('../../../tools/inspect/firsttimer.ts');
  const { RimWatch } = await import('./dark.ts');
  const { PHYS } = await import('../physics.ts');
  type Piece = { id: number; x: number; y: number; width: number };
  type Rim = { piece: Piece; dir: 1; x: number; y: number; light: { id: number; sleep: boolean } };
  type Bot = {
    e: { gameTime: number; glowWake: Map<number, number> }; jump: { x: number; kind: string } | null;
    glowStop: { rim: unknown } | null; glowRims: unknown; rimWatch: unknown;
    pending: { at: number; dir: 1; kind: 'single'; off: boolean; want: number } | null;
    prog: { pts: Array<{ x: number; y: number }>; cur: number }; placeAt(x: number, y: number): void; watchRims(): void;
  };
  const OUT = 100, GAP = 90, BACK = 500, LAND = 400;
  let rim: Rim | undefined, press: { x: number; kind: string } | undefined, stopAt: number | undefined, woke: number | undefined;
  const r = firstTimer(DRAFT, 1, { ...FT_EXPERT, setting: 'normal', ...flags } as never, { cap: 14, onFrame(sim, b) {
    const bot = b as unknown as Bot, p = sim.p;
    if (!rim) {
      if (sim.e.gameTime <= 0.5 || !p.grounded) return;
      const like = sim.platforms[0], Y = p.y, id = Math.max(...sim.platforms.map((q) => q.id)) + 1;
      const floor = { ...like, id, x: p.x - BACK, y: Y, width: BACK + OUT, type: 'solid' as const, broken: false };
      const land = { ...like, id: id + 1, x: floor.x + floor.width + GAP, y: Y, width: LAND, type: 'solid' as const, broken: false };
      sim.platforms.length = 0;
      sim.platforms.push(floor, land);
      const light = { x: land.x + 60, y: land.y - p.height, r: p.height * 4, sleep: true, id: Math.max(0, ...lightIds(sim.stage)) + 1 };
      rim = { piece: floor, dir: 1, x: floor.x + floor.width, y: Y, land: { x: land.x + 30, y: land.y }, light, onto: land, drop: false } as unknown as Rim;
      bot.glowRims = [rim];
      bot.rimWatch = new RimWatch([rim as never]);
      bot.placeAt(rim.x - OUT, Y);
      Object.assign(p, { vx: PHYS.maxRun, facing: 1 });
      bot.watchRims();
      const pts = bot.prog.pts, way = [floor.x, rim.x - OUT, rim.x, land.x + 30, land.x + 300].map((x) => ({ ...pts[0], x, y: Y }));
      pts.splice(0, pts.length, ...way);
      bot.prog.cur = 2;
      // (his thumb's single toward the rim, pressed on the next frame through startJump and his own draws)
      bot.pending = { at: 0, dir: 1, kind: 'single', off: false, want: 0 };
      return;
    }
    if (!press && bot.jump) press = { x: bot.jump.x, kind: bot.jump.kind };
    const stop = bot.glowStop;
    if (stop && stop.rim === rim && p.grounded && woke === undefined) {
      stopAt = Math.round(rim.x - p.x);
      bot.e.glowWake.set(rim.light.id, woke = bot.e.gameTime);
    }
  } });
  return { rim: rim && `the rim at x ${rim.x}`, press: press && { out: Math.round((rim?.x ?? 0) - press.x), kind: press.kind }, stopAt, unlit: r.dark?.unlit ?? [], crossed: r.dark?.crossed ?? 0 };
}

test("the hop toy: the expert, running at a hop rim 100 px out with a jump on his thumb and its landing dark, stops before the press and goes over lit (GREEN; and with EITHER jump hold alone, glowJump or the planned flight)", () => onDarkToy(async () => {
  const lines: string[] = [];
  for (const [name, flags] of [['as he is', {}], ['glowJump not read', { noGlowJump: true }], ['the planned flight not read', { noJumpFlight: true }]] as const) {
    const o = await hopToy(flags);
    lines.push(`${name}: stop ${o.stopAt} px out, press ${o.press?.out} px out, over ${o.crossed}, dark ${o.unlit.length}`);
    assert.ok(o.rim, `${name}: the toy rim was laid`);
    assert.ok(o.stopAt !== undefined && o.stopAt >= 80, `${name}: his stop was taken before the press, on the run in (${o.stopAt} px out)`);
    assert.ok(o.crossed >= 1, `${name}: he went over the rim (${o.crossed})`);
    assert.deepEqual(o.unlit, [], `${name}: over the rim with its landing dark`);
  }
  console.log(`HOP TOY counts: 3 runs, 0 over dark\n  ${lines.join('\n  ')}`);
}));

test("both jump holds not read (noGlowJump + noJumpFlight, the plant): the expert's jump, pressed 100 px from the dark hop rim, carries him over it dark (RED)", () => onDarkToy(async () => {
  const o = await hopToy({ noGlowJump: true, noJumpFlight: true });
  assert.ok(o.press, 'the planted press happened');
  assert.equal(o.press.out, 100, 'pressed 100 px from the rim, inside GLOW_JUMP');
  assert.equal(o.stopAt, undefined, 'no stop was taken');
  assert.ok(o.unlit.length >= 1, `over the rim with its landing dark (${JSON.stringify(o.unlit)})`);
  console.log(`HOP TOY counts: planted, press ${o.press.out} px out, over ${o.crossed}, dark ${o.unlit.length}`);
}));

/** R-165.597 (ENG-DARKW box 3's trace, middle Easy 13 on f6c18672): a DOUBLE pressed 208 px out from a dark rim, past GLOW_JUMP (200),
 *  his second press made: the pair carried him over the rim at the left end of its piece and down 281 px into the dark, unlit. glowJump
 *  judged the press by its distance alone. The SHAPE hand-built (lipToy's way): on the draft's engine his ground and his dark are set
 *  aside for the toy's: a floor 446 px long, its left end a dark rim over a landing 281 px below and past it; the rim's light sleeps (an
 *  id no stage light has) and wakes the frame his stop is taken. The middle on Easy is stood 208 px in from the rim, running at it at
 *  full speed, and his thumb is given a double toward it (pending: the press comes through startJump and all his own draws). The press
 *  planted (x from the rim, kind, its second press) and the run's dark verdict (FTRun.dark: litAhead over the toy rim's crossings) */
async function doubleToy(noJumpFlight: boolean) {
  rollByNumber(DRAFT);
  const { firstTimer } = await import('../../../tools/inspect/firsttimer.ts');
  const { CAST_BOTS } = await import('../../../tools/inspect/castBots.ts');
  const { RimWatch } = await import('./dark.ts');
  const { PHYS } = await import('../physics.ts');
  type Piece = { id: number; x: number; y: number; width: number };
  type Rim = { piece: Piece; dir: -1; x: number; y: number; light: { id: number; sleep: boolean } };
  type Jump = { x: number; kind: string; d2: number; pressed2: boolean };
  type Bot = {
    e: { gameTime: number; glowWake: Map<number, number> }; t: number; jump: Jump | null;
    glowStop: { rim: unknown } | null; glowRims: unknown; rimWatch: unknown;
    pending: { at: number; dir: -1; kind: 'double'; off: boolean; want: number } | null;
    prog: { pts: Array<{ x: number; y: number }>; cur: number }; placeAt(x: number, y: number): void; watchRims(): void;
  };
  const OUT = 208, DROP = 281, LONG = 446;
  let rim: Rim | undefined, press: Jump | undefined, stopAt: number | undefined, woke: number | undefined, airAt: number | undefined;
  const r = firstTimer(DRAFT, 1, { ...CAST_BOTS.middle.easy!, noJumpFlight } as never, { cap: 20, dotSetting: true, onFrame(sim, b) {
    const bot = b as unknown as Bot, p = sim.p;
    if (!rim) {
      if (sim.e.gameTime <= 0.5 || !p.grounded) return;
      const like = sim.platforms[0], Y = p.y, id = Math.max(...sim.platforms.map((q) => q.id)) + 1;
      const floor = { ...like, id, x: p.x - OUT, y: Y, width: LONG, type: 'solid' as const, broken: false };
      const land = { ...like, id: id + 1, x: floor.x - p.width - 400, y: Y + DROP, width: 400, type: 'solid' as const, broken: false };
      sim.platforms.length = 0;
      sim.platforms.push(floor, land);
      const light = { x: land.x + land.width / 2, y: land.y - p.height, r: p.height * 4, sleep: true, id: Math.max(0, ...lightIds(sim.stage)) + 1 };
      rim = { piece: floor, dir: -1, x: floor.x, y: Y, land: { x: floor.x - p.width, y: land.y }, light, onto: land, drop: true } as unknown as Rim;
      bot.glowRims = [rim];
      bot.rimWatch = new RimWatch([rim as never]);
      bot.placeAt(floor.x + OUT, Y);
      Object.assign(p, { vx: -PHYS.maxRun, facing: -1 });
      bot.watchRims();
      const pts = bot.prog.pts, way = [floor.x + LONG, floor.x + OUT, floor.x, land.x + land.width - p.width, land.x + land.width / 2]
        .map((x) => ({ ...pts[0], x, y: x >= floor.x ? Y : land.y }));
      pts.splice(0, pts.length, ...way);
      bot.prog.cur = 2;
      // (his thumb's double toward the rim, pressed on the next frame through startJump and his own draws)
      bot.pending = { at: 0, dir: -1, kind: 'double', off: false, want: 0 };
      return;
    }
    if (!press && bot.jump) press = { ...bot.jump };
    if (press && bot.jump && bot.jump.pressed2) press.pressed2 = true;
    const stop = bot.glowStop;
    // (the stop on the ground at the toy rim wakes its light; a stop from the air (glowWait's overStop) is named, not woken)
    if (stop && stop.rim === rim && p.grounded && woke === undefined) {
      stopAt = (p.x - rim.x) * rim.dir * -1;
      bot.e.glowWake.set(rim.light.id, woke = bot.e.gameTime);
    }
    if (stop && stop.rim === rim && !p.grounded && airAt === undefined) airAt = Math.round((p.x - rim.x) * rim.dir * -1);
  } });
  return {
    press: press && { out: Math.round((press.x - (rim?.x ?? 0)) * -(rim?.dir ?? -1)), kind: press.kind, second: press.pressed2 },
    stopAt, airAt, woke, unlit: r.dark?.unlit ?? [], crossed: r.dark?.crossed ?? 0, rim: rim && `the rim at x ${rim.x}, y ${Math.round(rim.y)}`,
  };
}

test("a DOUBLE pressed past GLOW_JUMP toward a dark rim is judged by its planned flight: the middle on Easy, 208 px from the rim, his double planted, stops until the landing is lit and goes over lit (GREEN; planted: noJumpFlight)", async () => {
  const o = await doubleToy(false);
  assert.ok(o.rim, `the toy rim was laid (${JSON.stringify(o)})`);
  assert.ok(o.stopAt !== undefined && o.stopAt >= 200, `his stop was taken at the press, past GLOW_JUMP (${o.stopAt} px out)`);
  assert.ok(o.crossed >= 1, `he went over the rim (${o.crossed})`);
  assert.deepEqual(o.unlit, []);
});

test("the planned flight not read (noJumpFlight, the plant): the middle on Easy's double, pressed 208 px from the dark rim, carries him over it dark (RED)", async () => {
  const o = await doubleToy(true);
  assert.ok(o.press, 'the planted press happened');
  assert.equal(o.press.out, 208, 'pressed 208 px from the rim, past GLOW_JUMP');
  assert.equal(o.press.kind, 'double');
  assert.ok(o.press.second, 'his second press was made');
  assert.ok(o.unlit.length >= 1, `over the rim with its landing dark (${JSON.stringify(o.unlit)})`);
});
