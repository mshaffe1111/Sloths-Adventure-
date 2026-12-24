/** THE OFFENDED MOTH (moth.ts, pieces/mothPiece.ts; ENG-W5F) in 8-5's gray toy, on the real engine: what the lead asked of it on 12-24 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { DT } from './realPlay.ts';
import { chairToy } from './direct/chairsToy.ts';
import { FIRST_GAP, MOTH_TOY, mothLayout, type MothPart } from './direct/mothHarness.ts';
import { BUD, MOTH, budOpens, budUnder, newMoth, stepMoth, takeMoth } from './moth.ts';
import type { MothPiece } from './pieces/mothPiece.ts';
import { playMoth } from '../../tools/difficulty/mothHand.ts';

const toy = (part: MothPart) => { const sim = chairToy(MOTH_TOY, (z) => mothLayout(part, z), 'normal'); return { sim, piece: (sim.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'moth') as unknown as MothPiece, edge: Math.min(...sim.platforms.map((q) => q.x + q.width)), floor: sim.platforms[0].y }; };

test('a bud begins to open half a second before a kick is right, and stands wide just while it is', () => {
  const m = newMoth({ x: 0, y: 0, x1: 900, buds: [{ x: 300, y: 250, on: 100 }] });
  takeMoth(m, MOTH.carry.on, 0);
  let began = NaN, right = NaN, t = 0;
  for (; m.x < 420; t += DT) {
    stepMoth(m, DT);
    const w = budOpens(m, 0);
    if (w > 0 && Number.isNaN(began)) began = t;
    if (budUnder(m) === 0 && Number.isNaN(right)) right = t;
    assert.equal(w === 1, budUnder(m) === 0, `wide ${w} at ${m.x.toFixed(0)}`);
  }
  assert.ok(Math.abs(right - began - BUD.opens) <= 2 * DT, `began ${(right - began).toFixed(2)} s before`);
  assert.equal(budOpens(m, 0), 0);
});

test('no jump of his own comes near the first gap’s far bank: 200 px short and more, his paws counted', () => {
  let best = 0;
  for (let late = 4; late <= 34; late += 3) {
    const { sim, piece, edge, floor } = toy('first'), p = sim.p;
    piece.moths.length = 0; sim.platforms.splice(1);
    sim.stand(edge - 300, floor);
    for (let k = 0, air = 0; k < 300 && p.y < floor + 200; k++) {
      const jump = p.grounded && !air && p.x > edge - 10;
      if (jump || air) air++;
      sim.frame({ right: true, jump: air > 0, press: jump || air === late });
      if (air > 1 && p.y <= floor - FIRST_GAP.up + 118) best = Math.max(best, p.x - edge);
    }
  }
  assert.ok(best > 200 && best < FIRST_GAP.gap - 200, `he gets ${best.toFixed(0)} of ${FIRST_GAP.gap}`);
});

test('a fall at the first gap costs no heart and puts him back on its bank; at the next one it costs a heart', () => {
  for (const [part, cost] of [['first', 0], ['stairs', 1]] as const) {
    const { sim, piece, edge, floor } = toy(part), p = sim.p, hp = p.hp;
    sim.stand(edge - 60, floor); piece.step(DT, sim.e.pieceHost as never);
    let fell = false;
    for (let k = 0; k < 400 && !(fell && p.grounded); k++) { sim.frame({ right: !fell && p.x < edge + 30 }); if (p.y > floor + 100) fell = true; }
    assert.ok(fell && p.grounded && p.x < edge, `${part}: back on his bank`);
    assert.equal(hp - p.hp, cost, part);
  }
});

test('put back with his thumb still held right he stands; a new push moves him', () => {
  for (const part of ['first', 'stairs'] as const) {
    const { sim, edge, floor } = toy(part), p = sim.p;
    sim.stand(edge - 60, floor);
    let falls = 0, was = false;
    for (let k = 0; k < 300; k++) { sim.frame({ right: true }); const deep = p.y > floor + 100; if (deep && !was) falls++; was = deep; }
    assert.equal(falls, 1, `${part}: he fell ${falls} times`);
    const x = p.x;
    for (let k = 0; k < 3; k++) sim.frame({});
    for (let k = 0; k < 6; k++) sim.frame({ right: true });
    assert.ok(p.x > x + 10, `${part}: he goes again`);
  }
});

test('never a gap without its moth: gone for good or not, she is back where she waits once he stands before her', () => {
  const { sim, piece, edge, floor } = toy('stairs'), m = piece.moths[0];
  sim.stand(edge - 120, floor);
  for (const mode of ['away', 'gone', 'looks', 'back', 'shut'] as const) { m.mode = mode; m.t = 0; m.x = m.row.x + 3000; m.y = m.row.y - 2000; for (let k = 0; k < 60; k++) sim.frame({}); assert.equal(m.mode, 'wait', mode); }
});

test('who only waits on the shut bud is shown upward, and any flick later still bursts it; she sets him down on top, whatever his thumb does', () => {
  for (const push of ['left', 'right'] as const) {
    const { sim, piece, floor } = toy('stairs'), p = sim.p, m = piece.moths[0], b = m.row.buds[1];
    m.x = b.x; m.y = b.y - MOTH.tall; m.bud = 1; m.spent[1] = true; m.mode = 'shut'; m.t = 0;
    p.x = b.x + 20; p.y = b.y - 160; p.vx = p.vy = 0; p.grounded = false;
    for (let k = 0; k < 300; k++) sim.frame({});
    assert.ok(piece.stand && Math.abs(p.x - b.x) < 4, 'he stands on it still');
    sim.frame({ press: true, jump: true });
    let t = 0;
    for (; t < 4 && !p.grounded; t += DT) sim.frame({ [push]: true });
    assert.ok(p.grounded && p.y === m.row.lift!.y && p.x > m.row.x1 + 60, `${push}: ${p.x.toFixed(0)}, ${p.y.toFixed(0)} after ${t.toFixed(1)} s`);
    assert.ok(t < 3.2 && p.y < floor - 400);
  }
});

test('a thumb that leans back to stay over her and one that stays pushed on both meet her again, in every gap', () => {
  for (const part of ['first', 'stairs', 'last'] as const) for (const way of ['back', 'stay'] as const) for (const late of [0.3, 0.5]) for (let seed = 1; seed <= 3; seed++) { const q = playMoth(part, way, late, seed); assert.ok(q.over && q.total <= 3, `${part}, ${way}, ${late} s, seed ${seed}: ${q.over ? 'over' : 'not over'}, ${q.total} misses`); }
});

for (const part of ['first', 'stairs', 'last'] as const) test(`${part}: both hands get over, and mashing or holding right never does`, () => {
  for (const late of [0.3, 0.5]) for (let seed = 1; seed <= 4; seed++) { const q = playMoth(part, 'wait', late, seed); assert.ok(q.over && q.total <= 4, `${late} s, seed ${seed}: ${q.over ? 'over' : 'not over'}, ${q.total} misses`); }
  for (const way of ['mash', 'mashleaf', 'run'] as const) for (let seed = 1; seed <= 2; seed++) assert.equal(playMoth(part, way, 0.3, seed, 40).over, false, `${way} ${seed}`);
});
