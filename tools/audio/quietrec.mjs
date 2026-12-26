/**
 * RECORD A QUIET PLACE (ENG-W5E; src/game/quietPlace.ts) on the real page in real time: he stands outside it, walks in, waits for its line, walks out.
 *   node tools/audio/quietrec.mjs <out prefix> [toy=5-74] [port=4311]
 * Writes <out>-{mix,music,amb}.webm (mix: what the player hears; music: the music bus, the line with it; amb: the forest) and <out>.json: his x and what the quiet
 * place did, by the recording's own clock. The picture of it: tools/audio/quietplot.py.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [out, toy = '5-74', port = '4311'] = process.argv.slice(2);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const vite = spawn('npx', ['vite', '--port', port, '--host', '127.0.0.1', '--strictPort'], { detached: true, stdio: 'ignore' });
await sleep(4000);
const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', '--enable-unsafe-swiftshader'] });
try {
  const p = await b.newPage({ viewport: { width: 640, height: 300 } });
  const errs = [];
  p.on('pageerror', (e) => errs.push(String(e)));
  await p.goto(`http://127.0.0.1:${port}/?audiodebug=1&lessons=off`, { timeout: 120000 });
  await p.waitForFunction(() => window.__play && window.__sound, null, { timeout: 120000 });
  await p.mouse.click(300, 150);
  await sleep(5000);
  for (let i = 0, up = false; i < 4 && !up; i++) {
    await p.evaluate((id) => window.__play(id), toy);
    up = await p.waitForFunction(() => typeof window.__engine === 'function' && !!window.__engine()?.currentStage?.quiet, null, { timeout: 12000 }).then(() => true, () => false);
  }
  await sleep(6000);
  const q = await p.evaluate(() => { const e = window.__engine(), q = e.currentStage.quiet[0], bow = e.currentStage.proto.w5?.web?.bow; const x = q.x0 - 150; Object.assign(e.player, { x, y: bow.floor, vx: 0, vy: 0 }); e.checkpoint = { x, y: bow.floor - 10 }; return { ...q, in: bow.x - 200 }; });
  await sleep(3500); // (the music is up and level)
  await p.evaluate(() => {
    const s = window.__sound, c = s.c, core = c.core, ctx = core.ctx, log = (window.__log = { t0: ctx.currentTime, x: [], did: [] }), at = () => +(ctx.currentTime - log.t0).toFixed(2);
    for (const k of ['quiet', 'phrase']) { const was = c[k].bind(c); let last; c[k] = (a) => { if (a !== last) log.did.push([at(), k, a]); last = a; return was(a); }; }
    window.__tick = setInterval(() => log.x.push([at(), Math.round(window.__engine().player.x)]), 100);
    window.__rec = {};
    window.__stop = [];
    for (const [key, node] of [['mix', core.out], ['music', core.music], ['amb', core.amb]]) {
      const d = ctx.createMediaStreamDestination();
      node.connect(d);
      const r = new MediaRecorder(d.stream, { mimeType: 'audio/webm;codecs=opus', audioBitsPerSecond: 160000 }), parts = [];
      r.ondataavailable = (e) => parts.push(e.data);
      const done = new Promise((ok) => { r.onstop = async () => { const u = new Uint8Array(await new Blob(parts).arrayBuffer()); let t = ''; for (let i = 0; i < u.length; i += 0x8000) t += String.fromCharCode(...u.subarray(i, i + 0x8000)); window.__rec[key] = btoa(t); ok(); }; });
      r.start();
      window.__stop.push(() => { r.stop(); return done; });
    }
  });
  const x = () => p.evaluate(() => window.__engine().player.x);
  const go = async (to) => { const k = to > (await x()) ? 'ArrowRight' : 'ArrowLeft', s = k === 'ArrowRight' ? 1 : -1; await p.keyboard.down(k); for (let i = 0; i < 200 && ((await x()) - to) * s < 0; i++) await sleep(30); await p.keyboard.up(k); };
  await sleep(4000);
  await go(q.in);
  await sleep(14000);
  await go(q.x0 - 150);
  await sleep(5500);
  const res = await p.evaluate(async () => { clearInterval(window.__tick); await Promise.all(window.__stop.map((f) => f())); return { rec: window.__rec, log: window.__log }; });
  for (const [k, v] of Object.entries(res.rec)) fs.writeFileSync(`${out}-${k}.webm`, Buffer.from(v, 'base64'));
  fs.writeFileSync(`${out}.json`, JSON.stringify({ toy, place: q, ...res.log }));
  console.log(JSON.stringify(res.log.did), errs.length ? `page errors: ${errs.join(' | ')}` : 'no page errors');
} finally {
  await b.close();
  try { process.kill(-vite.pid); } catch { /* gone */ }
}
