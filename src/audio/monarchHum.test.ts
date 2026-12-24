// HER HUM (monarchHum.ts; 8-10, DIRECT-65): three low notes down the chord, a phrase that fits the shortest sleep, nothing sudden; and it is let go when the sound is off.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HUM, humNotes } from './monarchHum.ts';
const g = globalThis as unknown as Record<string, unknown>;
g.window ??= { setTimeout: () => 0, clearTimeout: () => {} }; g.localStorage ??= { getItem: () => null, setItem: () => {} };
const { Conductor } = await import('./conductor.ts');

test('three low notes, falling, in every key; the phrase is 2 s, no note begins or ends at once, none runs into the next', () => {
  for (let tonic = 0; tonic < 12; tonic++) for (const scale of [[0, 2, 4, 5, 7, 9, 11], [0, 2, 3, 5, 7, 8, 10]]) { const n = humNotes({ tonic: 60 + tonic, scale }); assert.ok(n[0] > n[1] && n[1] > n[2] && n[0] < 360 && n[2] > 115, n.join(' ')); }
  assert.equal(HUM.phrase, 2); assert.ok(HUM.in >= 0.08 && HUM.out >= 0.12);
  HUM.notes.forEach(([at, held], i) => assert.ok(at + held <= (HUM.notes[i + 1]?.[0] ?? HUM.phrase) && held > HUM.in + HUM.out));
});
test('muted, or the app away, or no sound yet: she is let go, and none is made', () => {
  for (const [muted, state] of [[true, 'running'], [false, 'suspended']] as const) {
    let stopped = 0; const c = new Conductor() as unknown as { core: unknown; muted: boolean; herHum: unknown; monarchHums(q: object): void };
    c.core = { ctx: { state, currentTime: 0 } }; c.muted = muted; c.monarchHums({ level: 1, close: 1, side: 0 }); assert.equal(c.herHum, null);
    c.herHum = { stop: () => stopped++ }; c.monarchHums({ level: 1, close: 1, side: 0 }); assert.equal(stopped, 1);
  }
  (new Conductor() as unknown as { monarchHums(q: object): void }).monarchHums({ level: 1, close: 1, side: 0 });
});
