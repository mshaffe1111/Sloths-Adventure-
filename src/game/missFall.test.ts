/** A miss that costs a heart, by height (missFall.ts; ENG-W6LEAF, for 7-2): in the real engine, by thumb.  npx tsx --test src/game/missFall.test.ts */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import type { Pad, RealPlay } from './realPlay.ts';
import { chairToy } from './direct/chairsToy.ts';
import { layDirect, type DirectLayout, type Setting } from './direct/lay.ts';
import { CLIMB_TOY } from './direct/climbStonesHarness.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { MISS, missFaults, newMissRun, stepMiss, type MissFloorRow } from './missFall.ts';
import { sound } from './audio.ts';
import type { MissFallPiece } from './pieces/missFallPiece.ts';

const G = 1400, UP = { low: 165, high: 248, top: 412 } as const, AT = { low: 260, high: 460, top: 660 } as const, FREE = 900;
/** a floor with three ledges over it as high as a storey's stones, and the same again (from x 900) on a floor with no row */
const shaft = (rows: MissFloorRow[] = [{ x0: 0, x1: FREE - 1, y: G }]) => (_s: Setting): DirectLayout => ({
  width: 1900, height: G + 200, spawn: { x: 90, floor: G }, exit: { x: 1820, floor: G }, gray: true,
  beats: [{ name: 'the shaft', x0: 0, x1: 1900, missFloors: rows, floors: [{ x0: 0, x1: 1900, y: G, style: 'moss_stone' }, ...[0, FREE].flatMap((d) => (['low', 'high', 'top'] as const).map((k) => ({ x0: d + AT[k] - 50, x1: d + AT[k] + 50, y: G - UP[k], thin: 24, style: 'moss_stone' as const })))] }],
});
const toy = (s: Setting, rows?: MissFloorRow[]) => { const sim = chairToy(CLIMB_TOY, shaft(rows), s); sim.safe = false; sim.p.invincibleTimer = 0; return { sim, piece: (sim.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'missFall') as unknown as MissFallPiece }; };
const until = (sim: RealPlay, pad: Pad, ok: () => boolean, cap = 5) => { const t0 = sim.t; while (!ok() && sim.t - t0 < cap) sim.frame(pad); assert.ok(ok(), `not within ${cap} s (x ${Math.round(sim.p.x)}, y ${Math.round(sim.p.y)})`); };
/** he stands on that ledge, walks off its right end, and lies on the floor; what he has left */
const off = (q: ReturnType<typeof toy>, k: keyof typeof AT, d = 0) => { const { sim } = q; sim.stand(d + AT[k], G - UP[k]); sim.frame({}); sim.frame({}); until(sim, { right: true }, () => !sim.p.grounded); until(sim, { right: true }, () => sim.p.grounded && sim.p.y === G); return sim.p.hp; };

test('off the ledge at 165 nothing, off the one at 248 one heart, off the one at 412 one heart too; he stays where he fell, and no life goes', () => {
  for (const [k, cost] of [['low', 0], ['high', 1], ['top', 1]] as const) {
    const q = toy('normal'), { sim } = q, full = sim.p.hp, lives = sim.e.lives;
    // (its heart is gone a step after his feet are down)
    off(q, k); const x = sim.p.x; sim.wait(1.6);
    assert.equal(full - sim.p.hp, cost, `off the ledge at ${UP[k]}`);
    assert.equal(sim.e.lives, lives);
    assert.ok(sim.p.x > x - 2 && sim.p.x < x + 20 && sim.p.y === G && sim.p.grounded, `he stays there: ${Math.round(sim.p.x - x)} px on, y ${sim.p.y}`);
    assert.equal(q.piece.log.length, cost, 'once for one fall, the little jolt after it is none');
  }
});

test('Easy: never. A floor with no row: never', () => {
  const e = toy('easy'), full = e.sim.p.hp;
  off(e, 'top'); e.sim.wait(0.5); assert.equal(e.sim.p.hp, full);
  const n = toy('normal'), all = n.sim.p.hp;
  off(n, 'top', FREE); n.sim.wait(0.5); assert.equal(n.sim.p.hp, all);
});

test('his own hop costs nothing, both his jumps, from the floor and from the ledge at 165 down to it, though he comes from over 200 px', () => {
  for (const [x, y] of [[90, G], [AT.low, G - UP.low]] as const) {
    const q = toy('normal'), { sim } = q, full = sim.p.hp;
    sim.stand(x, y); sim.frame({}); sim.frame({});
    let top = y;
    for (let i = 0; i < 150 && !(i > 6 && sim.p.grounded); i++) { sim.frame({ press: i === 0 || i === 12, jump: true, left: y < G && sim.p.x > 140 }); top = Math.min(top, sim.p.y); }
    until(sim, { left: y < G && sim.p.x > 140 }, () => sim.p.grounded && sim.p.y === G); sim.wait(0.3);
    assert.ok(G - top > (y < G ? MISS.from : 100), `he was up at ${Math.round(G - top)}`);
    assert.ok(sim.p.x < FREE - 40, 'and came down on the floor that asks it');
    assert.equal(sim.p.hp, full);
  }
});

test('two falls are two hearts', () => {
  const q = toy('normal'), { sim } = q, full = sim.p.hp;
  off(q, 'high'); sim.wait(2); off(q, 'top'); sim.wait(2);
  assert.equal(full - sim.p.hp, 2);
});

test('the rule: thrown by a nose never, till something else has held him; let go of a rope from its height; set down elsewhere is no fall', () => {
  const rows = [{ x0: 0, x1: 500, y: 1000 }], him = (y: number, o = {}) => ({ x: 100, y, grounded: false, held: false, nose: false, ...o }), on = { grounded: true };
  const down = (r: ReturnType<typeof newMissRun>, a: number, b: number, easy = false) => { for (let y = a; y < b; y += 30) assert.equal(stepMiss(r, rows, him(y), easy), false); return stepMiss(r, rows, him(b, on), easy); };
  const r = newMissRun();
  stepMiss(r, rows, him(600, { ...on, nose: true }), false); assert.equal(down(r, 600, 1000), false, 'out of a sneeze');
  stepMiss(r, rows, him(940, { ...on, nose: true }), false); down(r, 940, 700); stepMiss(r, rows, him(700, on), false); assert.equal(down(r, 700, 1000), true, 'a stone has held him since');
  const h = newMissRun(); stepMiss(h, rows, him(720, { held: true }), false); assert.equal(down(h, 720, 1000), true, 'let go of a rope 280 px up');
  const e = newMissRun(); stepMiss(e, rows, him(720, { held: true }), true); assert.equal(down(e, 720, 1000, true), false, 'Easy');
  const s = newMissRun(); stepMiss(s, rows, him(300, on), false); assert.equal(stepMiss(s, rows, him(1000, on), false), false, 'put back by a flag');
});

test('a bad row throws in plain words, and a level without one has no such piece', () => {
  const lay = (rows: MissFloorRow[]) => layDirect(threadFixtureLevel(CLIMB_TOY), shaft(rows)('normal'), 'normal');
  assert.throws(() => lay([{ x0: 0, x1: 300, y: G - 50 }]), /no floor of the level lies there/);
  assert.throws(() => lay([{ x0: 300, x1: 300, y: G }]), /no width/);
  assert.throws(() => lay([{ x0: 0, x1: 300, y: G, from: 40 }]), /hop off a step/);
  assert.equal(lay([]).missFloors, undefined);
  assert.deepEqual(missFaults({ x0: 0, x1: 9, y: 5 }, [{ x0: 0, x1: 9, y: 5 }]), []);
});

test('the one that costs him is heard: he comes down hard, and it hurts; one that costs nothing is not', () => {
  const said: string[] = [], was = { land: sound.playLand, hurt: sound.playPlayerHurt };
  sound.playLand = (s = 0.4) => { if (s >= 1) said.push('thud'); }; sound.playPlayerHurt = () => { said.push('hurt'); };
  try {
    for (const [k, heard] of [['low', []], ['high', ['thud', 'hurt']]] as const) { said.length = 0; const q = toy('normal'); off(q, k); q.sim.wait(1); assert.deepEqual(said, heard, k); }
  } finally { sound.playLand = was.land; sound.playPlayerHurt = was.hurt; }
});
