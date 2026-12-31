/** HOT GROUND WITH SHADE (ENG-W9HEAT; heatGround.ts, pieces/heatPiece.ts): the rule by itself, then in the real engine on its toy, then three thumbs over all of it */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { DT, type Pad } from './realPlay.ts';
import { chairToy } from './direct/chairsToy.ts';
import { HEAT_TOY, HEAT_TOY_ROW as T, heatToyLayout } from './direct/heatHarness.ts';
import type { Setting } from './direct/lay.ts';
import { HEAT, coolX, heatFaults, inCool, newHeatRun, paceOf, roundOf, stepHeat, type CoolRow } from './heatGround.ts';
import type { HeatPiece } from './pieces/heatPiece.ts';
import { PHYS } from './physics.ts';

const S = ['normal', 'easy'] as const, F = [{ x0: 0, x1: 4000, y: 0 }], leaf = (x: number, w = 150): CoolRow => ({ kind: 'leaf', x, w, y: 0 });
const HOT = { hot: true, cool: false, runs: false }, RUN = { ...HOT, runs: true }, COOL = { hot: false, cool: true, runs: false }, AIR = { hot: false, cool: false, runs: true };
// (he can be hurt here: a RealPlay is `safe` unless told, and then no heart is ever lost, whatever happens)
const toy = (s: Setting) => { const sim = chairToy(HEAT_TOY, heatToyLayout, s); sim.safe = false; sim.p.invincibleTimer = 0; return { sim, piece: (sim.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'heat') as unknown as HeatPiece }; };

test('he gets hot in the time it says, running sooner than standing, on Easy later; in the air neither hotter nor cooler', () => {
  for (const [him, easy, want] of [[RUN, false, HEAT.run], [HOT, false, HEAT.stand], [RUN, true, HEAT.run * HEAT.easy], [HOT, true, HEAT.stand * HEAT.easy]] as const) {
    const r = newHeatRun(); let t = 0;
    while (stepHeat(r, DT, him, easy) !== 'sits') { t += DT; assert.ok(t < 9); }
    assert.ok(Math.abs(t - want) < 2 * DT, `${t.toFixed(2)} s, not ${want}`);
  }
  assert.ok(HEAT.run < HEAT.stand);
  const r = newHeatRun(); for (let k = 0; k < 20; k++) stepHeat(r, DT, HOT, false);
  const h = r.heat; for (let k = 0; k < 60; k++) stepHeat(r, DT, AIR, false);
  assert.equal(r.heat, h);
});

test('anything cool ends it in that very step, from any heat, sitting or not; and says so once', () => {
  for (const n of [15, 40, 90]) {
    const r = newHeatRun(); for (let k = 0; k < n; k++) stepHeat(r, DT, HOT, false);
    assert.ok(r.heat > 0);
    const ev = stepHeat(r, DT, COOL, false);
    assert.equal(r.heat, 0); assert.equal(r.sits, 0); assert.equal(paceOf(r), 1);
    assert.equal(ev, r.was >= HEAT.hops || n === 90 ? 'cooled' : null);
    assert.equal(stepHeat(r, DT, COOL, false), null);
  }
});

test('he sits, and gets up by himself, at his full pace; and has enough left for the longest hot stretch with one more rest at most', () => {
  const r = newHeatRun(); while (stepHeat(r, DT, RUN, false) !== 'sits');
  let t = 0; while (stepHeat(r, DT, RUN, false) !== 'up') { t += DT; assert.ok(t < 5); }
  assert.ok(Math.abs(t - HEAT.sit) < 2 * DT); assert.equal(paceOf(r), 1);
  // the longest: what may lie between two cool places (seen both ways)
  const longest = HEAT.ahead + HEAT.behind - 2 * HEAT.seen;
  let x = 0, sat = 0; for (let k = 0; k < 900 && x < longest; k++) { if (r.sits <= 0) x += PHYS.maxRun * paceOf(r) * DT; if (stepHeat(r, DT, RUN, false) === 'sits') sat++; }
  assert.ok(x >= longest && sat <= 1, `${Math.round(x)} of ${longest}, ${sat} rests`);
});

test('a shade that moves: there and back, or over him and gone; a puddle cools his feet, and shade all of him', () => {
  const back: CoolRow = { ...leaf(1000), kind: 'cloud', goes: { to: 1300, s: 3, rest: 1, back: true } }, over: CoolRow = { ...back, kind: 'wing', goes: { to: 1300, s: 3, rest: 2 } };
  assert.equal(roundOf(back), 8); assert.deepEqual([0, 1.5, 3.5, 5.5, 7.5, 8].map((t) => coolX(back, t)), [1000, 1150, 1300, 1150, 1000, 1000]);
  assert.equal(roundOf(over), 5); assert.equal(coolX(over, 1.5), 1150); assert.ok(Number.isNaN(coolX(over, 4))); assert.equal(inCool(over, 1300, 0, 4), false);
  assert.ok(inCool(leaf(1000), 1000, -90, 0), 'shade has him in a hop'); assert.ok(!inCool({ ...leaf(1000), kind: 'puddle' }, 1000, -90, 0), 'a puddle has not');
});

test('a level is told in words what is wrong with its hot ground', () => {
  const said = (hot: Parameters<typeof heatFaults>[0], cools: CoolRow[], stands: Array<{ x: number; y: number }> = [], floors = F) => heatFaults(hot, cools, floors, stands).join('; ');
  assert.equal(said([{ x0: 1000, x1: 1350, y: 0 }], []), '');
  assert.match(said([{ x0: 1000, x1: 1400, y: 0 }], []), /nothing cool is in an upright view/);
  assert.equal(said([{ x0: 1000, x1: 1800, y: 0 }], [leaf(1400)]), '');
  // (a shade that goes away: at one of its ends the other side is out of sight)
  const cloud = (to: number): CoolRow => ({ kind: 'cloud', x: 1090, w: 180, y: 0, goes: { to, s: 3, rest: 1, back: true } });
  assert.equal(said([{ x0: 1000, x1: 1520, y: 0 }], [cloud(1430)]), '');
  assert.match(said([{ x0: 1000, x1: 1700, y: 0 }], [cloud(1610)]), /nothing cool.*\(at /);
  assert.match(said([{ x0: 1000, x1: 1340, y: 0 }], [{ kind: 'wing', x: 900, w: 200, y: 0, goes: { to: 1700, s: 3, rest: 2 } }]), /px\/s, over/);
  assert.match(said([{ x0: 1000, x1: 1300, y: 0 }], [], [{ x: 1100, y: 0 }]), /he starts, or comes back, on it/);
  assert.match(said([{ x0: 3900, x1: 4200, y: 0 }], []), /no floor under all of it/);
  assert.match(said([{ x0: 1000, x1: 1040, y: 0 }], []), /before he knows/);
  assert.match(said([], [leaf(1000, 60)]), /does not fit/);
  assert.match(said([], [{ kind: 'puddle', x: 900, w: 100, y: 0, goes: { to: 1000, s: 2, rest: 1, back: true } }]), /does not move/);
  assert.match(said([], [{ kind: 'cloud', x: 900, w: 100, y: 0, goes: { to: 1000, s: 2, rest: 0.1, back: true } }]), /does not see it turn/);
});

for (const s of S) test(`${s}: in the game: he hops, he is slower, he sits, he gets up; not one heart; the shade has him himself at once`, () => {
  const { sim, piece } = toy(s), hp = sim.p.hp, h = T.hot[1];
  const slow = s === 'easy' ? HEAT.easy : 1; sim.stand(h.x0 + 60, h.y); sim.wait(2 * (HEAT.stand * slow + HEAT.sit) + 1);
  assert.deepEqual([...new Set(piece.log.map((l) => l.what))], ['hops', 'sits', 'up']);
  assert.ok(piece.log.filter((l) => l.what === 'sits').length >= 2, 'who stands still sits again and again'); assert.equal(sim.p.hp, hp);
  assert.ok(Math.abs(sim.p.x - h.x0 - 60) < 4 && sim.p.grounded, 'and is where he was');
  // he sits: a thumb moves nothing
  let cap = 0; while (piece.run.sits <= 0 && cap++ < 600) sim.frame({}); const x = sim.p.x; for (let k = 0; k < 15; k++) sim.frame({ right: true }); assert.ok(Math.abs(sim.p.x - x) < 6, `${sim.p.x - x}`);
  // he stands a while, then runs on, slower and slower, and into the leaf's shade
  sim.wait(HEAT.sit + HEAT.stand * slow * (s === 'easy' ? 0.3 : 0.55)); cap = 0; let least = 1e9; const leaf0 = T.cools[0].x - T.cools[0].w / 2;
  while (sim.p.x < leaf0 + 6 && cap++ < 400) { sim.frame({ right: true }); if (piece.run.heat > 0.8 && piece.run.sits <= 0) least = Math.min(least, Math.abs(sim.p.vx)); }
  sim.frame({ right: true });
  assert.equal(piece.run.heat, 0); assert.equal(piece.log.at(-1)!.what, 'cooled'); assert.equal(piece.hot, false); assert.ok(!piece.stops());
  if (s === 'normal') assert.ok(least < PHYS.maxRun * 0.7, `${least}`);
});

test('a lost life takes his heat away', () => { const { sim, piece } = toy('normal'); sim.stand(T.hot[1].x0 + 60, F[0].y + T.hot[1].y); sim.wait(HEAT.stand / 2); assert.ok(piece.run.heat > 0.3); piece.respawn(); assert.equal(piece.run.heat, 0); });

// ── what other pieces say and ask (HeatDoor): a piece that is asked each step, before the heat piece or after it
type Host = Parameters<HeatPiece['step']>[1];
const said = (s: Setting, first: boolean, step: (h: Host) => void) => { const q = toy(s), all = q.sim.e.pieces as unknown[]; all[first ? 'unshift' : 'push']({ kind: 'says', layers: [], step: (_dt: number, h: Host) => step(h) }); return q; };
const Y = T.floors[0].y;
for (const first of [true, false]) test(`said by a piece that steps ${first ? 'before' : 'after'} it: ground is hot while it is said and cool the moment it is not; it moves, and the heat goes with it`, () => {
  let at: number | null = 300;
  const { sim, piece } = said('normal', first, (h) => { if (at !== null) h.heat!()!.hotNow(at - 60, at + 60, Y); });
  sim.stand(300, Y); sim.wait(HEAT.stand / 3);
  assert.ok(piece.hot && piece.heat > 0.2, `${piece.heat}`); assert.ok(piece.isHot(350, Y) && !piece.isHot(400, Y));
  at = 460; sim.frame({}); sim.frame({});
  assert.equal(piece.heat, 0, 'it has gone by: he is cool'); assert.ok(piece.isHot(460, Y) && !piece.isHot(300, Y));
  at = 300; sim.wait(HEAT.stand + 0.2); assert.ok(piece.sits); at = null; sim.frame({}); sim.frame({});
  assert.ok(!piece.sits && piece.heat === 0 && !piece.isHot(300, Y), 'said no more, it is gone');
});
test('a shade that grows cools the ground as far as it has come, and him; a coat of mud cools him wherever he stands, and not the ground', () => {
  const hot = T.hot[1], x = hot.x0 + 120; let w = 0, mud = false;
  const { sim, piece } = said('normal', false, (h) => { const d = h.heat!()!; if (w) d.coolNow(x + 40 - w / 2, x + 40 + w / 2, hot.y); if (mud) d.coolHim(); });
  sim.stand(x, hot.y); sim.wait(HEAT.stand / 2); assert.ok(piece.heat > 0.4 && piece.isHot(x + 40, hot.y));
  w = 40; sim.frame({}); sim.frame({}); assert.ok(!piece.isHot(x + 40, hot.y) && piece.isHot(x, hot.y) && piece.heat > 0.4, 'not at him yet');
  w = 140; sim.frame({}); sim.frame({}); assert.equal(piece.heat, 0); assert.ok(!piece.isHot(x, hot.y));
  w = 0; sim.wait(HEAT.stand / 3); assert.ok(piece.heat > 0.2); mud = true; sim.frame({}); sim.frame({}); assert.equal(piece.heat, 0); assert.ok(piece.isHot(x, hot.y), 'the ground is as hot as ever');
  mud = false; sim.wait(HEAT.stand / 3); assert.ok(piece.heat > 0.2);
});
test('a put-back leaves nothing said; a level that lays none may say `hot: []`; one that says nothing has no heat at all', () => {
  const q = toy('normal'); q.piece.hotNow(0, 900, Y); q.piece.coolNow(0, 900, Y); q.piece.respawn(); q.sim.stand(300, Y); q.sim.frame({}); assert.ok(!q.piece.isHot(300, Y));
  const with_ = (hot: [] | undefined) => chairToy(HEAT_TOY, (s) => { const L = heatToyLayout(s); return { ...L, beats: L.beats.map((b) => ({ ...b, hot, cools: undefined })) }; }, 'normal').e as unknown as { pieceHost: Host };
  assert.ok(with_([]).pieceHost.heat!()); assert.equal(with_(undefined).pieceHost.heat!(), null);
});
test('a level\'s own piece may make each landing count: then hopping is no way over; it is lost in shade, and a thumb on Jump never lifts him out of his seat', () => {
  const over = (by: number) => {
    let was = true;
    const { sim, piece } = said('normal', false, (h) => { const g = h.player.grounded; if (g && !was && h.heat!()!.isHot(h.player.x, h.player.y)) h.heat!()!.warmHim(by); was = g; }), h = T.hot[1];
    sim.stand(h.x0 + 20, h.y); let n = 0, air = 0;
    while (n++ < 8 / DT) { sim.frame({ jump: true, press: sim.p.grounded }); if (piece.sits && !sim.p.grounded) air++; }
    // (a jump in the very step he is too hot: a small hop, straight back down)
    assert.ok(air * DT < 0.2, `${air} frames`); return piece.log.filter((l) => l.what === 'sits').length;
  };
  assert.equal(over(0), 0); assert.ok(over(0.26) >= 1);
  const { sim, piece } = toy('normal'); sim.stand(T.cools[0].x, T.hot[1].y); sim.frame({}); piece.warmHim(0.5); sim.frame({}); assert.equal(piece.heat, 0);
  sim.stand(T.hot[1].x0 + 60, T.hot[1].y); sim.frame({}); piece.warmHim(0.5); sim.frame({}); assert.ok(piece.heat > 0.5 && piece.heat < 0.55); sim.wait(0.5); assert.ok(piece.heat < 0.65, 'once');
});
test('he has sat twice and nothing cooled him between: the next cool place the way he looks shimmers, once; cooled, the count begins again', () => {
  const { sim, piece } = toy('normal'), h = T.hot[1], one = HEAT.stand + HEAT.sit, leaf0 = T.cools[0];
  sim.stand(leaf0.x - 200, h.y); sim.wait(one + 0.4); assert.equal(piece.run.sat, 1); assert.equal(piece.show, null, 'not after the first');
  let shown = 0, was: unknown = null; const look = (s: number) => { for (let t = 0; t < s; t += DT) { sim.frame({}); if (piece.show && piece.show !== was) shown++; was = piece.show; } };
  look(one); assert.equal(shown, 1); assert.deepEqual([piece.show!.at.x0, piece.show!.at.x1], [leaf0.x - leaf0.w / 2, leaf0.x + leaf0.w / 2]);
  look(3 * one); assert.equal(shown, 1, 'once'); assert.equal(piece.show, null);
  sim.stand(leaf0.x, h.y); sim.wait(0.2); assert.equal(piece.run.sat, 0);
  sim.stand(leaf0.x - 200, h.y); look(2 * one + 0.6); assert.equal(shown, 2);
});
test('soft earth, where a shade can be made, is a cool place in sight; it is not cool', () => {
  const earth: CoolRow = { kind: 'earth', x: 1400, w: 150, y: 0 };
  assert.deepEqual(heatFaults([{ x0: 1000, x1: 1800, y: 0 }], [earth], F), []); assert.notDeepEqual(heatFaults([{ x0: 1000, x1: 1800, y: 0 }], [], F), []);
  assert.equal(inCool(earth, 1400, 0, 0), false);
});

/** THREE THUMBS over all of it. never: right, held, from the start to the door. late: stops 0.9 s wherever he likes, in the heat too, and hops late. child: goes to and fro, stands and looks, hops for fun */
type Thumb = (t: number, rnd: () => number) => Pad;
const seeded = (n: number) => () => { n = (n * 1664525 + 1013904223) >>> 0; return n / 4294967296; };
const THUMBS: Record<string, () => Thumb> = {
  never: () => () => ({ right: true }),
  late: () => { let until = 0, go = true; return (t, r) => { if (t >= until) { go = !go; until = t + (go ? 0.7 + 1.2 * r() : 0.9); } return go ? { right: true } : {}; }; },
  child: () => { let until = 0, pad: Pad = {}; return (t, r) => { if (t >= until) { const u = r(); pad = u < 0.6 ? { right: true } : u < 0.72 ? { left: true } : u < 0.9 ? {} : { right: true, jump: true, press: true }; until = t + 0.35 + 0.9 * r(); } else if (pad.press) pad = { right: true, jump: true }; return pad; }; },
};
test('who only runs loses time to the heat; who hops when his feet are hot loses next to none; nobody needs to be told', (tc) => {
  const over = (heat: boolean, hops: boolean) => {
    const sim = chairToy(HEAT_TOY, (s) => { const L = heatToyLayout(s); return heat ? L : { ...L, beats: L.beats.map((b) => ({ ...b, hot: undefined, cools: undefined })) }; }, 'normal'), t0 = sim.t;
    const piece = (sim.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'heat') as unknown as HeatPiece | undefined;
    while (sim.p.x < T.exit - 30) {
      const step = T.floors.find((f) => f.x0 > sim.p.x && f.x0 - sim.p.x < 46 && f.y < sim.p.y - 8), up = !!step || (hops && !!piece && (piece.run.heat > 0.4 || !sim.p.grounded));
      sim.frame(up ? { right: true, jump: true, press: sim.p.grounded } : { right: true }); assert.ok(sim.t - t0 < 120);
    }
    return sim.t - t0;
  };
  const cold = over(false, false), runs = over(true, false), hops = over(true, true);
  tc.diagnostic(`no heat ${cold.toFixed(1)} s, runs ${runs.toFixed(1)} s, hops ${hops.toFixed(1)} s`);
  // (the lead, 12-25: a child sat too often; since then running costs a second, where it cost six)
  assert.ok(runs - cold > 0.8 && runs - cold < 5, `runs: ${runs - cold}`); assert.ok(hops - cold < runs - cold - 0.4, `hops: ${hops - cold}`);
});

for (const s of S) for (const who of Object.keys(THUMBS)) test(`${s}: the thumb that is "${who}" gets to the door, unhurt, whatever the heat`, (tc) => {
  const times: number[] = [], sits: number[] = [];
  for (let seed = 1; seed <= (who === 'never' ? 1 : 6); seed++) {
    const { sim, piece } = toy(s), hp = sim.p.hp, thumb = THUMBS[who](), rnd = seeded(seed * 7919), t0 = sim.t;
    let was = 0, still = 0;
    while (sim.p.x < T.exit - 30) {
      // (a step up he hops, as anybody does)
      const pad = thumb(sim.t, rnd), step = T.floors.find((f) => f.x0 > sim.p.x && f.x0 - sim.p.x < 46 && f.y < sim.p.y - 8);
      sim.frame(step && pad.right && sim.p.grounded ? { right: true, jump: true, press: true } : step && !sim.p.grounded ? { right: true, jump: true } : pad);
      still = Math.abs(sim.p.x - was) < 0.5 ? still + DT : 0; was = sim.p.x;
      assert.ok(still < 6, `seed ${seed}: stands for 6 s at ${Math.round(sim.p.x)}`); assert.ok(sim.t - t0 < 240, `seed ${seed}: 4 minutes, at ${Math.round(sim.p.x)}`);
      assert.equal(sim.p.hp, hp, `seed ${seed}: hurt at ${Math.round(sim.p.x)}`);
    }
    times.push(sim.t - t0); sits.push(piece.log.filter((l) => l.what === 'sits').length);
  }
  // (the lead's measure, 12-25: a child at most about 4 on Normal, the late hand 5)
  assert.ok(Math.max(...sits) <= ({ never: 2, late: 5, child: 4 } as Record<string, number>)[who], `${sits}`);
  tc.diagnostic(`${s} ${who}: ${times.map((t) => t.toFixed(0)).join(' ')} s; sat down ${sits.join(' ')} times`);
});
