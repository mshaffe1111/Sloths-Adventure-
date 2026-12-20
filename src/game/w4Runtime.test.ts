/**
 * World 4's pieces in the real engine (realPlay.ts): each module's own comments say what it does (rockfall, patience, waterfalls,
 * w4Kit, capuchin, eaglet, w4Play), and these check the running game does it, on the stages themselves (layout roll 1).
 * Also: Dot explains each new thing before it is met (a laid hint, or the kit's own lesson as the game says it), and the flags keep
 * him where they should.
 */
import { forgetSent } from './tipMemory.ts';
import { RealPlay, DT, withFixtureConfig } from './realPlay.ts';
import { generateAllLevels } from './worldsData.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { FROND_TOY, frondToyLayout, frondToyPatience } from './direct/frondHarness.ts';
import { FALLS_TOY, fallsToyLayout, fallsToyW4 } from './direct/fallsHarness.ts';
import { KNOT_TOY, knotToyLayout, knotToyW4 } from './direct/knotToyHarness.ts';
import { VEILED_LOOKOUT_TOY, veiledLookoutToyLayout, veiledLookoutToyW4 } from './direct/veiledLookoutHarness.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { rockAt } from './rockfall.ts';
import { FALLS, surgeFlow } from './waterfalls.ts';
import { DOT_HELP, knotSpotX, underKnot, type DotKnot } from './w4Kit.ts';
import { holdable, netGrab, stillOnNet, type Net } from './net.ts';
import { goTo } from '../../tools/inspect/netBot.ts';
import { CAP } from './capuchin.ts';
import { PATIENCE } from './patience.ts';
import { zoneState } from './zones.ts';
import type { Platform } from './types.ts';
import type { ProtoExtras } from './protoStage.ts';
import { mossAt, mossFlagRide, mossS, mossValley, type MossPath, type MossRide } from './mossSlide.ts';
import { MOSS_TOY } from './direct/mossHarness.ts';
import type { DirectLayout } from './direct/lay.ts';

type W4 = Record<string, any>;
const w4Of = (sim: RealPlay): W4 => sim.w4!.w4;
/**
 * the first World 4 stage (4-1 .. 4-9, seed 1) whose running game has what a test is about, found by the property, never by its id (the
 * old 4-3's falls, boulder and thief were pinned by id; 4-3 became the direct level 'Not in a Hurry', DIRECT-43, the lead's ruling 12-15).
 * Throws when no stage has it, so a test never passes on nothing
 */
const W4_IDS = ['4-1', '4-2', '4-3', '4-4', '4-5', '4-6', '4-7', '4-8', '4-9'];
function w4With(what: string, has: (sim: RealPlay, w4: W4) => boolean): RealPlay {
  for (const id of W4_IDS) {
    const sim = new RealPlay(id, 1);
    const w4 = sim.w4?.w4;
    if (w4 && has(sim, w4)) return sim;
  }
  throw new Error(`no World 4 stage has ${what}`);
}
/**
 * The same, for a piece no shipped stage may lay any more (ENG-47DRAW: the old 4-9 was the last to lay Dot's vine knot and a boulder over a
 * floor; the new 4-9, a spire, lays neither): the first World 4 stage that has it, else the knot toy (4-39, direct/knotToyHarness.ts), built
 * as the game builds it inside the fixture config, as onFallsToy does; `body` runs on it. Throws only if neither has it
 */
function onW4With(what: string, has: (sim: RealPlay, w4: W4) => boolean, body: (sim: RealPlay) => void): void {
  for (const id of W4_IDS) {
    const sim = new RealPlay(id, 1);
    const w4 = sim.w4?.w4;
    if (w4 && has(sim, w4)) return body(sim);
  }
  let found = false;
  DIRECT_LEVELS[KNOT_TOY] = { id: KNOT_TOY, layouts: [{ normal: knotToyLayout('normal'), easy: knotToyLayout('easy') }], w4: knotToyW4 };
  try {
    withFixtureConfig(threadFixtureLevel(KNOT_TOY), () => {
      const sim = new RealPlay(KNOT_TOY, 1);
      const w4 = sim.w4?.w4;
      if (w4 && has(sim, w4)) { found = true; body(sim); }
    });
  } finally { delete DIRECT_LEVELS[KNOT_TOY]; }
  if (!found) throw new Error(`no World 4 stage and not the knot toy has ${what}`);
}
/**
 * THE FALLS TOY (4-35, direct/fallsHarness.ts, ENG-43A-toys 5008aae64): the old 4-3's plugged fall with its pool, its plain pouring fall,
 * its surge and its thief, which no World 4 stage lays any more (the lead's ruling 12-15: the engine line's toy rows prove them). Built as
 * the game builds it (the registry with its own falls pieces) inside the fixture config, as fallsToy.test.ts does; `fallsToy` checks the
 * piece is there, so a test never passes on nothing
 */
const onFallsToy = (f: () => void) => {
  DIRECT_LEVELS[FALLS_TOY] = { id: FALLS_TOY, layouts: [{ normal: fallsToyLayout('normal'), easy: fallsToyLayout('easy') }], w4: fallsToyW4 };
  try { withFixtureConfig(threadFixtureLevel(FALLS_TOY), f); } finally { delete DIRECT_LEVELS[FALLS_TOY]; }
};
function fallsToy(what: string, has: (w4: W4) => boolean): RealPlay {
  const sim = new RealPlay(FALLS_TOY, 1);
  assert.ok(sim.w4?.w4 && has(sim.w4.w4), `the falls toy ${FALLS_TOY} has ${what}`);
  return sim;
}
type Fall = { id: number; veil?: boolean; surge?: unknown; plug?: { platformId: number; atX: number } };
/** the platform whose top is at y under x */
const floorAt = (sim: RealPlay, x: number, y: number, reach = 8): Platform | undefined =>
  sim.platforms.find((q) => !q.broken && x >= q.x - 8 && x <= q.x + q.width + 8 && Math.abs(q.y - y) <= reach);
/** the next moment after t when a rhythm (period `z.period`, phase at time t: `sz`) starts `phase` */
const nextPhase = (z: { period: number }, t: number, phase: string, sz: (t: number) => string) => {
  let prev = sz(t);
  for (let k = 1; k < z.period * 60 + 60; k++) {
    const u = t + k / 60;
    const cur = sz(u);
    if (cur === phase && prev !== phase) return u;
    prev = cur;
  }
  throw new Error(`no ${phase} after ${t}`);
};

test('rocks (4-1): standing where one lands, the falling rock hurts him once a fall; a step aside, never', () => {
  for (const aside of [false, true]) {
    const sim = new RealPlay('4-1', 1);
    sim.safe = false;
    const r = w4Of(sim).rocks[0];
    const ledge = floorAt(sim, r.x, r.land)!;
    assert.ok(ledge, 'the rock lands on a ledge');
    const x = aside ? (r.x + 120 <= ledge.x + ledge.width ? r.x + 120 : r.x - 120) : r.x;
    // just before its warning starts
    sim.t = nextPhase({ period: r.every }, 0, 'warn', (t) => rockAt(r, t).phase) - 0.1;
    sim.stand(x, ledge.y);
    const hp = sim.p.hp;
    sim.wait(r.every * 0.98);
    assert.equal(hp - sim.p.hp, aside ? 0 : 1, aside ? 'beside the rock' : 'under the rock');
  }
});

// (on its own toy, direct/frondHarness.ts 4-34: 4-1 is a direct level with no frond now; the frond's runtime is the same. ENG-43A job 2)
test('the frond (its toy): standing still on its spot unrolls the bridge; leaving half way just stops it, and the rest finishes it', () => {
  DIRECT_LEVELS[FROND_TOY] = { id: FROND_TOY, layouts: [{ normal: frondToyLayout('normal'), easy: frondToyLayout('easy') }], patience: frondToyPatience };
  try {
    withFixtureConfig(threadFixtureLevel(FROND_TOY), () => frondOnItsSpot(new RealPlay(FROND_TOY, 1)));
  } finally {
    delete DIRECT_LEVELS[FROND_TOY];
  }
});

function frondOnItsSpot(sim: RealPlay) {
  const s = w4Of(sim).patience.find((q: { kind: string }) => q.kind === 'frond');
  const bridge = sim.platforms.find((q) => q.id === s.platformId)!;
  const spot = floorAt(sim, (s.x0 + s.x1) / 2, s.y, PATIENCE.reach)!;
  const mid = (s.x0 + s.x1) / 2;
  assert.ok(bridge.broken, 'the bridge is not there to begin with');
  sim.stand(mid, spot.y);
  sim.wait(PATIENCE.settle + s.fill / 2);
  assert.ok(bridge.broken, 'half way: not yet');
  for (let f = 0; f < 15; f++) sim.frame({ left: s.dir === 1, right: s.dir !== 1 });
  sim.stand(mid, spot.y);
  sim.wait(PATIENCE.settle + s.fill / 2 + 0.3);
  assert.ok(!bridge.broken, 'the rest of the wait unrolled it');
  // and he can walk out onto it
  for (let f = 0; f < 40 && sim.standingOn !== bridge.id; f++) sim.frame(s.dir === 1 ? { right: true } : { left: true });
  assert.equal(sim.standingOn, bridge.id);
}

test('a plugged fall: sliding the boulder into its channel dries the fall, and its pool drains so the log sinks', () => onFallsToy(() => {
  const fedByPlug = (w4: W4) => (w4.pools ?? []).find((p: { fedBy: number }) => (w4.falls ?? []).some((f: Fall) => f.id === p.fedBy && f.plug));
  const sim = fallsToy('a pool fed by a plugged fall', (w4) => !!fedByPlug(w4));
  const w4 = w4Of(sim);
  const pool = fedByPlug(w4);
  const fi = w4.falls.findIndex((w: { id: number }) => w.id === pool.fedBy);
  const fall = w4.falls[fi];
  const boulder = sim.platforms.find((q) => q.id === fall.plug.platformId)!;
  const log = sim.platforms.find((q) => q.id === pool.platformId)!;
  sim.wait(0.5);
  assert.ok(sim.w4!.flow[fi] > 0.9 && Math.abs(log.y - pool.fullY) < 1, 'pouring, the log high');
  const dir = fall.plug.atX > boulder.x ? 1 : -1;
  sim.stand(dir > 0 ? boulder.x - 40 : boulder.x + boulder.width + 40, boulder.y + boulder.height);
  for (let f = 0; f < 600 && (dir > 0 ? boulder.x < fall.plug.atX - 2 : boulder.x > fall.plug.atX + 2); f++) sim.frame(dir > 0 ? { right: true } : { left: true });
  assert.ok(dir > 0 ? boulder.x >= fall.plug.atX - 2 : boulder.x <= fall.plug.atX + 2, 'the boulder reached its slot');
  sim.wait(FALLS.dry + 0.2);
  assert.ok(sim.w4!.flow[fi] <= FALLS.trickle, `the fall dried (${sim.w4!.flow[fi]})`);
  sim.wait(FALLS.drain + 0.2);
  assert.ok(Math.abs(log.y - pool.emptyY) < 1, `the log sank (${log.y})`);
}));

test('pouring water: it pushes him down in the air and folds the leaf; out of it, the leaf opens', () => onFallsToy(() => {
  const sim = fallsToy('a plain pouring fall', (w4) => (w4.falls ?? []).some((w: Fall) => !w.veil && !w.surge));
  const w4 = w4Of(sim);
  const fi = w4.falls.findIndex((w: { veil?: boolean; surge?: unknown }) => !w.veil && !w.surge);
  const w = w4.falls[fi];
  // a spot in the open air at height y over x (nothing to land on in the next 120 px)
  const air = (x: number) => {
    for (let y = w.top + 80; y < w.bottom - 40; y += 10) if (!sim.platforms.some((q) => x > q.x - 30 && x < q.x + q.width + 30 && q.y > y - 70 && q.y < y + 120)) return y;
    throw new Error(`no open air at ${x}`);
  };
  const fallFor = (x: number) => {
    // (the leaf as a thumb opens it: a flick, then the thumb kept on the glass (realPlay.ts jumpHold); no air jump left, so the flick
    //  starts the hold and nothing else)
    sim.fly(x, air(x), 0, 60, 0);
    sim.frame({ jump: true, press: true });
    const vy = sim.p.vy;
    let leaf = false;
    for (let f = 0; f < 5; f++) {
      sim.frame({ jump: true });
      leaf ||= sim.e.glide.on;
    }
    return { vy, leaf };
  };
  const inside = fallFor(w.x + w.width / 2);
  const outside = fallFor(w.x - 160);
  assert.ok(inside.vy > outside.vy + FALLS.push * DT * 0.9, `pushed down: ${Math.round(inside.vy)} against ${Math.round(outside.vy)}`);
  assert.ok(!inside.leaf && outside.leaf, 'the leaf folds in the water and opens out of it');
}));

test('a surging fall pours and goes quiet on its own beat, in the running game', () => onFallsToy(() => {
  const sim = fallsToy('a surging fall with no plug', (w4) => (w4.falls ?? []).some((w: Fall) => w.surge && !w.plug));
  const w4 = w4Of(sim);
  const fi = w4.falls.findIndex((w: { surge?: unknown; plug?: unknown }) => w.surge && !w.plug);
  const w = w4.falls[fi];
  let quiet = 0, pour = 0;
  for (let f = 0; f < 30 * 20; f++) {
    sim.frame();
    assert.ok(Math.abs(sim.w4!.flow[fi] - surgeFlow(w.surge, sim.t - DT)) < 0.05 || Math.abs(sim.w4!.flow[fi] - surgeFlow(w.surge, sim.t)) < 0.05);
    if (sim.w4!.flow[fi] <= FALLS.trickle) quiet++;
    else pour++;
  }
  assert.ok(quiet > 30 && pour > 30, `both: quiet ${quiet}, pouring ${pour} frames`);
}));

// (found by the property: the old 4-4's knots were pinned by id; 4-4 became the direct level 'Both Hands', DIRECT-44, 12-15. The knot
//  that RELEASES A VINE: 4-5's knots free nets (DIRECT-45; REL-45), their own tests are netKnotRow's. And one he can walk straight
//  through: its floor runs on past it (REL-48: the old 4-8 laid the first, then 4-8 went direct without knots; 4-9's first ends at a wall,
//  where walking on stops him under it)
const throughKnot = (sim: RealPlay, q: DotKnot) => q.releases.kind === 'vine' && !q.mesh && sim.platforms.some((p) => !p.broken
  && Math.abs(p.y - q.ground) <= DOT_HELP.reach && p.x <= q.x0 - 80 && p.x + p.width >= q.x1 + 300);
test('Dot\'s knot: standing still under it, she flies up and picks it, and the vine drops; passing by does not', () => {
  onW4With('a knot of Dot\'s that frees a vine, on a floor running on past it', (s, w4) => (w4.knots ?? []).some((q: DotKnot) => throughKnot(s, q)), (sim) => {
  const ki = (w4Of(sim).knots as DotKnot[]).findIndex((q) => throughKnot(sim, q));
  const k = w4Of(sim).knots[ki];
  const v = sim.vines.find((q) => q.id === k.releases.id)!;
  const tied = v.bottomY;
  const ground = floorAt(sim, (k.x0 + k.x1) / 2, k.ground, DOT_HELP.reach)!;
  // walking straight through the spot
  sim.stand(k.x0 - 80, ground.y);
  for (let f = 0; f < 40; f++) sim.frame({ right: true });
  sim.wait(0.2);
  assert.equal(sim.w4!.knots[ki].phase, 'tied', 'passing by');
  sim.stand((k.x0 + k.x1) / 2, ground.y);
  sim.wait(DOT_HELP.ask + DOT_HELP.fly + DOT_HELP.pick + 1.2);
  assert.equal(sim.w4!.knots[ki].phase, 'free');
  assert.ok(v.bottomY > tied + 100, `the vine came down (${tied} to ${v.bottomY})`);
  assert.ok(sim.said.some((s) => /tied up|knot/i.test(s.text)), 'Dot says so');
  });
});

test('the thief: it takes the petal when he comes near, drops it when he catches it at a post, and then the petal is his', () => onFallsToy(() => {
  const sim = fallsToy('a thief', (w4) => (w4.monkeys ?? []).some((m: { job: string }) => m.job === 'thief'));
  const w4 = w4Of(sim);
  const i = w4.monkeys.findIndex((m: { job: string }) => m.job === 'thief');
  const m = w4.monkeys[i];
  const petal = sim.collectibles.find((c) => c.id === m.petalId)!;
  const s = () => sim.w4!.monkeys[i];
  const home = floorAt(sim, m.x, m.y, 30) ?? floorAt(sim, m.x - 100, m.y, 30)!;
  sim.stand(m.x - CAP.snatch + 30, home.y);
  sim.frame();
  assert.ok(petal.collected && s().carrying, 'it grabbed the petal');
  // to the post it runs to: wait there for it
  for (let f = 0; f < 300 && s().mode !== 'tease'; f++) sim.frame();
  assert.equal(s().mode, 'tease');
  const post = { x: s().x, y: s().y };
  const at = floorAt(sim, post.x - 20, post.y, 30)!;
  assert.ok(at, 'the post is on ground');
  const before = sim.p.fruitsCollected;
  sim.stand(post.x - 20, at.y);
  sim.frame();
  // (it drops the petal right at him, so he has it at once)
  assert.ok(!s().carrying && s().mode === 'dropped', 'caught: it dropped the petal');
  assert.ok(petal.collected && sim.p.fruitsCollected === before + 1, 'and the petal is his');
}));

// (the veiled lookout on its own toy, 4-56, ENG-45A job 4: a piece's test never depends on a level laying it; the old 4-5 was the only one,
//  until 4-5 went direct without it, DIRECT-45 12-17)
const onLookoutToy = <R,>(fn: () => R): R => {
  DIRECT_LEVELS[VEILED_LOOKOUT_TOY] = { id: VEILED_LOOKOUT_TOY, layouts: [{ normal: veiledLookoutToyLayout('normal'), easy: veiledLookoutToyLayout('easy') }], w4Extras: veiledLookoutToyW4 };
  try {
    return withFixtureConfig(threadFixtureLevel(VEILED_LOOKOUT_TOY), fn);
  } finally {
    delete DIRECT_LEVELS[VEILED_LOOKOUT_TOY];
  }
};
test('a lookout (toy 4-56): seen in the open it stares, then screeches and calls her; behind a curtain of water it sees nothing', () => {
  const look = (hide: boolean) => onLookoutToy(() => {
    const sim = new RealPlay(VEILED_LOOKOUT_TOY, 1);
    const w4 = w4Of(sim);
    const i = w4.monkeys.findIndex((m: { job: string }) => m.job === 'lookout');
    const m = w4.monkeys[i];
    const veil = w4.falls.find((w: { veil?: boolean; x: number; width: number }) => w.veil && w.x + w.width / 2 >= m.x0 && w.x + w.width / 2 <= m.x1);
    const x = hide ? veil.x + veil.width / 2 : m.x0 + 30;
    const fl = floorAt(sim, x, 580, 200)!;
    sim.stand(x, fl.y);
    sim.wait(CAP.stare + 0.5);
    return sim.w4!.monkeys[i];
  });
  assert.ok(look(false).cool > 0, 'out in the open: it screeched');
  const hidden = look(true);
  assert.ok(hidden.cool === 0 && hidden.mode === 'sit', 'behind the water: nothing');
});

test('a guard (4-8): on its feet it will not let him by; once a gust knocks it over he walks past', () => {
  const sim = new RealPlay('4-8', 1);
  const w4 = w4Of(sim);
  const i = w4.monkeys.findIndex((m: { job: string }) => m.job === 'guard');
  const m = w4.monkeys[i];
  const ledge = floorAt(sim, m.x, m.y)!;
  const zone = sim.stage.zones!.find((z) => z.kind === 'wind' && m.x >= z.x0 && m.x <= z.x1 && m.y >= z.top && m.y <= z.bottom)!;
  assert.ok(zone, 'a gust lane blows across the guard');
  const phase = (t: number) => zoneState(zone, t).phase;
  // calm: walk at it from the left
  sim.t = nextPhase(zone, 0, 'idle', phase);
  const from = Math.max(ledge.x + 12, m.x0 - 60);
  const walkPast = () => {
    sim.stand(from, ledge.y);
    for (let f = 0; f < 75; f++) sim.frame({ right: true });
    return sim.p.x > m.x1 + 30;
  };
  assert.ok(!walkPast(), 'blocked while it stands');
  // wait for the gust to knock it over (standing still), then go
  for (let f = 0; f < 30 * 12 && sim.w4!.monkeys[i].mode !== 'blown'; f++) sim.frame();
  assert.equal(sim.w4!.monkeys[i].mode, 'blown');
  sim.t = nextPhase(zone, sim.t, 'idle', phase);
  assert.ok(walkPast(), 'past it once it is down');
});

test('the chimes (4-2): they ring while the gust warns and Dot says what they mean; the gust then pushes him in the air', () => {
  localStorage.clear();
  const sim = new RealPlay('4-2', 1);
  const ch = w4Of(sim).chimes[0];
  const z = sim.stage.zones![ch.zone];
  const phase = (t: number) => zoneState(z, t).phase;
  sim.t = nextPhase(z, 0, 'warn', phase);
  const fl = floorAt(sim, ch.x, ch.y)!;
  sim.stand(ch.x, fl.y);
  sim.frame();
  assert.ok(sim.said.some((s) => /chimes/i.test(s.text)), 'Dot explains the chimes as they ring');
  const drift = (t: number) => {
    sim.t = t;
    sim.fly((z.x0 + z.x1) / 2, (z.top + z.bottom) / 2, 0, 0);
    sim.frame();
    return sim.p.x - (z.x0 + z.x1) / 2;
  };
  const gust = drift(nextPhase(z, 0, 'active', phase) + 0.6);
  const calm = drift(nextPhase(z, 0, 'idle', phase) + 0.2);
  assert.ok(Math.abs(calm) < 0.5 && Math.sign(gust) === z.dir && Math.abs(gust) > z.force * DT * 0.8, `gust ${gust}, calm ${calm}`);
});

/** where Pokey meets each kind of World 4 piece first, and the words of the hint that must come before it */
const PIECES: Array<{ what: string; words: RegExp; at: (w4: W4, st: RealPlay['stage']) => Array<{ x: number; y: number }> }> = [
  { what: 'rocks', words: /rock/i, at: (w) => (w.rocks ?? []).map((r: any) => ({ x: r.x, y: r.air ? r.top : r.land })) },
  { what: 'the frond', words: /fern/i, at: (w) => (w.patience ?? []).filter((s: any) => s.kind === 'frond').map((s: any) => ({ x: s.x0, y: s.y })) },
  { what: 'the mist', words: /mist/i, at: (w) => (w.patience ?? []).filter((s: any) => s.kind === 'mist').map((s: any) => ({ x: s.x0, y: s.y })) },
  { what: 'pouring water', words: /water|fall/i, at: (w) => (w.falls ?? []).map((f: any) => ({ x: f.x, y: f.bottom })) },
  { what: 'knots', words: /tied|knot/i, at: (w) => (w.knots ?? []).map((k: any) => ({ x: k.x0, y: k.ground })) },
  { what: 'monkeys', words: /monkey|lookout|guard|capuchin/i, at: (w) => (w.monkeys ?? []).map((m: any) => ({ x: m.job === 'lookout' ? m.x0 : m.x, y: m.y })) },
  // (he glides into warm air from the side, at about the middle of its height)
  { what: 'warm air', words: /warm air/i, at: (w) => (w.updrafts ?? []).map((u: any) => ({ x: u.x0, y: (u.top + u.bottom) / 2 })) },
  { what: 'chimes', words: /chime|wind/i, at: (w) => (w.chimes ?? []).map((c: any) => ({ x: c.x, y: c.y })) },
];

/**
 * RIDE THE NET TO A KNOT ON IT, as a player does (ENG-45B): a knot whose spot is on a net's mesh (DotKnot.mesh) is taught by the kit itself,
 * said only while he is under it on the net (w4Play.ts knotTeach, 'w4:knotNet'), so a walker stood on floors never hears it. He is stood on
 * the floor he takes that net from (the one under its spot he can grab it from, nearest the spot), takes it, climbs to the knot's spot
 * (its middle x, his feet at its ground: netBot.ts goTo, the bots' own way there) and hangs still. Returns once he is there and still.
 */
function rideToKnot(r: RealPlay, k: DotKnot) {
  const nets = (r.e as unknown as { nets?: Net[] }).nets ?? [];
  const to = { x: knotSpotX(k), feet: k.ground, mesh: true };
  const n = nets.find((q) => !q.off && holdable(q, to.x, to.feet));
  assert.ok(n, `the knot at (${to.x}, ${to.feet}) is on no net he can hold`);
  const gx = (q: Platform) => Math.max(n.x0, q.x + 12, Math.min(n.x1, q.x + q.width - 12, to.x));
  const floor = r.platforms
    .filter((q) => !q.broken && q.y >= to.feet && q.x < n.x1 && q.x + q.width > n.x0 && netGrab([n], gx(q), q.y))
    .sort((a, b) => a.y - b.y)[0];
  assert.ok(floor, `no floor to take the net under the knot at (${to.x}, ${to.feet}) from`);
  r.stand(gx(floor), floor.y);
  r.frame();
  let there = false;
  for (let i = 0; i < 30 * 20 && !there; i++) {
    const step = goTo(r, nets, to);
    there = !!step?.wait && r.p.netId !== undefined;
    r.frame(step?.pad ?? {});
  }
  for (let i = 0; i < 30 * 2 && !stillOnNet(r.p); i++) r.frame();
  assert.ok(there && r.p.netId !== undefined && underKnot(k, r.p.x, r.p.y) && stillOnNet(r.p),
    `he did not hang still on the net under the knot at (${to.x}, ${to.feet}) (at ${Math.round(r.p.x)}, ${Math.round(r.p.y)}, net ${r.p.netId})`);
}

/** every World 4 stage the game lists (never by id: a stage added, rebuilt or retired is read as it is) */
const W4_STAGES = generateAllLevels().filter((c) => c.worldIndex === 4).map((c) => c.id);
/** how long he stands where he meets a piece, for the kit to say its lesson (s): a lookout's look comes round within its rest and stare */
const MEET_FOR = CAP.rest + CAP.stare + 4;

/**
 * Does the kit itself say a line matching `words` where he meets a piece at q, as the game says it (W4Host.tip: a gatekeeper's fruit, a
 * guard's wind, the horn: each said as the piece first acts on him, and before it can do him harm)? He stands on the floor at q in the
 * running game, a fresh device, and the line must reach Dot's page on Tips (Normal's default) and Help (Easy's)
 */
function kitSays(id: string, q: { x: number; y: number }, words: RegExp): boolean {
  // (its own fresh device and session: what it hears is not remembered as heard by the stage the caller is reading, tipMemory.ts)
  const device = Object.fromEntries(Object.keys(localStorage).map((k) => [k, localStorage.getItem(k)!]));
  localStorage.clear();
  try {
    const sim = new RealPlay(id, 1);
    const floor = sim.platforms
      .filter((p) => !p.broken && q.x >= p.x && q.x <= p.x + p.width && p.y >= q.y - 8)
      .sort((a, b) => a.y - b.y)[0];
    if (!floor) return false;
    sim.stand(q.x, floor.y);
    const heard = () => sim.said.some((s) => words.test(s.text) && sim.shows(s, 'reminders') && sim.shows(s, 'teach'));
    for (let k = 0; k < MEET_FOR / DT && !heard(); k++) sim.frame();
    return heard();
  } finally {
    forgetSent();
    localStorage.clear();
    for (const [k, v] of Object.entries(device)) localStorage.setItem(k, v);
  }
}

test('Dot explains each World 4 piece before he first meets it, and every one of her hints really shows in the game', () => {
  assert.ok(W4_STAGES.length >= 8, `World 4 lists ${W4_STAGES.length} stages`);
  let read = 0;
  for (const id of W4_STAGES) {
    localStorage.clear();
    const sim = new RealPlay(id, 1);
    const st = sim.stage;
    const hints = (st as typeof st & { proto?: ProtoExtras }).proto?.hints ?? [];
    if (!sim.w4) continue;
    read++;
    const w4 = w4Of(sim);
    // HOW FAR ALONG his way a place is. A loop's flags carry the order he meets them in (direct/lay.ts:386, DirectLayout.flagsMet; the
    // HUD's own met-order bar reads the same route, routeBar.ts:65 MetBar): spawn -> the flags in that order -> the totem, a place taken
    // on its nearest leg (4-2: low road east, way back west, top east: its keepsake's spray at x 420 is met on the way back, not first).
    // Every other stage, as before: a climb laid out from left to right still by x, a stage that winds down going down, else by x
    const climb = st.config.objectiveType === 'ascent' && Math.abs(st.exitTotemX - st.spawnX) < 3000;
    const descent = !!w4.descent;
    const cps = st.checkpoints ?? [];
    const route = cps.length && cps.every((c) => c.order !== undefined)
      ? [{ x: st.spawnX, y: st.spawnY }, ...[...cps].sort((a, b) => a.order! - b.order!).map((c) => ({ x: c.x, y: c.y })), { x: st.exitTotemX, y: st.exitTotemY }]
      : null;
    const legs = (route ?? []).slice(1).map((b, i) => { const a = route![i]; return { a, b, len: Math.max(1, Math.hypot(b.x - a.x, b.y - a.y)) }; });
    const metAt = (q: { x: number; y: number }) => {
      let best = { d: Infinity, s: 0 }, s0 = 0;
      for (const g of legs) {
        const t = Math.max(0, Math.min(1, ((q.x - g.a.x) * (g.b.x - g.a.x) + (q.y - g.a.y) * (g.b.y - g.a.y)) / (g.len * g.len)));
        const d = Math.hypot(g.a.x + t * (g.b.x - g.a.x) - q.x, g.a.y + t * (g.b.y - g.a.y) - q.y);
        if (d < best.d) best = { d, s: s0 + t * g.len };
        s0 += g.len;
      }
      return best.s;
    };
    const along = (q: { x: number; y: number }) => (route ? metAt(q) : climb ? -q.y : descent ? q.y : q.x);
    // WHAT THE GAME SAYS on his way there, by the real engine (sim.said: the stage's hints AND the World 4 kit's own lines, w4Play.ts h.tip:
    // the chimes' "Hear the chimes? ..." as the first ones ring). He is stood on the floor at each place along his way, in order (40 px
    // apart: the engine says only the furthest of several lines due at once), and before each piece's first one he waits a gust's
    // whole cycle there (a kit line comes with the thing itself: a chime rings as its gust warns)
    const ways: Array<{ x: number; y: number; s: number }> = [];
    if (route) {
      let s0 = 0;
      for (const g of legs) {
        for (let d = 0; d < g.len; d += 40) ways.push({ x: g.a.x + (g.b.x - g.a.x) * (d / g.len), y: g.a.y + (g.b.y - g.a.y) * (d / g.len), s: s0 + d });
        s0 += g.len;
      }
    }
    // (on a loop, a piece is met where his way comes within a screen of it (422 px each way: half the long side of the phone's 844 x 390,
    //  either way up); one off every leg is a detour, met later: 4-2's keepsake spray, west of the way back's end. A piece only ever met on
    //  a detour is judged by all its pieces, as before)
    const onWay = (q: { x: number; y: number }) => ways.some((w) => Math.abs(w.x - q.x) <= 422 && Math.abs(w.y - q.y) <= 422);
    const firsts = PIECES.map((piece) => {
      const all = piece.at(w4, st);
      const met = route ? all.filter(onWay) : all;
      const pool = met.length ? met : all;
      return pool.length ? { piece, first: pool.reduce((a, b) => (along(b) < along(a) ? b : a)) } : null;
    }).filter((f): f is NonNullable<typeof f> => !!f);
    // (the first of the knots on a net's mesh: the kit teaches it itself, on the net, so he rides there to hear it, rideToKnot)
    const meshKnot = (f: (typeof firsts)[number]): DotKnot | undefined => f.piece.what === 'knots'
      ? ((w4.knots ?? []) as DotKnot[]).find((k) => k.mesh && k.x0 === f.first.x && k.ground === f.first.y) : undefined;
    // (a walker of its own: the check below stands this stage's sim at each hint afresh, as before)
    const walker = route ? new RealPlay(id, 1) : sim;
    const floorAt = (q: { x: number; y: number }) => walker.platforms
      .filter((p) => !p.broken && p.x <= q.x && p.x + p.width >= q.x)
      .sort((a, b) => Math.abs(a.y - q.y) - Math.abs(b.y - q.y))[0];
    const heard = new Map<string, boolean>();
    if (route) {
      const due = [...firsts].sort((a, b) => along(a.first) - along(b.first));
      let k = 0;
      for (const w of ways) {
        // (each piece whose first one lies here or before: what had been said by now is what explained it)
        while (k < due.length && along(due[k].first) <= w.s + 40) {
          const f = due[k++];
          const mk = meshKnot(f);
          if (mk) rideToKnot(walker, mk);
          walker.wait(7);
          heard.set(f.piece.what, walker.said.some((l) => f.piece.words.test(l.text) && (!st.direct || walker.shows(l, 'reminders'))));
        }
        const fl = floorAt(w);
        if (!fl) continue;
        walker.stand(w.x, fl.y);
        walker.frame();
      }
      // (what the walk was told is kept in the save and in this session's memory of sent tips (tipMemory.ts): the check below starts
      //  from a fresh one of each, as each stage does)
      localStorage.clear();
      forgetSent();
    } else {
      // (a stage judged by its laid hints hears the kit's own words too, as the walker above does (the chimes' "Hear the chimes? ..." as
      //  the first ones ring, a net knot's teach on the net: laid in no hint; DIRECT-45's 4-5, ENG-45B): a rider of its own on the real
      //  engine goes to each piece's first in the order he meets them, stands on its floor a gust's whole cycle, or hangs under a knot on a
      //  net (rideToKnot), and what had been said by then counts with the laid hints below. Then a fresh save and memory of sent tips)
      const rider = new RealPlay(id, 1);
      for (const f of [...firsts].sort((a, b) => along(a.first) - along(b.first))) {
        const mk = meshKnot(f);
        if (mk) rideToKnot(rider, mk);
        else {
          const fl = rider.platforms.filter((q) => !q.broken && q.x <= f.first.x && q.x + q.width >= f.first.x)
            .sort((a, b) => Math.abs(a.y - f.first.y) - Math.abs(b.y - f.first.y))[0];
          if (fl) rider.stand(f.first.x, fl.y);
        }
        rider.wait(7);
        heard.set(f.piece.what, rider.said.some((l) => f.piece.words.test(l.text) && (!st.direct || rider.shows(l, 'reminders'))));
      }
      localStorage.clear();
      forgetSent();
    }
    // where he is when he comes to the piece (a climb's hint shows as he steps up onto its ledge)
    const before = (q: { x: number; y: number }) => (climb || descent ? q : { x: q.x - 40, y: q.y });
    // (a hint with a height band (StageHint.band, engine.ts: his feet inside it; a direct level's banded line, 4-1's teach line) fires only there)
    const inBand = (h: (typeof hints)[number], y: number) => h.band === undefined || (y >= h.band[0] && y <= h.band[1]);
    const fires = (h: (typeof hints)[number], q: { x: number; y: number }) => q.x >= h.x && (h.aboveY === undefined || q.y <= h.aboveY) && (h.belowY === undefined || q.y >= h.belowY) && inBand(h, q.y);
    // each hint shows when he stands where it is meant to show (on a ledge in its trigger area), once; and which of them TIPS (Normal's
    // default, 'reminders') lets up on the card: a laid line Tips drops as chatter teaches nobody on Normal (REL-42: 4-2's warm-air line
    // was said and never shown; a teach line carries its stage's teach flag, dotGuideHelp.ts helpAllows stageTeach)
    const onTips = new Set<(typeof hints)[number]>();
    for (const h of hints) {
      // (where the engine says it, engine.ts:3703: past its x, and short of its beforeX and with his feet inside its band when it has them:
      //  a loop's way-back line, 4-2's warm air, is said going west on the way back's shelf, not on the low road under it)
      const feet = (q: { y: number }) => q.y + sim.p.height;
      const spot = sim.platforms
        .filter((q) => !q.broken && q.x + q.width > h.x + 4 && (h.aboveY === undefined || q.y <= h.aboveY) && (h.belowY === undefined || q.y >= h.belowY)
          && (h.beforeX === undefined || Math.max(h.x + 2, q.x + 12) <= h.beforeX) && inBand(h, feet(q)))
        .sort((a, b) => Math.abs(a.y - st.spawnY) - Math.abs(b.y - st.spawnY))[0];
      assert.ok(spot, `${id}: nowhere to stand where "${h.text}" shows`);
      // (only this one is due: when several come due in one frame the game says just the furthest, engine.ts, so each is checked alone)
      const said = (q: (typeof hints)[number]) => sim.said.some((s) => s.text === q.text || s.text === q.pad || s.text === q.keys);
      for (const q of hints) q.shown = q === h ? said(q) : true;
      sim.stand(Math.max(h.x + 2, spot.x + 12), spot.y);
      sim.frame();
      // (it may have shown already, standing for an earlier one: each shows once)
      const heard = sim.said.filter((s) => s.text === h.text || s.text === h.pad || s.text === h.keys);
      assert.ok(heard.length, `${id}: "${h.text}" did not show`);
      if (heard.some((s) => sim.shows(s, 'reminders'))) onTips.add(h);
    }
    for (const { piece, first } of firsts) {
      // (judged on Tips for a DIRECT level's laid lines, its own words; a generated stage's hints are the engine's, judged as said: their
      //  Tips gap is the engine line's, DIRECT-43 4:58 PM to the lead. On a loop, what his walk was told on the way, Tips too: `heard`)
      // (and what the kit itself says by then, heard on Tips by a rider on the real engine: the chimes' teach, a net knot's teach (ENG-45B))
      // (or the kit's own lesson said as he meets it, on Tips and Help, on a fresh device: a direct level lays none for its gatekeepers,
      //  kitSays, ENG-48E; a lookout's look comes round within MEET_FOR)
      const ok = (route ? !!heard.get(piece.what) : hints.some((h) => piece.words.test(h.text) && fires(h, before(first)) && (!st.direct || onTips.has(h))) || !!heard.get(piece.what))
        || kitSays(id, first, piece.words);
      assert.ok(ok, `${id}: nothing Tips shows says "${piece.words.source}" before the first of ${piece.what} at (${Math.round(first.x)}, ${Math.round(first.y)})${route ? ` (met ${Math.round(along(first))} px along his way)` : ''}`);
    }
  }
  assert.ok(read >= 8, `only ${read} World 4 stages run the kit`);
});

test('the old netting is retired: every cage a World 4 stage lays holds a little one the game draws and that follows him home', () => {
  // (the old 4-8's netted chicks (w4Nests.ts) went with it, ENG-48E: a cage the World 2 kit cannot draw nor send home is a goal nobody sees)
  for (const id of W4_STAGES) {
    const sim = new RealPlay(id, 1);
    const odd = sim.collectibles.filter((c) => c.type === 'cage' && !['capy', 'duck', 'otter'].includes(String(c.critter)));
    assert.deepEqual(odd.map((c) => `${c.critter} at ${Math.round(c.x)}`), [], `${id}: a cage with no little one to follow him`);
    assert.equal(sim.w4 ? (w4Of(sim) as { cliffNests?: unknown }).cliffNests : undefined, undefined, `${id}: lays the old cliff nests`);
  }
});

test('a curtain of water (World 4): behind it Dot says, in the lead\'s words, that nobody can see him there', () => {
  // (any stage with a curtain to hide behind, found by what it lays, never by id: the watcher is not always the Sovereign)
  for (const id of W4_STAGES) {
    localStorage.clear();
    forgetSent();
    const sim = new RealPlay(id, 1);
    if (!sim.w4) continue;
    const veil = (w4Of(sim).falls ?? []).find((f: any) => f.veil);
    if (!veil) continue;
    const x = veil.x + veil.width / 2;
    const fl = sim.platforms.filter((q) => !q.broken && x >= q.x && x <= q.x + q.width && q.y >= veil.bottom - 80).sort((a, b) => a.y - b.y)[0];
    assert.ok(fl, `${id}: no floor under the curtain at ${Math.round(x)}`);
    sim.stand(x, fl.y);
    for (let k = 0; k < 6 && !sim.said.length; k++) sim.frame();
    const line = sim.said.find((s) => /nobody can see/i.test(s.text));
    assert.equal(line?.text, 'Behind falling water, nobody can see you. Wait here.', `${id}: Dot's words behind the curtain`);
    assert.ok(sim.shows(line!, 'reminders') && sim.shows(line!, 'teach'), `${id}: they reach her page on Tips and Help`);
    return;
  }
  assert.fail('no World 4 stage lays a curtain of water to hide behind');
});

/** the ride a flag puts him back on, if it stands on a moss run with no floor there (engine.ts mossPutBack, mossSlide.ts mossFlagRide) */
function mossFlagOf(sim: RealPlay, cp: { x: number; y: number }): { run: number; s: number; v: number } | null {
  if (sim.platforms.some((q) => !q.broken && cp.x >= q.x && cp.x <= q.x + q.width && Math.abs(q.y - cp.y) < 6)) return null;
  const paths = (sim.e as unknown as { mossPaths: MossPath[] }).mossPaths;
  for (let i = 0; i < paths.length; i++) {
    const m = paths[i];
    if (cp.x < m.x0 || cp.x > m.x1 || Math.abs(mossAt(m, mossS(m, cp.x)).y - cp.y) > 6) continue;
    const f = mossFlagRide(m, cp.x, !!(sim.e as unknown as { easy?: boolean }).easy);
    if (f) return { run: i, ...f };
  }
  return null;
}

/**
 * Back at a flag after a fall. A flag on the ground: he lands on his feet there, and stays. A flag on a MOSS RUN (ENG-MOSSBODY job 4,
 * the lead's ruling 12-19): he comes back riding it at the speed a ride from the run's top has there (mossFlagRide), held at the flag
 * while the iris opens, then rides on down the run (or, on a rest pool's level moss, to a stop he walks on from); never a life lost.
 */
function backAtFlag(sim: RealPlay, id: string, cp: { x: number; y: number }) {
  sim.stand(cp.x, cp.y);
  sim.e.checkpoint = { x: cp.x, y: cp.y };
  const moss = mossFlagOf(sim, cp);
  sim.e.respawnAtCheckpoint('pit');
  sim.died = false;
  const where = `${id}: the flag at (${Math.round(cp.x)}, ${cp.y})`;
  if (!moss) {
    sim.wait(1.2);
    assert.ok(sim.p.grounded && !sim.died && Math.abs(sim.p.x - cp.x) < 40 && Math.abs(sim.p.y - cp.y) < 4, `${where} does not hold him (at ${Math.round(sim.p.x)}, ${Math.round(sim.p.y)})`);
    return;
  }
  const e = sim.e as unknown as { mossRide: MossRide | null; irisOpen: number };
  assert.ok(e.mossRide && e.mossRide.run === moss.run && Math.abs(e.mossRide.s - moss.s) < 1e-6 && Math.abs(e.mossRide.v - moss.v) < 1e-6,
    `${where}, on a moss run: not put back riding it at the ride's speed ${moss.v.toFixed(0)} px/s (ride ${JSON.stringify(e.mossRide)})`);
  let held = 0;
  while (e.irisOpen > 0 && held < 30) {
    sim.frame();
    held++;
    if (e.irisOpen <= 0) break;
    assert.ok(e.mossRide && Math.abs(sim.p.x - cp.x) < 1 && Math.abs(sim.p.y - cp.y) < 1 && !sim.died, `${where}, on a moss run: not held at the flag while the iris opens (at ${Math.round(sim.p.x)}, ${Math.round(sim.p.y)}, frame ${held})`);
  }
  assert.ok(held >= 10, `${where}, on a moss run: held ${held} frames, the iris is 0.45 s`);
  // (then on as the ride goes: down the run, or (a flag on a rest pool's level moss, reached slowly) to a stop there he walks on from,
  //  never a valley: the level check refuses a flag before one)
  sim.wait(1.0);
  const r = e.mossRide;
  const paths = (sim.e as unknown as { mossPaths: MossPath[] }).mossPaths;
  const rests = !!r && r.v === 0 && !mossValley(paths[r.run], r.s);
  assert.ok(!sim.died && ((sim.p.x - cp.x) * Math.sign(moss.v) > 40 || rests), `${where}, on a moss run: did not ride on from it, nor come to rest on level moss (at ${Math.round(sim.p.x)}, ${Math.round(sim.p.y)}, ride ${JSON.stringify(r)})`);
}

test('the flags (World 4): a flag further on replaces the last one, an earlier one never does, and each puts him back on his feet (riding, on a moss run)', () => {
  for (const id of ['4-1', '4-2', '4-3', '4-4', '4-5', '4-6', '4-7', '4-8']) {
    const sim = new RealPlay(id, 1);
    const st = sim.stage;
    const cps = st.checkpoints ?? [];
    assert.ok(cps.length >= 2, `${id}: flags`);
    const further = (a: { x: number; y: number }, b: { x: number; y: number }) =>
      st.config.objectiveType === 'ascent' ? a.y < b.y : w4Of(sim).descent ? a.y > b.y : a.x > b.x;
    const order = [...cps].sort((a, b) => (further(a, b) ? 1 : further(b, a) ? -1 : 0));
    const touch = (cp: { x: number; y: number; reached?: boolean }) => {
      cp.reached = false;
      sim.stand(cp.x, cp.y);
      sim.frame();
    };
    // the furthest, then an earlier one: the furthest stays
    touch(order[order.length - 1]);
    touch(order[0]);
    const kept = sim.e.checkpoint as { x: number; y: number };
    assert.ok(Math.abs(kept.x - order[order.length - 1].x) < 1 && Math.abs(kept.y - order[order.length - 1].y) < 1, `${id}: an earlier flag replaced a later one`);
    // back at each flag after a fall: on a floor, on his feet there; on a moss run, riding it (backAtFlag)
    for (const cp of cps) backAtFlag(sim, id, cp);
  }
  // (a flag on a moss run, on a toy row whatever the stages lay: a run down to a lip over a catch floor, the flag on its slope)
  const run = { pts: [{ x: 400, y: 600 }, { x: 1700, y: 1100 }, { x: 2000, y: 1040 }], r: 90, ends: ['ground', 'lip'] as ['ground', 'lip'] };
  // (its slope at x 1600 lies at y 1061.5: 600 + 500 x 1200 / 1300; the flag there, near the slope's foot)
  const L: DirectLayout = {
    width: 4200, height: 2000, spawn: { x: 200, floor: 600 }, exit: { x: 4000, floor: 1300 },
    beats: [
      { name: 'A floor', x0: 0, x1: 400, floors: [{ x0: 0, x1: 400, y: 600, style: 'moss_stone' }] },
      { name: 'B the run', x0: 400, x1: 2000, moss: [run], flags: [{ x: 1600, floor: 1061.5 }] },
      { name: 'C floor', x0: 2050, x1: 4200, floors: [{ x0: 2050, x1: 4200, y: 1300, style: 'moss_stone' }] },
    ],
  };
  DIRECT_LEVELS[MOSS_TOY] = { id: MOSS_TOY, layouts: [{ normal: L, easy: L }] };
  withFixtureConfig(threadFixtureLevel(MOSS_TOY), () => {
    const sim = new RealPlay(MOSS_TOY, 1);
    const cp = sim.stage.checkpoints![0];
    assert.ok(mossFlagOf(sim, cp), `${MOSS_TOY}: the toy's flag is on its moss run (${JSON.stringify(cp)})`);
    backAtFlag(sim, MOSS_TOY, cp);
  });
});

// (the wall check's bottom: physics.ts blockBeside, engine.ts's side pass; planted out, the boulder moves 2478 -> 2656: ENG-43A)
test('walking along the floor under a boulder never moves it, and it is no wall down there', () => {
  const over = (sim: RealPlay) => sim.platforms.find((q) => q.push && sim.platforms.some((f) => f !== q && f.y > q.y + q.height + 48 && f.x < q.x && f.x + f.width > q.x + q.width));
  onW4With('a boulder over a floor', (sim) => !!over(sim), (sim) => {
  const b = over(sim)!;
  const floor = sim.platforms.filter((f) => f !== b && f.y > b.y + b.height + 48 && f.x < b.x && f.x + f.width > b.x + b.width).sort((p, q) => p.y - q.y)[0];
  const x0 = b.x;
  sim.stand(b.x - 120, floor.y);
  for (let f = 0; f < 60; f++) sim.frame({ right: true });
  assert.equal(b.x, x0, 'the boulder above moved');
  assert.ok(sim.p.x > b.x + b.width, 'he could not walk under it');
  });
});
