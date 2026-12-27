/**
 * THE BREATH OF A STONE WITH A FACE (stoneBreath.ts, pieces/facePiece.ts; ENG-W6MUD; reference/design/v2/w7-breath.md): in for as long as he waits, out as it
 * moves, on the stone's own clock. What it sounds like is for ears; what is asked here is when.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { BREATH, breathAt, StoneBreath } from './stoneBreath.ts';
import type { AudioCore } from './core.ts';
import { toySim } from '../../tools/difficulty/faceHand.ts';
import { FACE_ROW } from '../game/direct/faceHarness.ts';
import { FacePiece } from '../game/pieces/facePiece.ts';
import { setBreath } from '../game/faceStone.ts';
import { sound } from '../game/audio.ts';

/** a page's audio, written down: what each parameter was told, and which sources run */
function books() {
  const ctx = { currentTime: 0 }, running = new Set<object>(), gains: Array<{ said: Array<[number, number]> }> = [];
  const param = () => { const p = { value: 0, said: [] as Array<[number, number]>, cancelScheduledValues() {}, setValueAtTime(v: number, t: number) { p.said.push([t, v]); }, setTargetAtTime(v: number, t: number) { p.said.push([t, v]); }, linearRampToValueAtTime(v: number, t: number) { p.said.push([t, v]); }, exponentialRampToValueAtTime(v: number, t: number) { p.said.push([t, v]); } }; return p; };
  const node = (more: object = {}) => ({ connect() {}, disconnect() {}, ...more });
  const source = () => { const s = node({ start() { running.add(s); }, stop() { running.delete(s); } }); return s; };
  const gain = () => { const g = param(); gains.push(g); return node({ gain: g }); };
  const core = { ctx: Object.assign(ctx, { createBufferSource: source, createBiquadFilter: () => node({ frequency: param(), Q: param() }), createGain: gain, createStereoPanner: () => node({ pan: param() }) }), sfx: {}, pinkNoise: {}, noiseSource: () => { const s = source(); running.add(s); return s; }, withReverb: () => node({ gain: param() }) };
  return { core: core as unknown as AudioCore, ctx, running, gains };
}

test('it rises and grows all the way, from under the bed, and stops a tenth of a second before the stone moves', () => {
  let was = breathAt(0, 2);
  assert.ok(was.gain < BREATH.peak / 7, 'nobody hears it begin');
  for (let u = 0.05; u < 0.95; u += 0.05) { const q = breathAt(u, 2 * (1 - u)); assert.ok(q.f > was.f && q.gain > was.gain); was = q; }
  assert.ok(was.gain > BREATH.peak * 0.8);
  assert.equal(breathAt(0.96, 0.08).gain, 0, 'held');
  assert.ok(breathAt(0, 2).f >= 400 && BREATH.out[1] >= 350, 'nothing a small speaker loses');
});

test('two at once and never a third, in or out; a breath that nobody goes on with is silent by itself; cut, none is left', () => {
  const b = books(), s = new StoneBreath(b.core);
  s.in('a', 0.1, 1.8); s.in('b', 0.1, 1.8); s.in('c', 0.1, 1.8);
  assert.equal(s.breathing, 2);
  const n = b.running.size;
  s.out('c');
  assert.equal(b.running.size, n, 'the third was silent all along');
  // (each step says when it ends, unless the next one comes)
  const said = b.gains[0].said.at(-1)!;
  assert.deepEqual([said[1], Math.abs(said[0] - BREATH.lost) < 1e-9], [0, true]);
  s.out('a');
  assert.equal(s.breathing, 1);
  s.stop();
  assert.equal(s.breathing, 0);
});

test('on the engine: in every step he waits, on the stone\'s clock, out on the frame it moves; trodden on again it does not start over; held while the game is; its switch', () => {
  const keep = [sound.breathIn, sound.breathOut, sound.cutBreath] as const, ins: Array<{ t: number; u: number; left: number }> = [], outs: number[] = [];
  let cuts = 0, now = () => 0;
  sound.breathIn = (_k, u, left) => { ins.push({ t: now(), u, left }); };
  sound.breathOut = () => { outs.push(now()); };
  sound.cutBreath = () => { cuts++; };
  try {
    for (const [setting, secs] of [['normal', 2], ['easy', 2.5]] as const) {
      ins.length = outs.length = 0;
      const { sim, piece } = toySim(setting, secs);
      now = () => sim.t;
      sim.stand(FACE_ROW.one, FACE_ROW.floor);
      for (let k = 0; k < 30; k++) sim.frame({});
      // a hop on it, and down again: it heard him already
      sim.frame({ press: true, jump: true });
      for (let k = 0; k < 60; k++) sim.frame({});
      const heard = piece.log.find((q) => q.what === 'heard')!.t, moved = piece.log.find((q) => q.what === 'move')!.t;
      assert.equal(outs.length, 1, setting);
      assert.ok(Math.abs(outs[0] - moved) < 0.04, 'out as it moves');
      assert.ok(Math.abs(moved - heard - secs) < 0.07);
      assert.ok(ins.length >= secs * 30 - 3 && ins.every((q, i) => !i || (q.u > ins[i - 1].u && q.t - ins[i - 1].t < 0.04)), 'every step, onward only');
      assert.ok(ins.every((q) => Math.abs(q.left - (secs - (q.t - heard))) < 0.07), 'how long is left is the stone\'s own');
      const c = cuts;
      piece.respawn(sim.e.pieceHost);
      assert.ok(cuts > c, 'a put-back cuts it');
    }
    FacePiece.breathes = false;
    ins.length = outs.length = 0;
    const { sim } = toySim('normal', 2);
    sim.stand(FACE_ROW.one, FACE_ROW.floor);
    for (let k = 0; k < 90; k++) sim.frame({});
    assert.deepEqual([ins.length, outs.length], [0, 0]);
  } finally { [sound.breathIn, sound.breathOut, sound.cutBreath] = keep; FacePiece.breathes = true; setBreath(null); }
});
