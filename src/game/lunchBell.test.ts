/**
 * THE LUNCH BELL AND THE QUIET BIRDS (lunchBell.ts, pieces/bellPiece.ts, audio/farBell.ts, audio/ambience.ts hush; ENG-W6MUD):
 *   once          it rings as he passes its place, once a play, not again after a put-back; or once its moment has come, that long after
 *   the birds     gone within a second, away about four, then one call, another, another; a pause, a put-back or another level brings them back at once
 *   the settings  muted, or no sound yet: nothing is made at all; it plays into the effects' own bus
 *   the rows      bellFaults throws on each bad row, in words
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { RealPlay, withFixtureConfig, type Pad } from './realPlay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect, type DirectLayout } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { DOT_PLACE_TOY, dotPlaceRow, dotPlaceToyLayout } from './direct/dotPlaceHarness.ts';
import { JACK_DOWN } from './jackfruit.ts';
import { BELL_RANG, type BellRow } from './lunchBell.ts';
import { sound } from './audio.ts';
import { setDifficulty } from './difficulty.ts';
import { Ambience, HUSH } from '../audio/ambience.ts';
import { FarBell } from '../audio/farBell.ts';
import { Conductor } from '../audio/conductor.ts';
import type { AudioCore } from '../audio/core.ts';

function onToy<R>(fn: () => R): R {
  DIRECT_LEVELS[DOT_PLACE_TOY] = { id: DOT_PLACE_TOY, layouts: [{ normal: dotPlaceToyLayout('normal'), easy: dotPlaceToyLayout('easy') }] };
  try { return withFixtureConfig(threadFixtureLevel(DOT_PLACE_TOY), fn); } finally { delete DIRECT_LEVELS[DOT_PLACE_TOY]; }
}
const run = (r: RealPlay, n: number, pad: Pad) => { for (let i = 0; i < n; i++) r.frame(pad); };
/** a sound context that only keeps its books: every gain's ramps, by time */
function books() {
  const ctx = { currentTime: 10, state: 'running', made: 0,
    createGain() { ctx.made++; return node(); }, createBiquadFilter() { return node(); }, createStereoPanner() { return node(); },
    createOscillator() { return node(); }, createBufferSource() { return node(); } };
  const param = () => { const p = { value: 1, log: [] as Array<[string, number, number]>, cancelScheduledValues(t: number) { p.log = p.log.filter((q) => q[2] < t); }, setValueAtTime(v: number, t: number) { p.log.push(['set', v, t]); }, linearRampToValueAtTime(v: number, t: number) { p.log.push(['line', v, t]); }, exponentialRampToValueAtTime(v: number, t: number) { p.log.push(['exp', v, t]); }, setTargetAtTime() {} }; return p; };
  const node = () => ({ gain: param(), frequency: param(), pan: param(), playbackRate: param(), Q: param(), to: null as unknown, starts: [] as number[], connect(d: unknown) { this.to = d; }, disconnect() {}, start(t: number) { this.starts.push(t); }, stop() {} });
  const sfx = node(), amb = node();
  const core = { ctx, sfx, amb, withReverb: (d: unknown) => { const g = ctx.createGain(); g.connect(d); return g; } };
  return { ctx, core: core as unknown as AudioCore, sfx, amb, node };
}

test('it rings once as he passes, and not again after a put-back; or once its moment has come, that long after', () => {
  setDifficulty('normal');
  const rang: Array<[number, boolean]> = []; let cuts = 0;
  const keep = [sound.playFarBell, sound.cutFarBell] as const;
  sound.playFarBell = (s, b) => { rang.push([s, b]); };
  sound.cutFarBell = () => { cuts++; };
  try {
    onToy(() => {
      const T = dotPlaceRow('normal'), r = new RealPlay(DOT_PLACE_TOY, 1), e = r.e as unknown as { moments: string[]; pieceHost: Record<string, unknown>; respawnAtCheckpoint(w: string): void; gameTime: number };
      // (the tide's reader, ENG-W6TIDE's block, joined later)
      e.pieceHost.had = (n: string) => e.moments.includes(n);
      run(r, 20, {});
      assert.equal(rang.length, 0);
      run(r, 45, { right: true });
      assert.deepEqual(rang, [[1, true]], 'as he passes, from the right, the birds with it');
      assert.ok(e.moments.includes(BELL_RANG));
      e.respawnAtCheckpoint('hurt');
      assert.ok(cuts > 0, 'a put-back cuts it');
      run(r, 90, { right: true });
      assert.equal(rang.length, 1, 'once');
      r.p.x = T.jackDown - 200; r.p.y = 768; run(r, 6, {});
      let landed = NaN;
      for (let i = 0; i < 200 && rang.length < 2; i++) { r.frame({}); if (Number.isNaN(landed) && e.moments.includes(JACK_DOWN)) landed = e.gameTime; }
      assert.equal(rang.length, 2);
      assert.ok(Math.abs(e.gameTime - landed - 1.5) < 0.1, `after the fruit has landed: ${(e.gameTime - landed).toFixed(2)} s`);
    });
  } finally { [sound.playFarBell, sound.cutFarBell] = keep; }
});

test('the birds: gone within a second, away about four, back one by one; woken, they are back at once', () => {
  const b = books(), a = new Ambience(b.core) as unknown as { gate: ReturnType<typeof b.node>; cur: unknown; hush(): void; wake(): void; update(t: number): void };
  assert.equal(a.gate.to, b.amb, 'all of the place through one gate into its own bus');
  a.cur = { type: 'swamp_croaks', mix: b.node(), src: {}, nextAt: 11, last: -1 };
  a.hush();
  const log = a.gate.gain.log, down = log.find((q) => q[0] === 'line')!, up = log.filter((q) => q[0] === 'line')[1], hold = log.filter((q) => q[0] === 'set').at(-1)!;
  assert.ok(down[1] < 0.05 && down[2] - 10 <= 1, 'out within a second');
  assert.ok(Math.abs(hold[2] - down[2] - 4) < 0.5, 'away about four');
  assert.ok(up[1] === 1 && up[2] > hold[2]);
  const cur = a.cur as { nextAt: number; placed: number[] };
  assert.ok(cur.nextAt > hold[2], 'no call while they are away');
  assert.deepEqual([cur.nextAt, ...cur.placed].map((t) => +(t - hold[2]).toFixed(2)), [...HUSH.calls], 'then one, and another, and another');
  b.ctx.currentTime = 12;
  a.wake();
  const last = a.gate.gain.log.at(-1)!;
  assert.ok(last[1] === 1 && last[2] <= 12.5 && !a.gate.gain.log.some((q) => q[2] > last[2]), 'nothing of the hush is left to come');
  assert.ok((a.cur as { placed?: number[] }).placed === undefined);
  const n = a.gate.gain.log.length; a.wake(); assert.equal(a.gate.gain.log.length, n, 'woken twice: nothing');
});

test('muted, or no sound yet: nothing is made; it plays into the effects; a pause cuts it', () => {
  const b = books(), c = new Conductor() as unknown as { core: unknown; muted: boolean; amb: unknown; farBell(s: number, q: boolean): void; cutFarBell(): void };
  assert.doesNotThrow(() => { c.farBell(0, true); c.cutFarBell(); }, 'no sound at all: silence');
  c.core = b.core;
  let hushes = 0, wakes = 0; c.amb = { hush: () => hushes++, wake: () => wakes++ };
  c.muted = true; c.farBell(1, true);
  b.ctx.state = 'suspended'; c.muted = false; c.farBell(1, true);
  assert.ok(b.ctx.made === 0 && hushes === 0);
  b.ctx.state = 'running'; c.farBell(1, false);
  assert.ok(b.ctx.made > 0 && hushes === 0);
  c.farBell(1, true); assert.equal(hushes, 1);
  c.cutFarBell(); assert.equal(wakes, 1);
  const bell = new FarBell(b.core); bell.ring(0);
  const bus = (bell as unknown as { ringing: { bus: ReturnType<typeof b.node> } }).ringing.bus;
  assert.equal(bus.to, b.sfx);
  bell.stop();
  assert.deepEqual(bus.gain.log.at(-1)!.slice(0, 2), ['line', 0]);
});

test('a bad row is refused as the level is laid, in words', () => {
  const lay = (f: (one: BellRow, two: BellRow, L: DirectLayout) => void) => () => {
    const L = dotPlaceToyLayout('normal'), one = (L.beats[0].bell = { ...L.beats[0].bell! }), two = (L.beats[3].bell = { ...L.beats[3].bell! });
    f(one, two, L);
    return layDirect(threadFixtureLevel(DOT_PLACE_TOY), L, 'normal');
  };
  assert.doesNotThrow(lay(() => {}));
  assert.throws(lay((a) => { a.x = -5; }), /outside the level/);
  assert.throws(lay((_a, q) => { q.on = 'nothing'; }), /no moment this level's other rows publish/);
  assert.throws(lay((_a, q) => { q.on = BELL_RANG; }), /no moment this level's other rows publish/);
  assert.throws(lay((_a, q) => { q.after = 40; }), /0 to 12/);
  assert.throws(lay((a, q) => { a.x = q.x - 900; }), /far off, once/);
});
