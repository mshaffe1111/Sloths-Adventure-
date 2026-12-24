/** 7-6's last floor in gray (DIRECT-58; direct/palmHarness.ts), played on the real engine by the practice hands (tools/difficulty/palmHand.ts). */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { PALM, PALM_ROW, PALM_TOY, palmToyLayout } from './direct/palmHarness.ts';
import { chairToy } from './direct/chairsToy.ts';
import { BREATH_START, faceFaults, handTips, TIPS } from './faceStone.ts';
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

test('HIS TILES ARE HIS MONEY: spent one by one the palm has him; run over or hopped on, there is no floor left when it comes; stood still on, only Easy forgives', () => {
  for (const s of BOTH) {
    assert.equal(outs(s, 'spend', 'sure'), N, `${s}: a sure hand who spends them always goes out`);
    assert.equal(outs(s, 'both', 'ordinary'), N, `${s}: and an ordinary one who opens his leaf at the end`);
    for (const w of ['run', 'stay', 'hops'] as const) assert.equal(playPalm(s, w, 'ordinary', 1).out, false, `${s}: ${w}`);
    assert.equal(playPalm(s, 'still', 'ordinary', 1).out, s === 'easy', `${s}: still`);
  }
  // (an ordinary hand that spends them is caught nearly always on both since the hand comes for whoever falls once its fingers climb: before, on Normal, half fell through fingers they saw. 12-23)
  const n = outs('normal', 'spend', 'ordinary'), e = outs('easy', 'spend', 'ordinary');
  assert.ok(n >= N * 0.85, `Normal, an ordinary hand, no leaf: ${n} of ${N}`);
  assert.ok(e >= N * 0.9, `Easy, the same: ${e} of ${N}`);
  assert.equal(outs('normal', 'leaf', 'ordinary'), N, 'his leaf at the end of a run is money too: he hangs there till the fingers climb');
  // (planted: a palm that starts just under the world's foot is there for whoever runs)
  assert.equal(playPalm('normal', 'run', 'ordinary', 1, { ...PALM.normal, deep: 260 }).out, true);
});

test('the hand is seen coming from the first tile on: its fingertips are up out of the dark within a second, in sight both ways up, climb all the way, and are at his feet as the palm comes out of the dark', () => {
  for (const s of BOTH) {
    const T = PALM_ROW, f = palmToyLayout(s).beats[0].faces![0], l = { baseY: f.answer!.floor, shines: f.shines! }, out = l.baseY - f.shines!.out;
    assert.equal(handTips(l, { phase: 'breath', up: 0 }, 0), null, 'nothing has gone yet');
    assert.equal(handTips(l, { phase: 'shut', up: 0 }, 3), null); assert.equal(handTips(l, { phase: 'back', up: 300 }, 3), null);
    const y = (up: number, reach: number) => handTips(l, { phase: up ? 'move' : 'breath', up }, reach)!;
    assert.ok(y(0, 0.05) > T.floor + 300, 'out of the dark'); assert.ok(y(0, TIPS.rise) <= T.floor + 180, 'just in sight'); assert.ok(y(out / 2, 3) - T.floor > 90, 'half way it is still far');
    let was = Infinity; for (let k = 1; k <= 60; k++) { const up = Math.max(0, (k - 30) / 30) * out, v = y(up, k * 0.05); assert.ok(v <= was && v > T.floor, `step ${k}`); was = v; }
    // (pale and still at the bottom till the hand can have him; then they climb)
    assert.ok(y(TIPS.climbs * out, 5) > T.floor + 150 && y((TIPS.climbs + 0.2) * out, 5) < y(TIPS.climbs * out, 5) - 30);
    assert.ok(was - T.floor < 30, `${was - T.floor} px under his feet`);
    assert.equal(handTips(l, { phase: 'move', up: l.baseY - T.floor }, 5), null, 'the palm has them');
  }
  // (and played: standing on the first tile till it goes, he sees them before he has a second to think)
  const r = chairToy(PALM_TOY, (q) => palmToyLayout(q), 'normal'), face = (r.e.pieces as unknown as FacePiece[]).find((q) => q.kind === 'face')!, tile = r.platforms.filter((q) => q.type === 'fragile' && q.id !== face.rows[0].ask).sort((a, b) => a.x - b.x)[0];
  r.stand(PALM_ROW.bank + 40, PALM_ROW.floor); r.frame({}); r.frame({});
  for (let k = 0; k < 120 && !tile.broken; k++) { assert.equal(face.reach[0] ?? 0, 0, `frame ${k}`); r.frame({ right: r.p.x < tile.x + 30 }); }
  assert.ok(tile.broken); r.frame({}); assert.ok(face.reach[0] > 0);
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

test('two misses at the most: after the second the palm is there as its breath is out, and so till he is through; not before, and a miss on the bank is none', () => {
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
  for (const m of [0, 1]) assert.ok(Math.abs(soonest('normal', m) - soonest('normal', 0)) < 0.05, `${m} misses: as ever`);
  for (const m of [2, 3, 5]) assert.ok(soonest('normal', m) < BREATH_START.normal + 0.1, `${m} misses: ${soonest('normal', m).toFixed(2)} s`);
  assert.ok(soonest('normal', 0) - BREATH_START.normal > 2);
  // (played, the third time: whoever waits on the first tile till it goes, and whoever runs straight over all four)
  for (const way of ['waits', 'runs'] as const) {
    const sim = chairToy(PALM_TOY, (q) => palmToyLayout(q), 'normal'), T = PALM_ROW, face = (sim.e.pieces as unknown as FacePiece[]).find((q) => q.kind === 'face')!, l = face.rows[0], end = palmToyLayout('normal').beats[0].cracks!.at(-1)!.x1;
    const go = () => { sim.p.hp = 5; sim.stand(T.bank - 60, T.floor - T.sill); while (sim.e.standingOnId !== l.ask) sim.frame({ right: sim.p.x < T.bank + 40 }); for (let k = 0; k < 150; k++) { sim.frame({ right: sim.p.x < (way === 'waits' ? T.bank + PALM.normal.finger + 26 : end - 24) }); if (sim.p.x < T.bank) return false; if (sim.p.grounded && sim.e.standingOnId === l.stone) return true; } return false; };
    assert.deepEqual([go(), go(), go()], [false, false, true], way);
  }
});

test('what is seen coming is there: whoever falls once the fingers climb is caught, wherever over the hole, however early; before that nobody is (READ-2 and ENG-W6MUD fell through fingers they saw)', () => {
  for (const s of BOTH) for (const share of [0.1, TIPS.climbs - 0.06, TIPS.climbs + 0.01, 0.5, 0.7, 0.9]) for (const at of [0.1, 0.5, 0.9]) {
    const sim = chairToy(PALM_TOY, (q) => palmToyLayout(q), s), T = PALM_ROW, face = (sim.e.pieces as unknown as FacePiece[]).find((q) => q.kind === 'face')!, l = face.rows[0], C = palmToyLayout(s).beats[0].cracks!, x = C[0].x0 + (C.at(-1)!.x1 - C[0].x0) * at, out = l.baseY - l.shines!.out;
    sim.p.hp = 5; sim.stand(T.bank - 60, T.floor - T.sill); while (sim.e.standingOnId !== l.ask) sim.frame({ right: sim.p.x < T.bank + 40 }); sim.frame({}); sim.frame({});
    // (held over the hole till then, and let go of at the floor's own height)
    for (let k = 0; k < 400 && !(face.runs[0].phase === 'move' && face.runs[0].up >= share * out); k++) { Object.assign(sim.p, { x, y: T.floor - 60, vx: 0, vy: 0, grounded: false }); sim.frame({}); }
    for (const q of sim.platforms) if (q.type === 'fragile') q.broken = true;
    Object.assign(sim.p, { x, y: T.floor, vx: 0, vy: 0 });
    let got = false; for (let k = 0; k < 90 && !got && sim.p.x > T.bank; k++) { sim.frame({}); got = sim.p.grounded && sim.e.standingOnId === l.stone; }
    if (share > TIPS.climbs) assert.ok(got, `${s}: at ${share} of its way, over ${at} of the hole: caught`); else if (share < 0.2 && s === 'normal') assert.ok(!got, `${s} ${share}: not yet`);
  }
});
