/**
 * World 6's small sounds made by code (ENG-W6MUD), rendered off line by the game's own code to listen to: the lunch bell far off, the jackfruit going up and
 * coming down. Prints each one's peak and loudness beside a petal pickup's level (a sound at -18 dB RMS over its loudest 0.4 s is a plain effect here).
 *   node tools/audio/w6sounds.mjs <port of a running vite> <out dir>
 */
import fs from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [port, out] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch(), page = await (await b.newContext()).newPage();
await page.goto(`http://127.0.0.1:${port}/`);
const all = await page.evaluate(async () => {
  const { AudioCore } = await import('/src/audio/core.ts'), { FarBell } = await import('/src/audio/farBell.ts'), { runFx } = await import('/src/audio/sfx.ts');
  const res = {};
  for (const [name, secs, go] of [['lunch-bell', 3.6, (c) => new FarBell(c).ring(1)], ['bell-cut', 1.5, (c) => { new FarBell(c).ring(0); }], ['jackfruit-up', 1.6, (c) => runFx('fruitWhistle', c, null, 0)], ['jackfruit-down', 2.4, (c) => runFx('fruitWhistle', c, null, 20)], ['stone-sigh', 2.4, (c) => runFx('stoneSigh', c, null, 0)]]) {
    const ctx = new OfflineAudioContext(2, Math.round(secs * 44100), 44100), core = new AudioCore(ctx, { lightRoom: true, recorded: true });
    go(core);
    const buf = await ctx.startRendering(), l = buf.getChannelData(0), r = buf.getChannelData(1);
    let peak = 0, loud = 0;
    for (let i = 0; i < l.length; i++) peak = Math.max(peak, Math.abs(l[i]), Math.abs(r[i]));
    const w = 17640, env = [];
    for (let i = 0; i + w <= l.length; i += 4410) { let s = 0; for (let k = 0; k < w; k++) s += (l[i + k] ** 2 + r[i + k] ** 2) / 2; const q = Math.sqrt(s / w); env.push(+(20 * Math.log10(q + 1e-9)).toFixed(1)); loud = Math.max(loud, q); }
    const pcm = new Int16Array(l.length); for (let i = 0; i < l.length; i++) pcm[i] = Math.max(-1, Math.min(1, (l[i] + r[i]) / 2)) * 32767;
    let bin = ''; const u = new Uint8Array(pcm.buffer); for (let i = 0; i < u.length; i += 8192) bin += String.fromCharCode(...u.subarray(i, i + 8192));
    res[name] = { peak: +(20 * Math.log10(peak)).toFixed(1), loud: +(20 * Math.log10(loud)).toFixed(1), env: env.filter((_, i) => i % 3 === 0), pcm: btoa(bin) };
  }
  return res;
});
for (const [name, q] of Object.entries(all)) {
  const d = Buffer.from(q.pcm, 'base64'), h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + d.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(44100, 24); h.writeUInt32LE(88200, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(d.length, 40);
  if (name !== 'bell-cut') fs.writeFileSync(`${out}/${name}.wav`, Buffer.concat([h, d]));
  console.log(name, 'peak', q.peak, 'dB, loudest 0.4 s', q.loud, 'dB; every 0.3 s', q.env.join(' '));
}
await b.close();
