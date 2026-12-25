/**
 * HER HUM (8-10; DIRECT-65), rendered off line by the game's own code: who made it cannot hear it, so it is given as numbers (dB, the loudest 0.4 s; a plain effect here is about -18; how much of it
 * is over 300 Hz, where a phone begins to have a voice; the fastest rise in 20 ms, dB) and as .wav to listen to.
 *   node tools/audio/monarchHum.mjs <port of a running vite> <out dir>
 */
import fs from 'node:fs'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright'); const [port, out] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch(), page = await (await b.newContext()).newPage(); page.on('pageerror', (e) => console.log('PAGE', e.message)); await page.goto(`http://127.0.0.1:${port}/`);
const all = await page.evaluate(async () => {
  const { AudioCore } = await import('/src/audio/core.ts'), { runFx } = await import('/src/audio/sfx.ts'), { MonarchHum, humNotes } = await import('/src/audio/monarchHum.ts'), { DEFAULT_KEY } = await import('/src/audio/conductor.ts').catch(() => ({})), key = DEFAULT_KEY ?? { tonic: 62, scale: [0, 2, 4, 5, 7, 9, 11] };
  // one meeting: she sets out 1300 px off, comes at 300 px/s to 150, he shuts his eyes, sleeps at 2.0 s, looks for 2 s more; from the right
  const meet = (t) => { const d = Math.max(150, 1300 - 300 * t), u = Math.max(0, Math.min(1, 1 - (d - 120) / 1180)), s = Math.max(0, Math.min(1, (t - 4.2) / 1.4)), l = t > 3.9 ? 0.5 : 0.3 + 0.46 * u * u, c = t > 3.9 ? 0.5 : u; return { level: l + (1 - l) * s, close: c + (1 - c) * s, side: t > 3.9 && t < 5.6 ? 0 : Math.min(1, d / 400), wings: t > 4.9 ? 0 : Math.max(0, Math.min(1, 1 - (d - 120) / 900)) }; };
  const res = { notes: humNotes(key).map((q) => Math.round(q)) };
  for (const [name, secs, at] of [['far', 4, () => ({ level: 0.3, close: 0, side: 1 })], ['near-awake', 4, () => ({ level: 0.72, close: 0.95, side: 0.5 })], ['asleep', 6, () => ({ level: 1, close: 1, side: 0.4 })], ['one-meeting', 9, meet], ['her-wings-alone-beside-him', 4, () => ({ level: 0.0001, close: 1, side: 0, wings: 1 })], ['hum-and-wings-beside-him', 4, () => ({ level: 0.76, close: 1, side: 0, wings: 1 })], ['a-stone-hears-him-to-compare', 1, null]]) {
    const ctx = new OfflineAudioContext(2, Math.round(secs * 44100), 44100), core = new AudioCore(ctx, { lightRoom: true, recorded: true });
    if (at) { const h = new MonarchHum(core); h.set(at(0), key); for (let t = 0.1; t < secs; t += 0.1) ctx.suspend(t).then(() => { h.set(at(t), key); ctx.resume(); }); } else runFx('stoneHears', core, key, 0);
    const buf = await ctx.startRendering(), l = buf.getChannelData(0), r = buf.getChannelData(1); let peak = 0, loud = 0; for (let i = 0; i < l.length; i++) peak = Math.max(peak, Math.abs(l[i]), Math.abs(r[i]));
    const rms = (w, step) => { const e = []; for (let i = 0; i + w <= l.length; i += step) { let s = 0; for (let k = 0; k < w; k++) s += (l[i + k] ** 2 + r[i + k] ** 2) / 2; e.push(Math.sqrt(s / w)); } return e; }; for (const q of rms(17640, 2205)) loud = Math.max(loud, q);
    const fast = rms(882, 882); let rise = 0; for (let i = 1; i < fast.length; i++) if (fast[i] > loud * 0.25) rise = Math.max(rise, 20 * Math.log10(fast[i] / Math.max(fast[i - 1], loud * 0.02)));
    let y = 0, x1 = 0, tot = 0, hi = 0; const a = Math.exp((-2 * Math.PI * 300) / 44100); for (let i = 0; i < l.length; i++) { const x = l[i]; y = a * (y + x - x1); x1 = x; tot += x * x; hi += y * y; }
    const pcm = new Int16Array(l.length * 2); for (let i = 0; i < l.length; i++) { pcm[2 * i] = Math.max(-1, Math.min(1, l[i])) * 32767; pcm[2 * i + 1] = Math.max(-1, Math.min(1, r[i])) * 32767; }
    let bin = ''; const u = new Uint8Array(pcm.buffer); for (let i = 0; i < u.length; i += 8192) bin += String.fromCharCode(...u.subarray(i, i + 8192));
    const db = (q) => +(20 * Math.log10(q + 1e-9)).toFixed(1); res[name] = { peak: db(peak), loud: db(loud), hi: Math.round((100 * hi) / tot), rise: +rise.toFixed(1), env: rms(17640, 17640).map(db), pcm: btoa(bin) };
  }
  return res;
});
console.log('her notes, Hz', all.notes.join(' ')); delete all.notes;
for (const [name, q] of Object.entries(all)) { const d = Buffer.from(q.pcm, 'base64'), h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + d.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22); h.writeUInt32LE(44100, 24); h.writeUInt32LE(176400, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(d.length, 40); fs.writeFileSync(`${out}/${name}.wav`, Buffer.concat([h, d])); console.log(name.padEnd(26), 'peak', q.peak, 'loudest 0.4 s', q.loud, 'over 300 Hz', q.hi, '%, fastest rise in 20 ms', q.rise, 'dB; every 0.4 s', q.env.join(' ')); }
await b.close();
