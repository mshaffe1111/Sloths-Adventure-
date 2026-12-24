/** 7-6's last floor in gray (DIRECT-58; direct/palmHarness.ts), played on the real engine by the practice hands (tools/difficulty/palmHand.ts). */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { PALM, PALM_ROW, PALM_TOY, palmToyLayout } from './direct/palmHarness.ts';
import { chairToy } from './direct/chairsToy.ts';
import { faceFaults, shineHead, shineWalls } from './faceStone.ts';
import type { FacePiece } from './pieces/facePiece.ts';
import { wholeFaults } from './pieces/wholePiece.ts';
import { playPalm, type Way } from '../../tools/difficulty/palmHand.ts';
import type { Who } from '../../tools/difficulty/hand.ts';
import type { Setting } from './direct/lay.ts';

const BOTH = ['normal', 'easy'] as const, N = 40;
const outs = (s: Setting, w: Way, who: Who, d = PALM[s]) => Array.from({ length: N }, (_, k) => playPalm(s, w, who, k + 1, d)).filter((q) => q.out).length;

test('the finger bends away under him, so nobody waits on it; the tiles and the palm start by his own foot, and a put-back makes all of it whole', () => {
  for (const s of BOTH) {
    const sim = chairToy(PALM_TOY, (q) => palmToyLayout(q), s), T = PALM_ROW, face = (sim.e.pieces as unknown as FacePiece[]).find((q) => q.kind === 'face')!, l = face.rows[0];
    const ask = sim.platforms.find((q) => q.id === l.ask)!, palm = sim.platforms.find((q) => q.id === l.stone)!, tiles = sim.platforms.filter((q) => q.type === 'fragile' && q.id !== l.ask), hp = sim.p.hp;
    sim.stand(T.bank - 90, T.floor - T.sill);
    for (let k = 0; k < 120; k++) sim.frame({});
    assert.deepEqual([face.runs[0].phase, ask.broken ?? false, tiles.some((q) => q.broken)], ['shut', false, false], 'nothing runs without him');
    while (sim.e.standingOnId !== l.ask) sim.frame({ right: sim.p.x < T.bank + 40 });
    const t = sim.t;
    while (!ask.broken) sim.frame({});
    assert.ok(Math.abs(sim.t - t - PALM[s].bends) < 0.08, `it went after ${(sim.t - t).toFixed(2)} s`);
    // he falls, and is back on the sill with everything whole: a heart gone, on Easy none
    for (let k = 0; k < 60 && !(sim.p.grounded && sim.p.x < T.bank); k++) sim.frame({});
    assert.ok(sim.p.x < T.bank && sim.p.y === T.floor - T.sill, 'back on the sill');
    assert.deepEqual([face.runs[0].phase, ask.broken ?? false, tiles.some((q) => q.broken), palm.y, sim.p.hp], ['shut', false, false, l.baseY, hp - (s === 'normal' ? 1 : 0)]);
  }
});

test('HIS TILES ARE HIS MONEY: spent one by one the palm has him; run over, stood still on or hopped on, there is no floor left when it comes', () => {
  for (const s of BOTH) {
    assert.equal(outs(s, 'spend', 'sure'), N, `${s}: a sure hand who spends them always goes out`);
    assert.equal(outs(s, 'both', 'ordinary'), N, `${s}: and an ordinary one who opens his leaf at the end`);
    for (const w of ['run', 'stay', 'still', 'hops'] as const) assert.equal(playPalm(s, w, 'ordinary', 1).out, false, `${s}: ${w}`);
  }
  // Normal is a place to judge, Easy forgives
  const n = outs('normal', 'spend', 'ordinary'), e = outs('easy', 'spend', 'ordinary');
  assert.ok(n >= N * 0.3 && n <= N * 0.75, `Normal, an ordinary hand, no leaf: ${n} of ${N}`);
  assert.ok(e >= N * 0.9, `Easy, the same: ${e} of ${N}`);
  assert.equal(outs('normal', 'leaf', 'ordinary'), 0, 'the leaf after a run does not pay for all of it');
  // (planted: a palm that starts just under the world's foot is there for whoever runs)
  assert.equal(playPalm('normal', 'run', 'ordinary', 1, { ...PALM.normal, deep: 260 }).out, true);
});

test('the light under him tells him when: it stands at his feet as the palm comes out of the dark, and is gone when nothing is on its way', () => {
  for (const s of BOTH) {
    const T = PALM_ROW, f = palmToyLayout(s).beats[0].faces![0], l = { baseY: f.answer!.floor, shines: f.shines! }, lost = T.floor + T.hole + 120;
    assert.equal(shineHead(l, { phase: 'breath', up: 0 }), null);
    assert.equal(shineHead(l, { phase: 'move', up: 0 }), T.floor + T.hole);
    assert.ok(shineHead(l, { phase: 'move', up: l.baseY - lost - 40 })! > T.floor);
    assert.equal(shineHead(l, { phase: 'move', up: l.baseY - lost }), T.floor);
    assert.equal(shineHead(l, { phase: 'move', up: l.baseY - T.floor + 1 }), null);
    // (its walls are ahead of it: whoever ran straight on falls past them lit, from the first moment, and up to the floor he fell from before he is lost)
    assert.equal(shineWalls(l, { phase: 'breath', up: 0 }), null);
    const at0 = shineWalls(l, { phase: 'move', up: 0 })!, lostAt = shineWalls(l, { phase: 'move', up: 0.8 * PALM[s].speed })!;
    assert.ok(at0.y < T.floor + T.hole * 0.65 && at0.u >= 0.5); assert.equal(lostAt.y, T.floor); assert.ok(lostAt.y < shineHead(l, { phase: 'move', up: 0.8 * PALM[s].speed })!);
  }
});

test('there is no way to step on the finger, step back and wait in safety: he drops to it down a shaft, and a finger with ground beside it is refused', () => {
  const f = palmToyLayout('normal').beats[0].faces![0], x = PALM_ROW.bank, F = PALM_ROW.floor, S = F - PALM_ROW.sill, bed = { x0: 0, x1: 2000, y: f.answer!.floor };
  assert.deepEqual(faceFaults(f, [{ x0: 0, x1: x, y: S }, bed], 9000), []);
  assert.match(faceFaults(f, [{ x0: 0, x1: x, y: F }, bed], 9000).join(), /step back/);
  // (and played: from the finger he jumps for all he is worth and never gets back up to the sill)
  for (const s of BOTH) for (const turn of [0, 4, 9]) {
    const sim = chairToy(PALM_TOY, (q) => palmToyLayout(q), s), ask = (sim.e.pieces as unknown as FacePiece[]).find((q) => q.kind === 'face')!.rows[0].ask, T = PALM_ROW;
    sim.stand(T.bank - 60, S);
    for (let k = 0; k < 90 && sim.e.standingOnId !== ask; k++) sim.frame({ right: sim.p.x < T.bank + 40 });
    assert.equal(sim.e.standingOnId, ask, 'the shaft takes him to the finger');
    for (let k = 0; k < turn; k++) sim.frame({});
    let up = 0;
    for (let k = 0, hp = sim.p.hp; k < 45 && sim.p.hp === hp && sim.p.x > T.bank; k++) { sim.frame({ left: true, jump: true, press: k === 0 || k === 11 }); up = Math.max(up, F - sim.p.y); }
    assert.ok(up < T.sill - 30, `he got ${up.toFixed(0)} px up`);
  }
});

test('seen before he drops: from the edge of the sill the finger, all four tiles and the hole under them are on the screen, upright and sideways', () => {
  for (const s of BOTH) {
    const L = palmToyLayout(s), r = L.beats[0].whole!, c = L.beats[0].cracks!, f = L.beats[0].faces![0], T = PALM_ROW;
    assert.ok(r.x0 <= T.bank - 100 && r.x1 >= c.at(-1)!.x1 && r.x0 < f.x && r.y0 <= T.floor - T.sill - 89 && r.y1 >= T.floor + 150);
    assert.deepEqual(wholeFaults(r), []);
  }
});

test('nobody is stuck there for good: after the third miss the palm comes as soon as on Easy, and so till he is through; not before, and a miss on the bank is none', () => {
  // when it can catch him, after so many misses (s after his foot on the finger): each miss a stand on the finger till it goes
  const soonest = (s: Setting, misses: number) => {
    const sim = chairToy(PALM_TOY, (q) => palmToyLayout(q), s), T = PALM_ROW, face = (sim.e.pieces as unknown as FacePiece[]).find((q) => q.kind === 'face')!, l = face.rows[0], palm = sim.platforms.find((q) => q.id === l.stone)!;
    for (let m = 0; m <= misses; m++) {
      sim.p.hp = 5; // (his last heart would be a life: another put-back)
      sim.stand(T.bank - 60, T.floor - T.sill);
      while (sim.e.standingOnId !== l.ask) sim.frame({ right: sim.p.x < T.bank + 40 });
      const t = sim.t;
      if (m === misses) { while (palm.y > T.floor + T.hole + 120 && sim.t - t < 12) { sim.p.y = T.floor - 200; sim.p.vy = 0; sim.frame({}); } return sim.t - t; }
      for (let k = 0; k < 90 && !(sim.p.grounded && sim.p.x < T.bank); k++) sim.frame({});
    }
    return NaN;
  };
  const easy = soonest('easy', 0);
  for (const m of [0, 1, 2]) assert.ok(Math.abs(soonest('normal', m) - soonest('normal', 0)) < 0.05, `${m} misses: as ever`);
  for (const m of [3, 4, 6]) assert.ok(Math.abs(soonest('normal', m) - easy) < 0.1, `${m} misses: ${soonest('normal', m).toFixed(2)} s, Easy ${easy.toFixed(2)}`);
  assert.ok(soonest('normal', 0) - easy > 0.8);
});
