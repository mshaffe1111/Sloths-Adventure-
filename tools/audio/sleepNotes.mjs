/**
 * THE SLEEPWALKERS' NOTES AS NUMBERS (8-7's gray toy; ENG-W6HERD), rendered off line by the game's own code, at the output (its master compressor and clip included): nobody who made them could hear them.
 * Every note of one play at its own time: its pitch as it sounds, its peak and its loudness (dB, the loudest 0.4 s; a plain effect here is about -18), beside other sounds of the game. And the whole play as .wav.
 *   npx tsx tools/testlink/sleepsim.ts tree --n 1 --notes <notes.json> && node tools/audio/sleepNotes.mjs <port of a running vite> <notes.json> <out dir>
 */
import fs from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [port, file, out] = process.argv.slice(2), notes = JSON.parse(fs.readFileSync(file, 'utf8'));
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch(), page = await (await b.newContext()).newPage();
await page.goto(`http://127.0.0.1:${port}/`);
const all = await page.evaluate(async (notes) => {
  const { AudioCore } = await import('/src/audio/core.ts'), { runFx } = await import('/src/audio/sfx.ts'), R = 44100, db = (x) => +(20 * Math.log10(x + 1e-9)).toFixed(1);
  const render = async (secs, list) => {
    const ctx = new OfflineAudioContext(2, Math.round(secs * R), R), core = new AudioCore(ctx, { lightRoom: true, recorded: true });
    const at = new Map(); for (const n of list) { const t = Math.floor((n.t * R) / 128) * 128 / R; at.set(t, [...(at.get(t) ?? []), n]); }
    for (const [t, ns] of at) { const go = () => ns.forEach((n) => runFx(n.fx ?? 'sleepNote', core, null, n.semi)); if (t < 0.001) go(); else ctx.suspend(t).then(() => { go(); ctx.resume(); }); }
    const buf = await ctx.startRendering(); return [buf.getChannelData(0), buf.getChannelData(1)];
  };
  const level = ([l, r], from = 0, to = l.length / R) => { let peak = 0, loud = 0; const a = Math.round(from * R), z = Math.min(l.length, Math.round(to * R)), w = 17640; for (let i = a; i < z; i++) peak = Math.max(peak, Math.abs(l[i]), Math.abs(r[i])); for (let i = a; i + w <= z; i += 2205) { let s = 0; for (let k = 0; k < w; k++) s += (l[i + k] ** 2 + r[i + k] ** 2) / 2; loud = Math.max(loud, Math.sqrt(s / w)); } return { peak: db(peak), loud: db(loud) }; };
  // (the strongest line of one note alone, in the 0.3 s after its attack)
  const pitch = ([l]) => { let best = 0, line = 0; for (let hz = 100; hz < 2200; hz *= 1.002) { let c = 0, s = 0; for (let i = 0; i < 13230; i += 3) { const p = (2 * Math.PI * hz * i) / R; c += l[1000 + i] * Math.cos(p); s += l[1000 + i] * Math.sin(p); } const q = c * c + s * s; if (q > best) { best = q; line = hz; } } return +line.toFixed(1); };
  const one = {}; for (const semi of [...new Set(notes.map((n) => n.semi))].sort((a, b) => a - b)) { const x = await render(1.4, [{ t: 0, semi }]); one[semi] = { hz: pitch(x), ...level(x) }; }
  const others = {}; for (const [name, fx, arg] of [['a stone hears him', 'stoneHears', 0], ['a teapot about to pour', 'kettle', 3]]) others[name] = level(await render(1.6, [{ t: 0, fx, semi: arg }]));
  const end = notes.at(-1).t + 1.5, whole = await render(end, notes), parts = []; for (let t = 0; t < end; t += 5) parts.push({ t, ...level(whole, t, t + 5) });
  const pcm = new Int16Array(whole[0].length); for (let i = 0; i < pcm.length; i++) pcm[i] = Math.max(-1, Math.min(1, (whole[0][i] + whole[1][i]) / 2)) * 32767; let bin = ''; const u = new Uint8Array(pcm.buffer); for (let i = 0; i < u.length; i += 8192) bin += String.fromCharCode(...u.subarray(i, i + 8192));
  return { one, others, whole: level(whole), parts, pcm: btoa(bin) };
}, notes);
const NAME = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'], name = (q) => { const s = q > 50 ? q - 100 : q; return NAME[(s + 24) % 12] + (5 + Math.floor(s / 12)) + (q > 50 ? ' soft' : ''); };
for (const [s, q] of Object.entries(all.one).sort((a, b) => a[0] - b[0])) console.log(`${name(+s)} (${s}): sounds at ${q.hz} Hz (${(523.2 * 2 ** ((s > 50 ? s - 100 : s) / 12)).toFixed(1)} meant), peak ${q.peak} dB, loudest 0.4 s ${q.loud} dB`);
for (const [k, q] of Object.entries(all.others)) console.log(`beside it, ${k}: peak ${q.peak} dB, loudest 0.4 s ${q.loud} dB`);
console.log(`the whole play: peak ${all.whole.peak} dB, loudest 0.4 s ${all.whole.loud} dB; every 5 s, loudest: ${all.parts.map((q) => q.loud).join(' ')}`);
let line = ''; for (const n of notes) line += `${n.t.toFixed(2)} ${name(n.semi)} ${n.after}, `; console.log(line);
const d = Buffer.from(all.pcm, 'base64'), h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + d.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(44100, 24); h.writeUInt32LE(88200, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(d.length, 40);
fs.writeFileSync(`${out}/lullaby.wav`, Buffer.concat([h, d])); await b.close();
