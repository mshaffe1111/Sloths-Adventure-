/** 7-6's last floor in gray (DIRECT-58; direct/palmHarness.ts), played on the real engine by the practice hands (tools/difficulty/palmHand.ts). */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { PALM, PALM_ROW, PALM_TOY, palmToyLayout } from './direct/palmHarness.ts';
import { chairToy } from './direct/chairsToy.ts';
import { faceFaults, shineHead } from './faceStone.ts';
import type { FacePiece } from './pieces/facePiece.ts';
import { playPalm, type Way } from '../../tools/difficulty/palmHand.ts';
import type { Who } from '../../tools/difficulty/hand.ts';
import type { Setting } from './direct/lay.ts';

const BOTH = ['normal', 'easy'] as const, N = 40;
const outs = (s: Setting, w: Way, who: Who, d = PALM[s]) => Array.from({ length: N }, (_, k) => playPalm(s, w, who, k + 1, d)).filter((q) => q.out).length;

test('the finger bends away under him, so nobody waits on it; the tiles and the palm start by his own foot, and a put-back makes all of it whole', () => {
  for (const s of BOTH) {
    const sim = chairToy(PALM_TOY, (q) => palmToyLayout(q), s), T = PALM_ROW, face = (sim.e.pieces as unknown as FacePiece[]).find((q) => q.kind === 'face')!, l = face.rows[0];
    const ask = sim.platforms.find((q) => q.id === l.ask)!, palm = sim.platforms.find((q) => q.id === l.stone)!, tiles = sim.platforms.filter((q) => q.type === 'fragile' && q.id !== l.ask), hp = sim.p.hp;
    sim.stand(T.bank - 90, T.floor);
    for (let k = 0; k < 120; k++) sim.frame({});
    assert.deepEqual([face.runs[0].phase, ask.broken ?? false, tiles.some((q) => q.broken)], ['shut', false, false], 'nothing runs without him');
    while (sim.e.standingOnId !== l.ask) sim.frame({ right: true });
    const t = sim.t;
    while (sim.e.standingOnId === l.ask && sim.p.x < T.bank + 30) sim.frame({ right: true });
    while (!ask.broken) sim.frame({});
    assert.ok(Math.abs(sim.t - t - PALM[s].bends) < 0.08, `it went after ${(sim.t - t).toFixed(2)} s`);
    // he falls, and is back on the bank with everything whole: a heart gone, on Easy none
    for (let k = 0; k < 60 && !(sim.p.grounded && sim.p.x < T.bank); k++) sim.frame({});
    assert.ok(sim.p.x < T.bank && sim.p.y === T.floor, 'back on the bank');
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
  }
});

test('a finger that bends away is refused where no floor ends beside it', () => {
  const f = palmToyLayout('normal').beats[0].faces![0], x = PALM_ROW.bank, F = PALM_ROW.floor, bed = { x0: 0, x1: 2000, y: f.answer!.floor };
  assert.deepEqual(faceFaults(f, [{ x0: 0, x1: x, y: F }, bed], 9000), []);
  assert.match(faceFaults(f, [{ x0: 0, x1: x - 40, y: F }, bed], 9000).join(), /bends away/);
});
