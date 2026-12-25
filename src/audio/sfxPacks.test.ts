// His sounds in two packs (DIRECT-63, 12-25; the lead: "no sound of his missing in the first ten seconds, and a sound that has not arrived is silent, never late").
import { registerHooks } from 'node:module';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Ambience, AMB_SHOTS } from './ambience.ts';
import type { AudioCore } from './core.ts';
import { fakeCtx } from './testCtx.ts';
import { hitArg, MATERIALS } from './combat.ts';
import { holdLine, lineAhead, musicTurn } from './line.ts';
import { playRec, recBank, recFor } from './sfxRec.ts';

// (the loader's list of files is the bundler's: import.meta.glob; here it has none, and the pack is given to it)
registerHooks({ load: (url, ctx, next) => {
  const r = next(url, ctx), code = typeof r.source === 'string' ? r.source : r.source ? Buffer.from(r.source as Uint8Array).toString() : '';
  return code.includes('import.meta.glob(') ? { ...r, source: code.replaceAll('import.meta.glob(', '(() => ({}))(') } : r;
} });
const { loadRest } = await import('./sfxRecLoader.ts');
const names = (which: string) => { const b = fs.readFileSync(new URL(`../assets/sfxrec/takes-${which}.mp3`, import.meta.url)); return (JSON.parse(b.subarray(4, 4 + b.readUInt32LE(0)).toString('utf8')) as Array<[string, number]>).map(([n]) => n); };
const effects = (which: string) => new Set(names(which).map((n) => n.replace(/_\d+\.mp3$/, '')));

test('whatever he does or meets with his own body in the first ten seconds is in the pack that comes first, and the two warnings', () => {
  const his = effects('his');
  for (const n of ['jump', 'doubleJump', 'punch', 'kick', 'whoosh', 'megaPunch', 'land', 'landing', 'climb', 'vine', 'leaf', 'glide', 'splash', 'hurt', 'respawn', 'bounce', 'flower', 'fruit', 'heart', 'critter', 'uiTap', 'uiConfirm', 'uiBack', 'pauseIn', 'pauseOut', 'thorns', 'rockWarn']) assert.ok(his.has(recFor(n, 0)!.fx), n);
  for (const s of ['moss', 'wood', 'stone', 'water'] as const) assert.ok(his.has(recFor('step', undefined, s)!.fx), s);
  for (const m of MATERIALS) for (const heavy of [false, true]) assert.ok(his.has(recFor('hit', hitArg(heavy, m))!.fx), m);
});

test('an effect is whole in one pack or the other, and the first is the small one', () => {
  const rest = effects('rest'); for (const fx of effects('his')) assert.ok(!rest.has(fx), fx);
  assert.equal(names('his').length + names('rest').length, 278);
  const kb = (w: string) => fs.statSync(new URL(`../assets/sfxrec/takes-${w}.mp3`, import.meta.url)).size / 1024;
  assert.ok(kb('his') < 480, `${kb('his')} KB stand before a level's own floor`);
});

test('the rest: not while a level opens, stopped by one that does and asked for again; until it is in it is silent, and it never sounds late', async () => {
  const sleep = (ms: number) => new Promise<void>((r) => { setTimeout(r, ms); });
  const started: unknown[] = [], node = () => ({ gain: { value: 1 }, connect() {} });
  const core = { sfx: {}, ctx: { sampleRate: 24000, currentTime: 1, createGain: node, createBufferSource: () => { const s = { buffer: null as unknown, playbackRate: { value: 1 }, connect() {}, start() { started.push(s.buffer); } }; return s; }, decodeAudioData: async (b: ArrayBuffer) => ({ duration: 1, bytes: b.byteLength }) } } as unknown as AudioCore;
  const head = new TextEncoder().encode(JSON.stringify([['rock_0.mp3', 3], ['rock_1.mp3', 4]])), bytes = new Uint8Array(4 + head.length + 7); new DataView(bytes.buffer).setUint32(0, head.length, true); bytes.set(head, 4);
  const asked: Array<{ cut: boolean; come: () => void }> = [], get = (_u: string, s?: AbortSignal) => new Promise<ArrayBuffer>((yes, no) => { const a = { cut: false, come: () => yes(bytes.buffer) }; asked.push(a); s?.addEventListener('abort', () => { a.cut = true; no(new Error('cut')); }); });
  recBank.delete('rock');
  // (on the title the next level's files go before it; then he taps)
  lineAhead(true); void loadRest(core, get, 'rest.mp3', 5, 1); await sleep(20); assert.equal(asked.length, 0);
  let go = holdLine(), tune = 0; lineAhead(false); void musicTurn().then(() => { tune++; }); await sleep(320);
  assert.equal(asked.length, 0, 'a level opens: its pictures first'); go(); await sleep(5); assert.equal(asked.length, 1, 'he stands: now, in that moment'); await sleep(90); assert.equal(tune, 0, 'and before the music');
  go = holdLine(); await sleep(5); assert.ok(asked[0].cut, 'the next one opens: it stops'); go(); await sleep(20); assert.equal(asked.length, 2, 'and is asked for again');
  assert.equal(playRec(core, { fx: 'rock' }), false); asked[1].come(); await sleep(20);
  assert.deepEqual(started, [], 'what he did before it was in is not heard now');
  assert.equal(playRec(core, { fx: 'rock' }), true, 'nor did the silent one use up its turn'); assert.equal(started.length, 1); recBank.delete('rock');
});

test("the forest's calls that fell due before their recordings were in are not saved up: none at the moment they come, the next at its own time", () => {
  const ctx = fakeCtx() as unknown as Record<string, unknown> & { createGain: () => unknown }, at: number[] = [], [type, shot] = Object.entries(AMB_SHOTS).find(([, s]) => s) as [string, { fx: string; gap: [number, number] }];
  const make = ctx.createBufferSource as () => { start: (t: number) => void };
  ctx.createBufferSource = () => { const s = make.call(ctx); s.start = (t: number) => { at.push(t); }; return s; };
  const amb = new Ambience({ ctx, amb: ctx.createGain(), sfx: {} } as unknown as AudioCore), run = { type, mix: ctx.createGain(), src: {}, nextAt: 2, last: -1 };
  (amb as unknown as { cur: unknown }).cur = run; const was = recBank.get(shot.fx); recBank.delete(shot.fx);
  for (let t = 0; t <= 60; t += 0.5) { ctx.currentTime = t; amb.update(t + 0.5); }
  assert.equal(at.length, 0); recBank.set(shot.fx, [{}, {}] as AudioBuffer[]);
  for (let t = 60; t <= 60 + shot.gap[1] * 3; t += 0.5) { ctx.currentTime = t; amb.update(t + 0.5); }
  assert.ok(at.length >= 2 && at.every((t, i) => !i || t - at[i - 1] >= shot.gap[0] - 1e-6), `calls at ${at.map((t) => t.toFixed(1)).join(' ')}, never nearer than ${shot.gap[0]} s`);
  if (was) recBank.set(shot.fx, was); else recBank.delete(shot.fx);
});
