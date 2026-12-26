/** HE THROWS THE LIGHT (pieces/mothLightPiece.ts THROW; ENG-W5F): 8-5's thrown jar in gray, on the real engine; the lead's conditions of 12-24 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { DT, type Pad } from './realPlay.ts';
import { chairToy } from './direct/chairsToy.ts';
import { mayHurt } from './mayHurt.ts';
import { MOTH_TOY, mothLayout } from './direct/mothHarness.ts';
import { FLICKER, flicker, MOTH_LIGHT, THROW, type MothLightPiece } from './pieces/mothLightPiece.ts';

const toy = () => { const sim = mayHurt(chairToy(MOTH_TOY, (z) => mothLayout('throw', z), 'normal')), big = sim.platforms.filter((q) => q.height > 120).sort((a, b) => a.x - b.x); return { sim, p: sim.p, big, piece: (sim.e.pieces as unknown as MothLightPiece[]).find((q) => q.kind === 'mothLight')! }; };
/** at gap g he stands `at` px before the edge, throws, and flicks `wait` s after the light is on (under 0: never), the finger off after 0.12 s, with this thumb */
const leap = (g: number, at: number, wait: number, thumb: Pad, cap = 12, missed = 0) => {
  const { sim, p, big, piece } = toy(), edge = big[g].x + big[g].width, L = piece.lamps[g];
  sim.stand(L.jar!.x - 60, big[g].y);
  piece.missed[g] = missed;
  let lit = NaN, thrown = false, leapt = NaN, over = NaN, out = NaN;
  for (let t = 0; t < cap; t += DT) {
    let pad: Pad = {};
    if (piece.jar === 'lies' && !thrown) pad = { right: true };
    else if (piece.jar === 'paws') { if (p.x < edge - at) pad = { right: true }; else if (Math.abs(p.vx) < 30 && piece.m.mode === 'wait') { pad = { press: true, jump: true }; thrown = true; } }
    if (piece.jar === 'hooked' && Number.isNaN(lit)) lit = t;
    if (lit >= 0 && Number.isNaN(over) && (L.foot ? piece.m.x < p.x : piece.m.x > p.x)) over = t - lit;
    if (lit >= 0 && piece.jar === 'lies' && Number.isNaN(out)) out = t - lit;
    if (wait >= 0 && lit >= 0 && Number.isNaN(leapt) && t - lit >= wait) { pad = { ...thumb, press: true, jump: true }; leapt = t; } else if (leapt >= 0) pad = { ...thumb, jump: t - leapt < 0.12 };
    sim.frame(pad);
    if (piece.has) return { end: 'with her', over, out, sim, p, piece };
    if (piece.log.some((l) => l.what === 'fell')) return { end: 'fell', over, out, sim, p, piece };
    if (wait >= 0 && t - leapt > 0.3 && p.grounded) return { end: 'back', over, out, sim, p, piece };
  }
  return { end: 'stands', over, out, sim, p, piece };
};
const good = (g: number, at: number, thumb: Pad, missed = 0, till = 2) => { let n = 0; for (let w = 0.1; w < till; w += DT) if (leap(g, at, w, thumb, 12, missed).end === 'with her') n++; return n * DT; };

test('his flick throws the jar and no hop comes of it; it lights up over there, and she is on her way for 0.6 s and longer before she is over him', () => {
  for (const g of [0, 1]) for (const at of [130, 90, 50]) {
    const q = leap(g, at, -1, {}, 6);
    assert.deepEqual(q.piece.log.slice(0, 3).map((l) => l.what), ['jar', 'throw', 'lit']);
    assert.ok(q.over >= 0.6, `gap ${g + 1}, ${at} before the edge: ${q.over.toFixed(2)} s`);
    assert.ok(q.p.grounded, 'he stands where he threw it');
  }
});
test('the moments a leap takes him along: 0.5 s and longer at both, thumb still or pushing on; and more at the first', () => {
  for (const at of [110, 60]) for (const thumb of [{}, { right: true }] as Pad[]) {
    const a = good(0, at, thumb), b = good(1, at, thumb);
    assert.ok(a >= 0.5 && b >= 0.5 && a > b, `${at} before the edge, ${JSON.stringify(thumb)}: ${a.toFixed(2)} s, ${b.toFixed(2)} s`);
  }
});
test('who only stands there is not taken along; the light goes out, the jar swings home, and she comes back by herself', () => {
  const q = leap(0, 60, -1, {}, 12);
  assert.equal(q.end, 'stands');
  assert.ok(q.out > 2 && q.out < 7, `out after ${q.out.toFixed(1)} s`);
  assert.equal(q.piece.m.mode, 'wait');
});
test('a fall: back on his bank, no heart lost, the light is out, the jar and she are where they were', () => {
  const hp = toy().p.hp, q = leap(0, 60, 0.05, { right: true }), edge = toy().big[0].width;
  assert.equal(q.end, 'fell');
  for (let t = 0; t < 1.5; t += DT) q.sim.frame({});
  assert.ok(q.p.grounded && q.p.x < edge && q.p.hp === hp, 'on his bank, unhurt');
  assert.ok(q.piece.jar === 'lies' || q.piece.jar === 'paws', q.piece.jar);
  assert.equal(q.piece.m.mode, 'wait');
});
test('the lazy ways get nobody over even the first: the thumb held right with a flick at each throw or light, or mashing', () => {
  for (const way of ['throw', 'light', 'mash', 'leaf'] as const) {
    const { sim, p, big, piece } = toy();
    sim.stand(300, big[0].y);
    let at = -9, prev = '', since = 9;
    for (let t = 0; t < 30; t += DT) {
      since += DT;
      if (piece.jar !== prev) { if ((way === 'light' && piece.jar === 'hooked') || (way === 'throw' && piece.jar === 'flies')) at = t; prev = piece.jar; }
      const press = piece.jar === 'paws' && p.grounded && since > 0.4 ? true : way === 'mash' || way === 'leaf' ? since > 0.18 : Math.abs(t - at - 0.3) < DT / 2 || (piece.has && since > 0.6);
      if (press) since = 0;
      sim.frame({ right: !piece.holdsHim(), press, jump: way === 'leaf' || since < 0.12 }); p.hp = 5;
      assert.ok(!(p.grounded && p.x > big[1].x), `${way}: over after ${t.toFixed(1)} s`);
    }
  }
});

test('the third is a cliff: the hook is over his own bank, she sulks up there and comes DOWN toward him; too high for him alone, and a leap where she comes by takes him along', () => {
  const { piece, big } = toy(), L = piece.lamps[2], wall = big[2].x + big[2].width;
  assert.ok(L.x < wall && L.waits.x > wall && L.waits.y < big[3].y, 'she waits ahead of him, on the cliff');
  assert.equal(big[3].x, wall);
  for (const at of [280, 230, 186, 120]) { const t = good(2, at, {}); assert.ok(t >= 0.5, `${at} before the cliff: ${t.toFixed(2)} s`); }
});
test('nobody is told: after three misses, and once more after five, there is more time to leap and more time to let go', () => {
  for (const g of [0, 1]) { const t = [0, 3, 5].map((m) => good(g, 90, {}, m, 3)); // (her slowest pass ends at 2.6 s)
    assert.ok(t[1] > t[0] * 1.25 && t[2] > t[1] * 1.2, `throw ${g + 1}, to leap: ${t.map((q) => q.toFixed(2)).join(', ')} s`); }
  const off = (missed: number) => {
    let n = 0;
    for (let deg = 60; deg < 260; deg += 10) {
      const { sim, p, big, piece } = toy(), L = piece.lamps[0], i = piece as unknown as { flew: boolean; lits: number[] };
      sim.stand(L.jar!.x - 60, big[0].y); sim.frame({});
      piece.missed[0] = missed; piece.jar = 'hooked'; i.lits[0] = 1; i.flew = true; piece.has = true; piece.a = Math.PI; piece.m.mode = 'held'; piece.m.x = L.x - L.r; piece.m.y = L.y; p.x = L.x - L.r; p.y = L.y + 120; p.grounded = false;
      let k = NaN;
      for (let t = 0; t < 8; t += DT) { let pad: Pad = {}; if (Number.isNaN(k) && ((piece.a - Math.PI) * 180) / Math.PI >= deg) { pad = { right: true, jump: true, press: true }; k = t; } else if (t - k < 0.15) pad = { right: true, jump: true }; else if (k >= 0) pad = { right: true }; sim.frame(pad); if (t > k + 0.1 && (p.grounded || piece.has)) break; }
      if (p.grounded && p.x > big[1].x - 12) n++;
    }
    return (n * 10 * MOTH_LIGHT.round) / 360 / THROW.kind.slower ** THROW.kind.after.filter((q) => missed >= q).length;
  };
  const t = [0, 3, 5].map(off);
  assert.ok(t[0] >= 0.35 && t[1] > t[0] * 1.2 && t[2] > t[1] * 1.1, `to let go: ${t.map((q) => q.toFixed(2)).join(', ')} s`);
});
test('without her none of the three can be crossed, with two hops and the leaf', () => {
  for (const g of [0, 1, 2]) for (const start of [10, 30]) for (let second = 5; second <= 29; second += 4) {
    const { sim, p, big, piece } = toy(), e = big[g].x + big[g].width; piece.jar = 'back'; piece.m.x = -9000;
    sim.stand(e - 130, big[g].y); let n = -1;
    for (let k = 0; k < 130 && !(n > 3 && p.grounded); k++) { if (n < 0 && p.x > e - start) n = 0; else if (n >= 0) n++; piece.m.x = -9000; sim.frame(n < 0 ? { right: true } : { right: true, jump: true, press: n === 0 || n === second }); }
    assert.ok(!(p.grounded && p.x > big[g + 1].x - 12 && p.y <= big[g + 1].y + 4), `throw ${g + 1}, ${start}, ${second}`);
  }
});
test('a punch throws the jar as well as a flick, out of his paws or where it hangs before him (DIRECT-55)', () => {
  for (const near of [0, 70]) {
    const { sim, big, piece } = toy(), J = piece.lamps[0].jar!;
    sim.stand(J.x - near, big[0].y); for (let k = 0; k < 6; k++) sim.frame({});
    assert.equal(piece.jar as string, near ? 'lies' : 'paws');
    sim.frame({ punch: true }); for (let k = 0; k < 4 && (piece.jar as string) !== 'flies'; k++) sim.frame({});
    assert.equal(piece.jar, 'flies', `${near} px before it`);
  }
});
test('it flickers for its last two seconds, and never goes out while she has him on their way to it, however late he leapt', () => {
  const { sim, big, piece } = toy(), L = piece.lamps[0], i = piece as unknown as { left: number; lits: number[] };
  sim.stand(big[0].x + big[0].width - 90, big[0].y); for (let k = 0; k < 4; k++) sim.frame({});
  piece.jar = 'hooked'; i.lits[0] = 1; piece.m.mode = 'held'; piece.m.x = L.waits.x; piece.m.y = L.waits.y; piece.a = NaN;
  let warned = 0;
  for (let t = 0; t < 12 && piece.jar === 'hooked'; t += DT) { sim.frame({}); if (piece.jar === 'hooked' && i.left < 2) warned += DT; }
  assert.ok(warned > 1.8 && warned < 2.2 && piece.jar !== 'hooked', `${warned.toFixed(2)} s of warning`);
  // (he has her a moment before it would have gone out)
  const z = toy(), M = z.piece.lamps[0], j = z.piece as unknown as { left: number; lits: number[]; flew: boolean };
  z.sim.stand(z.big[0].x + z.big[0].width - 90, z.big[0].y); for (let k = 0; k < 4; k++) z.sim.frame({});
  z.piece.jar = 'hooked'; j.lits[0] = 1; z.piece.m.mode = 'held'; z.piece.has = j.flew = true; z.piece.a = NaN; z.piece.m.x = M.waits.x + 60; z.piece.m.y = M.waits.y; z.p.grounded = false;
  for (let t = 0; t < 6; t += DT) { z.sim.frame({}); assert.ok(z.piece.has && z.piece.jar === 'hooked' && z.piece.lamps.length > 0, `out after ${t.toFixed(1)} s`); }
});
test('the flicker is the light\'s own, whatever the level\'s clock says: bright to begin with, dark at least four times, and each time sooner than the last (DIRECT-55)', () => {
  assert.equal(flicker(99), 1); assert.ok(Math.abs(flicker(FLICKER) - 1) < 1e-9);
  const dark: number[] = []; for (let u = 0.004, was = 1, falls = true; u < FLICKER; u += 0.004) { const v = flicker(FLICKER - u); if (falls && v > was) { assert.ok(was < 0.3, 'really dark'); dark.push(u); falls = false; } else if (!falls && v < was) falls = true; was = v; }
  assert.ok(dark.length >= 4, `${dark.length} times`); for (let k = 2; k < dark.length; k++) assert.ok(dark[k] - dark[k - 1] < dark[k - 1] - dark[k - 2], dark.map((z) => z.toFixed(2)).join());
});
