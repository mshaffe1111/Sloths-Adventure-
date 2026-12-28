// HER HUM (monarchHum.ts; 8-10, DIRECT-65): three low notes down the chord, a phrase that fits the shortest sleep, nothing sudden; and it is let go when the sound is off.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HUM, humNotes, WINGS } from './monarchHum.ts';
const g = globalThis as unknown as Record<string, unknown>;
g.window ??= { setTimeout: () => 0, clearTimeout: () => {} }; g.localStorage ??= { getItem: () => null, setItem: () => {} };
const { Conductor, SUNK } = await import('./conductor.ts');

test('three low notes, falling, in every key; the phrase is 2 s, no note begins or ends at once, none runs into the next', () => {
  for (let tonic = 0; tonic < 12; tonic++) for (const scale of [[0, 2, 4, 5, 7, 9, 11], [0, 2, 3, 5, 7, 8, 10]]) { const n = humNotes({ tonic: 60 + tonic, scale }); assert.ok(n[0] > n[1] && n[1] > n[2] && n[0] < 360 && n[2] > 115, n.join(' ')); }
  assert.equal(HUM.phrase, 2); assert.ok(HUM.in >= 0.08 && HUM.out >= 0.12);
  HUM.notes.forEach(([at, held], i) => assert.ok(at + held <= (HUM.notes[i + 1]?.[0] ?? HUM.phrase) && held > HUM.in + HUM.out));
});
test('her wings: slow, none begins or ends at once, and each has died before the next', () => { assert.ok(WINGS.every >= 0.35 && WINGS.swells >= 0.08 && WINGS.dies >= 0.12 && WINGS.swells + WINGS.dies < WINGS.every); });
test('muted, or the app away, or no sound yet: she is let go, and none is made', () => {
  for (const [muted, state] of [[true, 'running'], [false, 'suspended']] as const) {
    let stopped = 0; const c = new Conductor() as unknown as { core: unknown; muted: boolean; herHum: unknown; monarchHums(q: object): void };
    c.core = { ctx: { state, currentTime: 0 } }; c.muted = muted; c.monarchHums({ level: 1, close: 1, side: 0 }); assert.equal(c.herHum, null);
    c.herHum = { stop: () => stopped++ }; c.monarchHums({ level: 1, close: 1, side: 0 }); assert.equal(stopped, 1);
  }
  (new Conductor() as unknown as { monarchHums(q: object): void }).monarchHums({ level: 1, close: 1, side: 0 });
});
test('the tune sinks with his lids and is back at once when they open; not renewed, it comes back by itself; eyes open, it is never touched', () => {
  const set: Array<[number, number]> = []; const ctx = { state: 'running', currentTime: 0 }, c = new Conductor() as unknown as { core: unknown; sinkMusic(k: number): void };
  c.core = { ctx, musicDuck: { gain: { cancelScheduledValues() {}, setTargetAtTime: (v: number, at: number) => set.push([v, at]) } } };
  c.sinkMusic(0); assert.equal(set.length, 0);
  for (let i = 0; i <= 60; i++) { ctx.currentTime = i / 30; c.sinkMusic(i / 60); }
  assert.ok(set.length < 50); const last = set.slice(-2); assert.ok(Math.abs(last[0][0] - (1 - SUNK)) < 0.05 && last[1][0] === 1 && last[1][1] > ctx.currentTime);
  c.sinkMusic(0); assert.deepEqual(set.at(-1), [1, 2]); const n = set.length; c.sinkMusic(0); assert.equal(set.length, n);
});
