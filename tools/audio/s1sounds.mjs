/**
 * S-1's TWO SOUNDS MADE BY CODE (W8-PITCH-2: a bite into the hedge, a thorn that strains before it tears loose), rendered off line through the game's own mixer beside sounds everybody knows: the hop, the crumbling
 * step, the door. Nobody who made them could hear them; the lead's rule (12-30): not louder than the quietest of the three. Each one's loudest point, its loudest 0.1 s and 0.4 s (dB) and how long it is heard (over -40 dB
 * of full, s), the loudest of its takes. Exit 1 where one of ours is louder.
 *   node tools/audio/s1sounds.mjs <port of a running vite> [out dir for .wav]
 */
import fs from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright'), [port, out] = process.argv.slice(2);
const b = await chromium.launch(), page = await (await b.newContext()).newPage();
await page.goto(`http://127.0.0.1:${port}/`);
const all = await page.evaluate(async () => {
  const { AudioCore } = await import('/src/audio/core.ts'), { runFx } = await import('/src/audio/sfx.ts'), { recFor, playRec, recBank } = await import('/src/audio/sfxRec.ts'), { loadRec, loadRest } = await import('/src/audio/sfxRecLoader.ts'), res = {};
  { const c = new AudioCore(new OfflineAudioContext(2, 44100, 44100), { lightRoom: true, recorded: true }); await loadRec(c); await loadRest(c); }
  const rec = (n, a) => (c, i) => { const r = recFor(n, a, 'stone'); if (!recBank.get(r.fx)?.length || !playRec(c, r)) throw new Error(`${n}: not played (${i})`); };
  for (const [name, secs, takes, go] of [['the hop', 1.2, 4, rec('jump')], ['the crumbling step', 2, 4, rec('crumble')], ['the door', 2.5, 2, rec('gate')], ['a bite', 0.8, 4, (c, i) => runFx('nibble', c, null, i)], ['the creak', 1.6, 2, (c) => runFx('thornCreak', c, null, 0)]]) {
    const q = { peak: -99, r100: -99, r400: -99, long: 0 };
    // (one long rendering, each take in its own stretch of it: a sound has its own shortest gap, on the clock)
    const W = Math.round(secs * 44100), ctx = new OfflineAudioContext(2, W * takes + 4410, 44100), core = new AudioCore(ctx, { lightRoom: true, recorded: true });
    for (let i = 0; i < takes; i++) ctx.suspend(i * secs + 0.05).then(() => { go(core, i); ctx.resume(); });
    const buf = await ctx.startRendering(), L = buf.getChannelData(0), R = buf.getChannelData(1), db = (v) => 20 * Math.log10(v + 1e-9);
    for (let i = 0; i < takes; i++) {
      const l = L.subarray(i * W, (i + 1) * W), r = R.subarray(i * W, (i + 1) * W); let peak = 0, first = -1, last = 0;
      for (let k = 0; k < l.length; k++) { const v = Math.max(Math.abs(l[k]), Math.abs(r[k])); peak = Math.max(peak, v); if (v > 0.01) { if (first < 0) first = k; last = k; } }
      const rms = (w) => { let s = 0, m = 0; for (let k = 0; k < l.length; k++) { s += (l[k] ** 2 + r[k] ** 2) / 2; if (k >= w) s -= (l[k - w] ** 2 + r[k - w] ** 2) / 2; m = Math.max(m, s / w); } return Math.sqrt(m); };
      if (db(peak) > q.peak) { const pcm = new Int16Array(l.length); for (let k = 0; k < l.length; k++) pcm[k] = Math.max(-1, Math.min(1, (l[k] + r[k]) / 2)) * 32767; let bin = ''; const u = new Uint8Array(pcm.buffer); for (let k = 0; k < u.length; k += 8192) bin += String.fromCharCode(...u.subarray(k, k + 8192)); q.pcm = btoa(bin); }
      q.peak = Math.max(q.peak, db(peak)); q.r100 = Math.max(q.r100, db(rms(4410))); q.r400 = Math.max(q.r400, db(rms(17640))); q.long = Math.max(q.long, (last - Math.max(0, first)) / 44100);
    }
    res[name] = q;
  }
  return res;
});
await b.close();
const known = ['the hop', 'the crumbling step', 'the door'], least = (k) => Math.min(...known.map((n) => all[n][k])); let bad = 0;
for (const [n, q] of Object.entries(all)) {
  const over = known.includes(n) ? [] : ['peak', 'r100', 'r400'].filter((k) => q[k] > least(k)); if (over.length) bad++;
  console.log(`${n.padEnd(19)} loudest point ${q.peak.toFixed(1)} dB, loudest 0.1 s ${q.r100.toFixed(1)}, 0.4 s ${q.r400.toFixed(1)}, heard ${q.long.toFixed(2)} s${over.length ? `   LOUDER than the quietest of the three: ${over.join(', ')}` : ''}`);
  if (out) { fs.mkdirSync(out, { recursive: true }); const d = Buffer.from(q.pcm, 'base64'), h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + d.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(44100, 24); h.writeUInt32LE(88200, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(d.length, 40); fs.writeFileSync(`${out}/${n.replace(/ /g, '-')}.wav`, Buffer.concat([h, d])); }
}
process.exit(bad ? 1 : 0);
