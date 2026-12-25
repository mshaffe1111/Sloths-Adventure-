/** HE THROWS THE LIGHT (pieces/mothLightPiece.ts THROW; ENG-W5F): 8-5's thrown jar in gray, on the real engine; the lead's conditions of 12-24 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { DT, type Pad } from './realPlay.ts';
import { chairToy } from './direct/chairsToy.ts';
import { MOTH_TOY, mothLayout } from './direct/mothHarness.ts';
import type { MothLightPiece } from './pieces/mothLightPiece.ts';

const toy = () => { const sim = chairToy(MOTH_TOY, (z) => mothLayout('throw', z), 'normal'), big = sim.platforms.filter((q) => q.height > 120).sort((a, b) => a.x - b.x); return { sim, p: sim.p, big, piece: (sim.e.pieces as unknown as MothLightPiece[]).find((q) => q.kind === 'mothLight')! }; };
/** at gap g he stands `at` px before the edge, throws, and flicks `wait` s after the light is on (under 0: never), the finger off after 0.12 s, with this thumb */
const leap = (g: number, at: number, wait: number, thumb: Pad, cap = 12) => {
  const { sim, p, big, piece } = toy(), edge = big[g].x + big[g].width, L = piece.lamps[g];
  sim.stand(L.jar!.x - 60, big[g].y);
  let lit = NaN, thrown = false, leapt = NaN, over = NaN, out = NaN;
  for (let t = 0; t < cap; t += DT) {
    let pad: Pad = {};
    if (piece.jar === 'lies' && !thrown) pad = { right: true };
    else if (piece.jar === 'paws') { if (p.x < edge - at) pad = { right: true }; else if (Math.abs(p.vx) < 30 && piece.m.mode === 'wait') { pad = { press: true, jump: true }; thrown = true; } }
    if (piece.jar === 'hooked' && Number.isNaN(lit)) lit = t;
    if (lit >= 0 && Number.isNaN(over) && piece.m.x > p.x) over = t - lit;
    if (lit >= 0 && piece.jar === 'lies' && Number.isNaN(out)) out = t - lit;
    if (wait >= 0 && lit >= 0 && Number.isNaN(leapt) && t - lit >= wait) { pad = { ...thumb, press: true, jump: true }; leapt = t; } else if (leapt >= 0) pad = { ...thumb, jump: t - leapt < 0.12 };
    sim.frame(pad);
    if (piece.has) return { end: 'with her', over, out, sim, p, piece };
    if (piece.log.some((l) => l.what === 'fell')) return { end: 'fell', over, out, sim, p, piece };
    if (wait >= 0 && t - leapt > 0.3 && p.grounded) return { end: 'back', over, out, sim, p, piece };
  }
  return { end: 'stands', over, out, sim, p, piece };
};
const good = (g: number, at: number, thumb: Pad) => { let n = 0; for (let w = 0.1; w < 2; w += DT) if (leap(g, at, w, thumb).end === 'with her') n++; return n * DT; };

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
  assert.equal(q.end, 'fell');
  sim.stand(big[0].x + 300, big[0].y); assert.equal(p.hp, hp); void piece;
  for (let t = 0; t < 2; t += DT) q.piece.step(DT, (sim.e as unknown as { pieceHost: never }).pieceHost);
  assert.equal(q.piece.jar, 'lies');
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
