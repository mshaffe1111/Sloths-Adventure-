/**
 * THE TWO HEADS' SOUNDS (ENG-W7HEAD: the snores, the call, the rumble, near and far), rendered off line by the game's own code: nobody who made them could hear them, so they are given as numbers:
 * peak and loudness (dB, the loudest 0.4 s; a plain effect here is about -18), how much of each is over 500 Hz, where a phone has a voice (%), and its pitch's highest line (Hz). And as .wav to listen to.
 *   node tools/audio/headSounds.mjs <port of a running vite> <out dir>
 */
import fs from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [port, out] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch(), page = await (await b.newContext()).newPage();
await page.goto(`http://127.0.0.1:${port}/`);
const all = await page.evaluate(async () => {
  const { AudioCore } = await import('/src/audio/core.ts'), { runFx } = await import('/src/audio/sfx.ts');
  const res = {};
  for (const [name, secs, go] of [
    ['snore-round-near', 2.2, (c) => runFx('headSnore', c, null, 7)], ['snore-round-far', 2.2, (c) => runFx('headSnore', c, null, 2)], ['snore-three-near', 2.2, (c) => runFx('headSnore', c, null, 17)], ['snore-three-far', 2.2, (c) => runFx('headSnore', c, null, 12)],
    ['call-round', 1.2, (c) => runFx('headCall', c, null, 7)], ['call-three', 1.2, (c) => runFx('headCall', c, null, 17)], ['call-three-far', 1.2, (c) => runFx('headCall', c, null, 13)],
    ['for comparison: a stone hears him', 1.4, (c) => runFx('stoneHears', c, null, 0)], ['for comparison: a stone sighs', 2.4, (c) => runFx('stoneSigh', c, null, 0)], ['for comparison: a chest opens', 1.4, (c) => runFx('oneUp', c, null, 0)]]) {
    const ctx = new OfflineAudioContext(2, Math.round(secs * 44100), 44100), core = new AudioCore(ctx, { lightRoom: true, recorded: true });
    go(core);
    const buf = await ctx.startRendering(), l = buf.getChannelData(0), r = buf.getChannelData(1);
    let peak = 0, loud = 0;
    for (let i = 0; i < l.length; i++) peak = Math.max(peak, Math.abs(l[i]), Math.abs(r[i]));
    const w = 17640, env = [];
    for (let i = 0; i + w <= l.length; i += 4410) { let s = 0; for (let k = 0; k < w; k++) s += (l[i + k] ** 2 + r[i + k] ** 2) / 2; const q = Math.sqrt(s / w); env.push(+(20 * Math.log10(q + 1e-9)).toFixed(1)); loud = Math.max(loud, q); }
    const pcm = new Int16Array(l.length); for (let i = 0; i < l.length; i++) pcm[i] = Math.max(-1, Math.min(1, (l[i] + r[i]) / 2)) * 32767;
    let bin = ''; const u = new Uint8Array(pcm.buffer); for (let i = 0; i < u.length; i += 8192) bin += String.fromCharCode(...u.subarray(i, i + 8192));
    // (over 500 Hz: a high-pass of the second order, and what is left of the energy; the strongest line: a plain transform of the loudest half second)
    const f = 500 / 44100, K = Math.tan(Math.PI * f), N = 1 / (1 + 1.4142 * K + K * K), a1 = 2 * (K * K - 1) * N, a2 = (1 - 1.4142 * K + K * K) * N; let x1 = 0, x2 = 0, y1 = 0, y2 = 0, all = 0, hi = 0; for (let i = 0; i < l.length; i++) { const x = l[i], y = N * (x - 2 * x1 + x2) - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; all += x * x; hi += y * y; }
    const at = env.indexOf(Math.max(...env)) * 4410, M = Math.min(22050, l.length - at); let line = 0, best = 0; for (let hz = 60; hz < 3000; hz *= 1.03) { let c = 0, s = 0; for (let i = 0; i < M; i += 2) { const w = (2 * Math.PI * hz * i) / 44100; c += l[at + i] * Math.cos(w); s += l[at + i] * Math.sin(w); } const q = c * c + s * s; if (q > best) { best = q; line = hz; } }
    res[name] = { hi: Math.round((100 * hi) / all), line: Math.round(line), peak: +(20 * Math.log10(peak)).toFixed(1), loud: +(20 * Math.log10(loud)).toFixed(1), env: env.filter((_, i) => i % 3 === 0), pcm: btoa(bin) };
  }
  return res;
});
for (const [name, q] of Object.entries(all)) {
  const d = Buffer.from(q.pcm, 'base64'), h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + d.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(44100, 24); h.writeUInt32LE(88200, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(d.length, 40);
  fs.writeFileSync(`${out}/${name.replace('for comparison: ', '').replaceAll(' ', '-')}.wav`, Buffer.concat([h, d]));
  console.log(name, 'peak', q.peak, 'dB, loudest 0.4 s', q.loud, 'dB, over 500 Hz', q.hi, '%, strongest line', q.line, 'Hz; every 0.3 s', q.env.join(' '));
}
await b.close();
