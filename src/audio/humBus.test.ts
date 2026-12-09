// A hum stage's notes and band on the conductor (conductor.ts humTick / humCue / humHold; ENG-34C): his notes on a bus to the effects (a
// SOFT one through the pale low-pass), the band on a bus to the music, each cue at its game time's audio moment; a hold fades the buses and
// lets them go; no audio core (headless), MUTED, or a context not running: nothing at all (a muted start stays silent). And the layering:
// humVoice.ts imports nothing of the game. And the recorded piece rests on a hum stage only (adaptive.ts humBand; loops.ts stemLevel).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const g = globalThis as unknown as Record<string, unknown>;
const timers: Array<() => void> = [];
g.window ??= { setTimeout: (f: () => void) => (timers.push(f), 0), clearTimeout: () => {} };
g.localStorage ??= { getItem: () => null, setItem: () => {} };
const { Conductor } = await import('./conductor.ts');
const { CALM, layerMix, humBand } = await import('./adaptive.ts');
const { STEM_ROLES, stemLevel } = await import('./loops.ts');

const START = 5;
interface FakeNode { name: string; gain: { value: number; ramps: number[]; cancelScheduledValues(): void; setValueAtTime(): void; linearRampToValueAtTime(v: number): void }; frequency: { value: number }; Q: { value: number }; type: string; to: unknown; gone: boolean; connect(d: unknown): void; disconnect(): void }
function rig(o: { running?: boolean; muted?: boolean; core?: boolean } = {}) {
  const nodes: FakeNode[] = [];
  const sfx = { name: 'sfx' }, music = { name: 'music' };
  const node = (name: string): FakeNode => {
    const n: FakeNode = {
      name, type: '', to: null, gone: false, frequency: { value: 0 }, Q: { value: 0 },
      gain: { value: 1, ramps: [], cancelScheduledValues() {}, setValueAtTime() {}, linearRampToValueAtTime(v) { this.ramps.push(v); } },
      connect(d) { this.to = d; }, disconnect() { this.gone = true; },
    };
    nodes.push(n);
    return n;
  };
  const ctx = { currentTime: START, state: o.running === false ? 'suspended' : 'running', createGain: () => node('gain'), createBiquadFilter: () => node('filter') };
  const c = new Conductor() as unknown as { core: unknown; muted: boolean; humVoice: unknown; humTick(g: number): void; humCue(k: string, m: number, g: number, d: number): void; humHold(g: number): void };
  if (o.core !== false) c.core = { ctx, sfx, music };
  c.muted = !!o.muted;
  const played: Array<{ kind: string; midi: number; at: number; to: unknown }> = [];
  c.humVoice = (_core: unknown, b: { clear: FakeNode; pale: FakeNode; band: FakeNode }, kind: string, midi: number, at: number) =>
    void played.push({ kind, midi, at, to: kind === 'true' || kind === 'band' ? b.clear : kind === 'soft' ? b.pale : b.band });
  return { c, ctx, sfx, music, nodes, played };
}

test('the conductor\'s hum: notes to the effects (soft through its low-pass), the band to the music, each at its audio moment; a hold fades the buses and lets them go', () => {
  const r = rig();
  for (let f = 1; f <= 60; f++) {
    r.ctx.currentTime = START + f / 30;
    r.c.humTick(f / 30);
    if (f === 30) {
      r.c.humCue('true', 74, 1 + 2 / 30, 0);
      r.c.humCue('soft', 76, 1 - 1 / 30, 0);
      r.c.humCue('pad', 62, 1 + 3 / 30, 2.85);
    }
  }
  assert.deepEqual(r.played.map((p) => p.kind), ['true', 'soft', 'pad']);
  // (ahead: on its moment; already past: at once)
  assert.ok(Math.abs(r.played[0].at - (START + 1 + 2 / 30)) < 1e-9);
  assert.ok(Math.abs(r.played[1].at - (START + 1)) < 1e-9);
  assert.ok(Math.abs(r.played[2].at - (START + 1 + 3 / 30)) < 1e-9);
  const clear = r.played[0].to as FakeNode, pale = r.played[1].to as FakeNode, band = r.played[2].to as FakeNode;
  assert.equal(clear.to, r.sfx, 'his notes go to the effects');
  assert.equal(pale.type, 'lowpass');
  assert.equal(pale.to, clear, 'a soft note is the same bus through the pale low-pass');
  assert.equal(band.to, r.music, 'the band goes to the music');
  // a hold with a cue still ahead cuts: the buses fade and are let go, the next cue gets new ones
  r.c.humCue('figure', 74, 2 + 2 / 30, 0.95);
  r.c.humHold(2);
  assert.ok(clear.gain.ramps.includes(0) && band.gain.ramps.includes(0), 'the buses fade to nothing');
  for (const f of timers.splice(0)) f();
  assert.ok(clear.gone && band.gone && pale.gone, 'and are let go');
  r.c.humCue('true', 74, 2.5, 0);
  assert.notEqual(r.played.at(-1)!.to, clear, 'a new bus');
});

test('a muted start, a context not running, or no audio core (headless): the hum plays nothing and makes no node', () => {
  for (const o of [{ muted: true }, { running: false }, { core: false }]) {
    const r = rig(o);
    for (let f = 1; f <= 30; f++) {
      r.ctx.currentTime = START + f / 30;
      r.c.humTick(f / 30);
      r.c.humCue('true', 74, f / 30 + 0.05, 0);
      r.c.humCue('pad', 62, f / 30 + 0.05, 2);
    }
    r.c.humHold(1);
    assert.equal(r.played.length, 0, JSON.stringify(o));
    assert.equal(r.nodes.length, 0, JSON.stringify(o));
  }
});

test('the recorded piece rests on a hum stage only: band a number, every role and stem at 0; band null (every other stage), every mix as before', () => {
  assert.equal(CALM.band, null);
  assert.equal(humBand(CALM), false);
  const hum = { ...CALM, band: 0 };
  assert.equal(humBand(hum), true);
  for (const role of ['lead', 'counter', 'perc', 'low', 'bed', 'stab', 'color', 'drive', 'shine', 'boss', 'dark'] as const) {
    assert.equal(layerMix(role, hum), 0, role);
    assert.equal(layerMix(role, { ...hum, band: 3, dark: 1, exit: 1 }), 0, role);
    // (null and unset are the same: the state as it was)
    const { band: _b, ...old } = CALM;
    assert.equal(layerMix(role, { ...CALM, dark: 0.5 }), layerMix(role, { ...old, dark: 0.5 }), role);
  }
  for (const stem of Object.keys(STEM_ROLES) as Array<keyof typeof STEM_ROLES>) assert.equal(stemLevel(stem, hum), 0, stem);
});

test('layering: the hum\'s voices import nothing of the game (the audio chunk stays the audio\'s)', () => {
  const src = readFileSync(new URL('./humVoice.ts', import.meta.url), 'utf8');
  assert.ok(!/from '\.\.\/game\//.test(src), 'humVoice.ts imports the game');
});
