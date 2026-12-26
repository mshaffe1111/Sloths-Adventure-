/** AS THE MUSIC THINS THE SOUNDS GO DOWN WITH IT (ENG-W6LIGHTS, 12-26; adaptive.ts soundsUnder, conductor.ts): 8-8's sounds stood over a tree nearly asleep, its flag's chime 6 dB. A level whose music is whole is not touched */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CALM, soundsUnder } from './adaptive.ts';

const g = globalThis as unknown as Record<string, unknown>; g.window ??= { setTimeout: () => 0, clearTimeout: () => {} }; g.localStorage ??= { getItem: () => null, setItem: () => {} };
const { Conductor } = await import('./conductor.ts');

test('whole music, or none that thins: nothing; then the sounds down, the chime further, always down and never by a jump', () => {
  for (const full of [1, 0.9, 0.7, null, undefined]) assert.deepEqual(soundsUnder(full), { all: 0, chime: 0 });
  // (what the music lost at the output, measured on 12-26: 4 dB at 0.3, 6 at 0.1. Asked of the mixer is more than is to be heard, its compressor gives most of it back: with these numbers ten chimes in a row at 0.3 came out
  //  0.3 to 1.4 dB under the music (the lead: never more than 2 over it), and nothing in 8-8 stood 6 over it; asked for 4.5 dB, the chime had stood 2.8 over it: levelLoud.mjs)
  for (const [full, lost] of [[0.3, 4], [0.1, 6]]) { const q = soundsUnder(full); assert.ok(q.all < -0.7 * lost && q.all > -0.9 * lost && q.chime < -2.1 * lost && q.chime > -2.5 * lost, `${full}: ${q.all}, ${q.chime}`); }
  let was = soundsUnder(1); for (let f = 1; f >= 0; f -= 0.05) { const q = soundsUnder(f); assert.ok(q.all <= was.all && was.all - q.all < 0.5 && q.chime <= q.all && was.chime - q.chime < 1.5); was = q; }
});
test('in the mixer: the effects\' bus and its echo go down with it and come back with the music; the music\'s own, the air\'s and the player\'s level are not touched', () => {
  const p = () => ({ value: 1, n: 0, cancelScheduledValues() {}, setValueAtTime(v: number) { this.value = v; this.n++; }, setTargetAtTime(v: number) { this.value = v; this.n++; } }), bus = () => ({ gain: p() });
  const core = { ctx: { currentTime: 0, state: 'running' }, master: bus(), out: bus(), music: bus(), sfx: bus(), amb: bus(), musicEchoSend: bus(), sends: { music: bus(), sfx: bus(), amb: bus() } }, c = new Conductor() as unknown as { core: unknown; applyVolumes(s: boolean): void; setMusicState(s: object): void };
  c.core = core; c.applyVolumes(true); const all = () => ({ out: core.out.gain.value, music: core.music.gain.value, sfx: core.sfx.gain.value, amb: core.amb.gain.value, tail: core.sends.sfx.gain.value }), whole = all(), n = core.sfx.gain.n;
  for (let i = 0; i < 5; i++) c.setMusicState({ full: null, danger: 1 }); c.setMusicState({ full: 1 }); assert.equal(core.sfx.gain.n, n, 'a level whose music does not thin: nothing is even written');
  c.setMusicState({ full: 0.1 }); const thin = all(), k = 10 ** (soundsUnder(0.1).all / 20); assert.ok(k < 0.65); assert.deepEqual(thin, { ...whole, sfx: whole.sfx * k, tail: whole.tail * k });
  for (let i = 0; i < 5; i++) c.setMusicState({ full: 0.1 }); assert.equal(core.sfx.gain.n, n + 1, 'said again and again, written once'); c.setMusicState(CALM); assert.deepEqual(all(), whole, 'the stage left: as ever');
});
test('the flag\'s chime is the one that goes further, by the name the game calls it', () => {
  assert.match(readFileSync(new URL('../game/audio.ts', import.meta.url), 'utf8'), /playCheckpoint\(\) \{ this\.c\.fx\('checkpoint'\); \}/); assert.match(readFileSync(new URL('./conductor.ts', import.meta.url), 'utf8'), /name === 'checkpoint' \? \{ db: under\.chime - under\.all \}/);
});
