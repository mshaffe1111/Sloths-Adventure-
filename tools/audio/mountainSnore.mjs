/**
 * THE MOUNTAIN'S SNORE AND ITS COUGH (ENG-STEPFOOT; sfx.ts mountainSnore, mountainCough), rendered off line by the game's own code, since it is the clock of a level: how loud each 0.1 s of it is (dB) and when it is loudest, which has
 * to be the height of the breath (0.8 s: bentTree.ts breathAt). And as .wav to listen to.
 *   node tools/audio/mountainSnore.mjs <port of a running vite> <out dir>
 */
import fs from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [port, out] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch(), page = await (await b.newContext()).newPage();
await page.goto(`http://127.0.0.1:${port}/`);
const all = await page.evaluate(async () => {
  const { AudioCore } = await import('/src/audio/core.ts'), { runFx } = await import('/src/audio/sfx.ts'), { breathAt, BREATH } = await import('/src/game/bentTree.ts'), res = {};
  for (const [name, secs, parts] of [['out', 2.4, [[0, 0]]], ['in', 2.4, [[0, 1]]], ['two-breaths', 9, [[0, 0], [2.1, 1], [4.2, 0], [6.3, 1]]], ['a short one', 1.4, [[0, 2]]], ['hck', 0.8, [[0, 0, 'mountainCough']]], ['the cough', 2.6, [[0, 1, 'mountainCough']]],
    ['short-short-long-in', 6, [[0, 2], [0.85, 2], [1.7, 0], [3.75, 1]]], ['the-whole-cough', 5.2, [[0.1, 0, 'mountainCough'], [0.6, 0, 'mountainCough'], [1.1, 0, 'mountainCough'], [1.6, 1], [2.4, 1, 'mountainCough']]]]) {
    const ctx = new OfflineAudioContext(2, Math.round(secs * 44100), 44100), core = new AudioCore(ctx, { lightRoom: true, recorded: true });
    for (const [at, arg, fx = 'mountainSnore'] of parts) { if (!at) runFx(fx, core, null, arg); else ctx.suspend(at).then(() => { runFx(fx, core, null, arg); ctx.resume(); }); }
    const buf = await ctx.startRendering(), l = buf.getChannelData(0), r = buf.getChannelData(1), env = [], w = 4410;
    for (let i = 0; i + w <= l.length; i += w) { let s = 0; for (let k = 0; k < w; k++) s += (l[i + k] ** 2 + r[i + k] ** 2) / 2; env.push(Math.round(10 * Math.log10(s / w + 1e-12))); }
    const pcm = new Int16Array(l.length); let peak = 0; for (let i = 0; i < l.length; i++) { const x = (l[i] + r[i]) / 2; peak = Math.max(peak, Math.abs(l[i]), Math.abs(r[i])); pcm[i] = Math.max(-1, Math.min(1, x)) * 32767; }
    let bin = ''; const u = new Uint8Array(pcm.buffer); for (let i = 0; i < u.length; i += 8192) bin += String.fromCharCode(...u.subarray(i, i + 8192));
    // (its middle: where half of all its energy has gone by)
    const e = env.map((q) => 10 ** (q / 10)), sum = e.reduce((a, q) => a + q, 0); let m = 0, h = 0; while (h < sum / 2) h += e[m++];
    res[name] = { say: `peak ${(20 * Math.log10(peak)).toFixed(1)} dB, middle at ${(m / 10).toFixed(1)} s (the breath's height: ${(BREATH.out / 2).toFixed(1)} s, ${breathAt(BREATH.out / 2).toFixed(2)}); every 0.1 s ${env.slice(0, 24).join(' ')}`, wav: btoa(bin) };
  }
  return res;
});
for (const [k, v] of Object.entries(all)) {
  const pcm = Buffer.from(v.wav, 'base64'), h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(44100, 24); h.writeUInt32LE(88200, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
  fs.writeFileSync(`${out}/snore-${k}.wav`, Buffer.concat([h, pcm])); console.log(`${k}: ${v.say}`);
}
await b.close();
