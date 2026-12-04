// REL-W3 (the lead's 1:02 PM ask): how fast a BUILT test link starts a stage, measured inside the page, not by the still script's
// fixed waits. For each visit (?autostart=1&level=<stage>, the setting in localStorage, 390x844 phone, one fresh context each):
//   load   = the navigation's loadEventEnd (ms after navigation start)
//   story  = a fresh save opens World 1 and World 3 on their story card (Skip): the card is tapped as soon as it shows; 'tap' = when
//   frame  = the first draw (drawImage/fillRect) after the tap into a connected canvas of at least 300x300 px that was NOT drawn before
//            the tap (the stage's canvas, not the card's); reported as ms after the tap (or after navigation start when no card showed)
//   busy   = the summed long tasks (main thread blocked > 50 ms) between the tap and that frame
//   steady = the first moment after that frame from which the next second holds 20 or more animation frames (playable)
//   fps5   = animation frames the page ran in the 5 s after that frame (30 fps game loop: about 150 when smooth)
// Each visit is capped at CAP_MS; a visit with no frame by then prints NO FRAME.
//   node reference/qa-reports/REL-W3/firstframe.mjs <dist> <label> [repeats]    (VISITS=stage:setting,... to choose)
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const dist = path.resolve(process.argv[2]);
const label = process.argv[3] ?? path.basename(dist);
const REPEATS = Number(process.argv[4] ?? 2);
const CAP_MS = Number(process.env.CAP_MS ?? 60000);
const VISITS = (process.env.VISITS ?? '1-1:normal,3-2:normal,3-2:easy,3-1:easy,3-1:normal').split(',').map((v) => v.split(':'));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.webm': 'audio/webm', '.json': 'application/json', '.jpg': 'image/jpeg' };
const server = http.createServer((req, res) => {
  const p = path.join(dist, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!p.startsWith(dist) || !fs.existsSync(p) || !fs.statSync(p).isFile()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': TYPES[path.extname(p)] ?? 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}/index.html`;
const browser = await chromium.launch();
for (let rep = 1; rep <= REPEATS; rep++) {
  for (const [stage, setting] of VISITS) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    await ctx.addInitScript((d) => { try { localStorage.setItem('sloth_difficulty', d); } catch { /* none */ } }, setting);
    await ctx.addInitScript(() => {
      const w = window;
      w.__ff = { frame: null, first: null, firstLong: 0, armed: null, longBefore: 0, raf: [] };
      const seen = new WeakSet();
      try {
        new PerformanceObserver((l) => { for (const e of l.getEntries()) {
          if (w.__ff.armed !== null && w.__ff.frame === null && e.startTime >= w.__ff.armed) w.__ff.longBefore += e.duration;
          if (w.__ff.first === null || e.startTime < w.__ff.first) w.__ff.firstLong += e.duration;
        } }).observe({ type: 'longtask', buffered: true });
      } catch { /* none */ }
      for (const k of ['drawImage', 'fillRect']) {
        const P = CanvasRenderingContext2D.prototype; const orig = P[k];
        P[k] = function (...a) {
          const c = this.canvas;
          if (c && c.isConnected && c.width >= 300 && c.height >= 300) {
            if (w.__ff.first === null) w.__ff.first = performance.now();
            if (w.__ff.armed === null) seen.add(c);
            else if (w.__ff.frame === null && !seen.has(c)) w.__ff.frame = performance.now();
          }
          return orig.apply(this, a);
        };
      }
      const tick = (t) => { w.__ff.raf.push(t); if (w.__ff.raf.length > 2000) w.__ff.raf.shift(); requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    });
    const page = await ctx.newPage();
    const errs = [];
    page.on('pageerror', (e) => errs.push(e.message));
    const t0 = Date.now();
    await page.goto(`${base}?autostart=1&level=${stage}`, { waitUntil: 'load', timeout: 120000 }).catch(() => {});
    // (the story card: tap Skip as soon as it shows, up to 15 s; arm the frame hook at the tap)
    const skip = page.getByRole('button', { name: /skip/i }).first();
    let card = false;
    try { await skip.waitFor({ state: 'visible', timeout: 15000 }); card = true; } catch { /* no card */ }
    if (card) {
      await page.evaluate(() => { window.__ff.armed = performance.now(); });
      await skip.click({ timeout: 10000 }).catch(() => {});
    }
    // (poll from Node, each poll capped: a page whose main thread is busy does not answer evaluate)
    let ff = null;
    while (Date.now() - t0 < CAP_MS) {
      const r = await Promise.race([page.evaluate((card) => (card ? { frame: window.__ff.frame, armed: window.__ff.armed, long: window.__ff.longBefore } : { frame: window.__ff.first, armed: 0, long: window.__ff.firstLong }), card).catch(() => null), new Promise((res) => setTimeout(() => res(null), 5000))]);
      if (r && r.frame !== null) { ff = r; break; }
      await new Promise((res) => setTimeout(res, 250));
    }
    if (!ff) {
      console.log(`${label} ${stage} ${setting} #${rep}: card ${card ? 'tapped' : 'none'}; NO STAGE FRAME in ${((Date.now() - t0) / 1000).toFixed(0)} s; page errors ${errs.length}`);
      await Promise.race([ctx.close(), new Promise((r) => setTimeout(r, 10000))]);
      continue;
    }
    // (steady: the first animation frame after the stage frame from which the next second holds 20 or more frames: playable)
    let steady = null;
    while (steady === null && Date.now() - t0 < CAP_MS + 60000) {
      steady = await Promise.race([page.evaluate((f) => {
        const r = window.__ff.raf; for (let i = 0; i < r.length; i++) { if (r[i] < f) continue; let n = 0; for (let j = i; j < r.length && r[j] <= r[i] + 1000; j++) n++; if (n >= 20 && r[r.length - 1] >= r[i] + 1000) return r[i]; } return null;
      }, ff.frame).catch(() => null), new Promise((res) => setTimeout(() => res(null), 5000))]);
      if (steady === null) await new Promise((res) => setTimeout(res, 1000));
    }
    const m = await Promise.race([page.evaluate((f) => {
      const nav = performance.getEntriesByType('navigation')[0];
      const after = window.__ff.raf.filter((t) => t > f && t <= f + 5000).length;
      return { load: Math.round(nav?.loadEventEnd ?? -1), fps5: after };
    }, ff.frame), new Promise((r) => setTimeout(() => r({ load: -1, fps5: -1 }), 10000))]);
    console.log(`${label} ${stage} ${setting} #${rep}: load ${m.load} ms, card ${card ? 'tapped' : 'none'}, stage frame ${Math.round(ff.frame - ff.armed)} ms after ${card ? 'the Skip tap' : 'navigation start'}, busy ${Math.round(ff.long)} ms of it, STEADY ${steady === null ? 'never' : `${Math.round(steady - ff.armed)} ms`} after ${card ? 'the tap' : 'navigation start'}, ${m.fps5} frames in the 5 s after the first frame, page errors ${errs.length}`);
    await Promise.race([ctx.close(), new Promise((r) => setTimeout(r, 10000))]);
  }
}
await browser.close();
server.close();
console.log('EXIT 0');
