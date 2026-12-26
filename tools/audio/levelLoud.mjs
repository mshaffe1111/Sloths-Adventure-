/**
 * HOW LOUD A LEVEL IS, whole (ENG-W6LIGHTS, 12-26): plays what levelLoud.ts wrote down through the game's real mixer, at a new game's settings, in its own time, and measures it where it leaves the game (after the
 * compressor and the limiter, core.out). Three times: all of it, the music alone, the sounds alone (the air of the world is with the music). K-weighted as ears are (ITU-R BS.1770: what "LUFS" is).
 *   node tools/audio/levelLoud.mjs <port of a running vite> <folder> <stage> ...        WHAT=sounds: only those, and what the loudest moments are
 * mean: the whole level, its silences left out (gated); loudest 3 s, loudest 0.4 s; peak: the highest sample (dB)
 */
import fs from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright'), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const [port, dir, ...stages] = process.argv.slice(2), WHAT = (process.env.WHAT ?? 'all,music,sounds').split(','), b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
const one = async (stage, what) => {
  const j = JSON.parse(fs.readFileSync(`${dir}/${stage}.json`, 'utf8')), ctx = await b.newContext({ viewport: { width: 390, height: 640 } }), p = await ctx.newPage(), bad = []; p.on('pageerror', (e) => bad.push(e.message.slice(0, 120)));
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  await p.goto(`http://127.0.0.1:${port}/?audiodebug=1&lessons=off`, { timeout: 200000 }); await p.waitForFunction(() => window.__sound, null, { timeout: 200000 }); await p.mouse.click(195, 5); await sleep(8000); // (the recordings are read in)
  await p.evaluate(({ j, what, air }) => {
    const s = window.__sound, core = s.c.core, c = core.ctx, M = (window.__m = { ms: [], peak: 0, done: false, late: 0, vol: [s.musicVolume, s.sfxVolume], rate: c.sampleRate, t: [] });
    if (what === 'music') s.setSfxVolume(0); if (what === 'sounds') { s.setMusicVolume(0); }
    // K weighting: the head's shelf and the low cut
    const shelf = c.createBiquadFilter(); shelf.type = 'highshelf'; shelf.frequency.value = 1500; shelf.gain.value = 4; const cut = c.createBiquadFilter(); cut.type = 'highpass'; cut.frequency.value = 38; cut.Q.value = 0.5;
    const read = (node, on) => { const n = c.createScriptProcessor(4096, 2, 2); n.onaudioprocess = (e) => on(e.inputBuffer.getChannelData(0), e.inputBuffer.getChannelData(1), e.playbackTime); node.connect(n); n.connect(c.destination); (window.__keep ??= []).push(n); };
    core.out.connect(shelf); shelf.connect(cut); let was = 0;
    s.screen('playing', j.world, j.objective === 'boss_lair', j.stage, j.mini, 0, j.objective); s.setWorld(j.world); s.setAmbient(air);
    setTimeout(() => {
      read(cut, (l, r, t) => { let q = 0; for (let i = 0; i < l.length; i++) q += l[i] * l[i] + r[i] * r[i]; if (M.on) { M.ms.push(q / l.length); if (was && t - was > 0.13) M.late++; } was = t; });
      read(core.out, (l, r) => { if (M.on) for (let i = 0; i < l.length; i++) M.peak = Math.max(M.peak, Math.abs(l[i]), Math.abs(r[i])); });
      M.on = true; const t0 = c.currentTime; let k = 0;
      const tick = setInterval(() => { const t = c.currentTime - t0; while (k < j.calls.length && j.calls[k][0] / 30 <= t) { const [, name, a] = j.calls[k++]; s[name](...a); } if (t > j.frames / 30) { clearInterval(tick); M.on = false; M.done = true; } }, 15);
    }, 2500);
  }, { j, what, air: j.air ?? 'gentle_breeze' });
  await p.waitForFunction(() => window.__m.done, null, { timeout: (j.frames / 30 + 90) * 1000 }); const m = await p.evaluate(() => window.__m); await ctx.close();
  const dB = (q) => -0.691 + 10 * Math.log10(q + 1e-12), n = 4096 / m.rate, win = (sec) => { const w = Math.max(1, Math.round(sec / n)), out = []; let q = 0; m.ms.forEach((x, i) => { q += x; if (i >= w) q -= m.ms[i - w]; if (i >= w - 1) out.push(q / w); }); return out; };
  const four = win(0.4), av = (a) => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length), loud = four.filter((q) => dB(q) > -70), gate = dB(av(loud)) - 10, three = win(3), P95 = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length * 0.95)] ?? 0;
  const res = { stage, what, mean: +dB(av(loud.filter((q) => dB(q) > gate))).toFixed(1), three: +dB(Math.max(...three)).toFixed(1), often: +dB(P95(four)).toFixed(1), short: +dB(Math.max(...four)).toFixed(1), peak: +(20 * Math.log10(m.peak)).toFixed(1), late: m.late, secs: Math.round(m.ms.length * n), of: Math.round(j.frames / 30), vol: m.vol, line: win(1).filter((_, i) => i % Math.round(5 / n) === 0).map((q) => Math.round(dB(q))), bad };
  // (the loudest moments, each by what the game had asked for in the half second before: at most one a second)
  const top = []; if (what === 'sounds') { const w4 = Math.round(0.4 / n); for (const [i, q] of four.map((q, i) => [i, q]).sort((x, y) => y[1] - x[1])) { const t = (i + w4 / 2) * n; if (top.length >= 40) break; if (top.some((z) => Math.abs(z.t - t) < 1)) continue; top.push({ t, dB: +dB(q).toFixed(1), by: [...new Set(j.calls.filter((c) => /^(play|stone|cut)/.test(c[1]) && c[0] / 30 > t - 0.6 && c[0] / 30 < t + 0.15).map((c) => c[1].replace('play', '')))].join('+') }); } }
  res.top = top; res.ms = m.ms; res.n = n;
  console.log(`${stage} ${what.padEnd(6)} mean ${res.mean}, loudest 3 s ${res.three}, loudest 0.4 s ${res.short} (19 of 20 under ${res.often}), peak ${res.peak} dB; read ${res.secs} of ${res.of} s, ${res.late} gaps${bad.length ? `; PAGE ERROR ${bad[0]}` : ''}\n   every 5 s: ${res.line.join(' ')}${top.length ? `\n   loudest: ${top.slice(0, 12).map((q) => `${q.dB} at ${q.t.toFixed(0)} s ${q.by}`).join('; ')}` : ''}`); return res;
};
// (what stands out: each loudest sound against the music of the 3 s round it, both alone at the output; the music's run is another one, a step or two apart)
const all = []; for (const s of stages) { const r = await Promise.all(WHAT.map((w) => one(s, w))), m = r.find((q) => q.what === 'music'), f = r.find((q) => q.what === 'sounds'); all.push(...r);
  if (m && f) { const over = f.top.map((q) => { const i = Math.round(q.t / f.n), w = Math.round(1.5 / f.n), x = m.ms.slice(Math.max(0, i - w), i + w), M = -0.691 + 10 * Math.log10(x.reduce((a, b) => a + b, 0) / Math.max(1, x.length) + 1e-12); return { ...q, over: +(q.dB - M).toFixed(1), M: +M.toFixed(1) }; }).sort((a, b) => b.over - a.over); console.log(`${s} what stands most over the music: ${over.slice(0, 8).map((q) => `${q.over > 0 ? '+' : ''}${q.over} at ${q.t.toFixed(0)} s (${q.dB} on ${q.M}) ${q.by}`).join('; ')}`); f.over = over; } }
for (const q of all) delete q.ms; fs.writeFileSync(`${dir}/loud.json`, JSON.stringify(all)); await b.close();
