/**
 * THE HUM COMPASS (ENG-37B P3; humPoint.ts, audio/humPointVoice.ts, pieces/humPiece.ts) on its pure curve, its voice on a stand-in audio
 * context, and the REAL engine on the door toy (direct/doorHarness.ts, 3-85), both settings: a. the level is a pure function of distance
 * (silent past its reach, loudest near, never louder further off, Easy louder and never over 1); b. the voice is ONE looping hum on the
 * effects bus, started only by a level over 0, eased to each level, and let go when its level goes stale (the steps stopped: a pause, the
 * stage over); c. the conductor makes none while muted or while the sound is not running (the app away), so the mute, the effects volume
 * and the background reach it on the effects bus; d. on the toy the level rises as he walks to the point, and nothing in the level reads
 * it: a run plays frame for frame the same with the hum row and without it.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { HUM, humAt, humGain } from './humPoint.ts';
import { HumPointVoice, HUM_PEAK, STALE_MS } from '../audio/humPointVoice.ts';
import { fakeCtx } from '../audio/testCtx.ts';
import type { AudioCore } from '../audio/core.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import type { DirectLayout, Setting } from './direct/lay.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { DOOR, DOOR_TOY, doorToyLayout } from './direct/doorHarness.ts';
import { riverDoorFaults } from './direct/lay.ts';

const SETTINGS: Setting[] = ['normal', 'easy'];

test('a. the level is a pure function of distance: silent past its reach, loudest near, monotone, Easy louder and never over 1', () => {
  for (const easy of [false, true]) {
    assert.equal(humGain(HUM.reach, easy), 0, 'at its reach: silent');
    assert.equal(humGain(HUM.reach + 500, easy), 0, 'past it: silent');
    assert.equal(humGain(Infinity, easy), 0);
    assert.equal(humGain(NaN, easy), 0, 'no distance: silent');
    const top = humGain(0, easy);
    assert.equal(humGain(HUM.near, easy), top, 'inside near: its loudest');
    assert.ok(top > 0 && top <= 1, `its loudest ${top} in (0, 1]`);
    let last = Infinity;
    for (let d = 0; d <= HUM.reach + 100; d += 25) {
      const g = humGain(d, easy);
      assert.ok(g <= last + 1e-12, `never louder further off (d ${d}: ${g} after ${last})`);
      assert.equal(humGain(d, easy), g, 'pure: the same distance, the same level');
      last = g;
    }
  }
  for (const d of [200, 800, 1600, 2400]) assert.ok(humGain(d, true) > humGain(d, false), `Easy is louder at ${d} px`);
  assert.equal(humGain(0, false), HUM.cap);
  assert.equal(humAt({ x: 100, y: 0 }, { x: 100, y: 3000 }, false), 0, 'distance is in both directions (a point far overhead is far)');
});

test('a2. the row\'s reach (the level\'s own number): a longer reach is heard further, still monotone, Easy still louder, never over 1', () => {
  const R = 4000;
  assert.equal(humGain(HUM.reach + 300, false), 0, 'the default reach: silent past it');
  assert.ok(humGain(HUM.reach + 300, false, R) > 0, `reach ${R}: heard ${HUM.reach + 300} px off`);
  assert.equal(humGain(R, false, R), 0, 'silent at its own reach');
  assert.equal(humGain(HUM.near, false, R), HUM.cap, 'the same loudest near');
  for (const easy of [false, true]) {
    let last = Infinity;
    for (let d = 0; d <= R + 100; d += 25) {
      const g = humGain(d, easy, R);
      assert.ok(g <= last + 1e-12 && g >= 0 && g <= 1, `monotone, in [0, 1] (d ${d}: ${g})`);
      last = g;
    }
  }
  for (const d of [300, 2000, 3500]) assert.ok(humGain(d, true, R) > humGain(d, false, R), `Easy louder at ${d}`);
  for (const d of [500, 1500, 2400]) assert.ok(humGain(d, false, R) >= humGain(d, false), `a longer reach is never quieter (d ${d})`);
  assert.equal(humAt({ x: 0, y: 0 }, { x: 3000, y: 0, reach: R }, false), humGain(3000, false, R), 'humAt reads the row\'s reach');
  assert.match(riverDoorFaults([], [], { width: 100, height: 100, hum: { x: 50, y: 50, reach: 0 } }).join(';'), /reach 0/);
});

/** a stand-in core: the fake context and an effects bus that records what is connected to it */
function core(state: AudioContextState = 'running') {
  const ctx = fakeCtx() as ReturnType<typeof fakeCtx> & { state: AudioContextState };
  ctx.state = state;
  const into: unknown[] = [];
  const sfx = { connect() {}, disconnect() {} };
  // (record a node connected to the bus: every node the voice makes is the fake's; wrap createGain so the out node notes its target)
  const make = ctx.createGain.bind(ctx);
  (ctx as unknown as { createGain: () => unknown }).createGain = () => {
    const g = make() as unknown as Record<string, unknown>;
    g.connect = (dst: unknown) => { if (dst === sfx) into.push(g); };
    return g;
  };
  return { core: { ctx, sfx } as unknown as AudioCore, into, ctx };
}

test('b. the voice: one looping hum on the effects bus, started by a level over 0, eased to each level, let go when its level goes stale', async () => {
  const { core: c, into } = core();
  const v = new HumPointVoice(c);
  v.set(0, 0);
  assert.equal(v.playing, false, 'a level of 0 starts nothing');
  v.set(0.5);
  assert.equal(v.playing, true, 'a level over 0 starts it');
  assert.equal(into.length, 1, 'ONE output, connected to the effects bus');
  const out = into[0] as { gain: { calls: Array<{ fn: string; value: number }> } };
  assert.deepEqual(out.gain.calls.at(-1)?.fn, 'target');
  assert.ok(Math.abs(out.gain.calls.at(-1)!.value - 0.5 * HUM_PEAK) < 1e-9, 'eased to the level x its peak');
  v.set(1);
  assert.equal(into.length, 1, 'renewed, never a second voice');
  assert.ok(Math.abs(out.gain.calls.at(-1)!.value - HUM_PEAK) < 1e-9);
  // (no renewal: it fades out and lets go by itself)
  await new Promise((r) => setTimeout(r, STALE_MS + 300));
  assert.equal(v.playing, false, 'stale: let go');
  assert.equal(out.gain.calls.at(-1)?.fn, 'linear');
  assert.equal(out.gain.calls.at(-1)?.value, 0, 'faded to nothing');
});

test('c. the conductor makes no hum while muted or while the sound is not running (the app away); it does on the effects bus otherwise', async () => {
  const g = globalThis as unknown as Record<string, unknown>;
  const saved = { window: g.window, document: g.document, localStorage: g.localStorage };
  g.localStorage = { getItem: () => null, setItem: () => {} };
  try {
    const { Conductor } = await import('../audio/conductor.ts');
    const cd = new Conductor() as unknown as { core: unknown; muted: boolean; humPoint(l: number): void; humPointVoice: HumPointVoice | null };
    const on = core('running');
    cd.core = on.core;
    cd.muted = true;
    cd.humPoint(0.8);
    assert.equal(cd.humPointVoice?.playing ?? false, false, 'muted: none');
    cd.muted = false;
    on.ctx.state = 'suspended';
    cd.humPoint(0.8);
    assert.equal(cd.humPointVoice?.playing ?? false, false, 'the context suspended (hidden, the app away): none');
    on.ctx.state = 'running';
    cd.humPoint(0.8);
    assert.equal(cd.humPointVoice?.playing, true, 'running and not muted: the hum');
    assert.equal(on.into.length, 1, 'on the effects bus (the effects volume is that bus\'s gain: conductor.ts applyVolumes)');
    cd.muted = true;
    cd.humPoint(0.8);
    assert.equal(cd.humPointVoice?.playing, false, 'muted while it plays: let go at once');
  } finally {
    Object.assign(g, saved);
  }
});

function withToy<T>(setting: Setting, layout: (s: Setting) => DirectLayout, fn: (sim: RealPlay) => T): T {
  const id = DOOR_TOY;
  DIRECT_LEVELS[id] = { id, layouts: [{ normal: layout('normal'), easy: layout('easy') }] };
  setDifficulty(setting);
  try {
    return withFixtureConfig(threadFixtureLevel(id), () => fn(new RealPlay(id, 1)));
  } finally {
    delete DIRECT_LEVELS[id];
    setDifficulty('normal');
  }
}
type Hum = { kind: string; level: number };
const humOf = (sim: RealPlay) => (sim.e as unknown as { pieces: Hum[] }).pieces.find((p) => p.kind === 'hum');

test('d. on the toy the level rises as he walks to the point; and a run is frame for frame the same with the hum row and without it', () => {
  for (const setting of SETTINGS) {
    const walk = (layout: (s: Setting) => DirectLayout) => withToy(setting, layout, (sim) => {
      const hum = humOf(sim);
      const track: string[] = [], levels: number[] = [];
      for (let i = 0; i < 30 * 16; i++) {
        sim.frame(sim.p.x < DOOR.hum.x - 60 ? { right: true, press: i % 90 === 45 } : {});
        track.push(`${sim.p.x.toFixed(3)},${sim.p.y.toFixed(3)},${sim.p.vx.toFixed(3)}`);
        if (hum && i % 30 === 0) levels.push(hum.level);
      }
      return { track, levels, hum: !!hum, x: sim.p.x };
    });
    const withHum = walk(doorToyLayout);
    const without = walk((s) => { const L = doorToyLayout(s); delete L.hum; return L; });
    assert.ok(withHum.hum && !without.hum, 'the hum piece runs with the row, not without');
    assert.ok(withHum.x > DOOR.hum.x - 400, `he walked up to the point (x ${Math.round(withHum.x)})`);
    assert.equal(withHum.levels[0], 0, `${setting}: silent at the start (${DOOR.hum.x - DOOR.spawn} px off)`);
    for (let i = 1; i < withHum.levels.length; i++) assert.ok(withHum.levels[i] >= withHum.levels[i - 1], `${setting}: louder every second as he nears it (${withHum.levels.join(', ')})`);
    assert.ok(withHum.levels.at(-1)! > 0.3, `${setting}: loud near it (${withHum.levels.at(-1)})`);
    assert.deepEqual(withHum.track, without.track, `${setting}: nothing in the level reads the hum: the same run frame for frame`);
  }
});
