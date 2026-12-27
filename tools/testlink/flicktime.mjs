/**
 * HOW LONG A FLICK TAKES, inside the crossing's built page (ENG-W7DIG): node tools/testlink/flicktime.mjs
 * From the finger down, and from the touch that has gone far enough to be a way, to the game step in which he hops: read in the page's own clock, so the
 * browser driver's own slowness is not in it. Flicks of 60 px at three speeds, from a bank, sideways and back, both ways up.
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), 'dist-toy-dig');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const srv = http.createServer((q, r) => { const f = path.join(dist, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); if (!f.startsWith(dist) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
for (const [name, width, height] of [['upright', 390, 844], ['sideways', 844, 390]]) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, isMobile: true, hasTouch: true }), page = await ctx.newPage();
  await page.goto(`http://127.0.0.1:${srv.address().port}/`);
  await page.waitForFunction(() => window.__toy?.engine?.()?.player?.grounded, null, { timeout: 60000 });
  await page.tap('.ft-chip'); await page.waitForTimeout(150); await page.getByText('Crossing: five chairs').tap(); await page.waitForTimeout(500);
  await page.keyboard.down('ArrowRight'); await page.waitForFunction(() => window.__toy.engine().player.x > 385); await page.keyboard.up('ArrowRight');
  await page.waitForFunction(() => window.__toy.engine().pieces.find((q) => q.kind === 'picture').run?.phase === 'play', null, { timeout: 10000 });
  // the flick is made in the page itself, so its speed is what it says; the game step is watched from inside
  const rows = await page.evaluate(async () => {
    const run = window.__toy.engine().pieces.find((q) => q.kind === 'picture').run, g = run.game.game, el = document.elementFromPoint(innerWidth / 2, innerHeight * 0.75), out = [];
    let hopAt = 0; const step = g.step.bind(g);
    g.step = (dt, w) => { const ev = step(dt, w); if (ev.includes('hop')) hopAt = performance.now(); return ev; };
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    for (const ms of [60, 100, 160]) for (let k = 0; k < 16; k++) {
      const dx = k % 2 ? -60 : 60, x0 = innerWidth / 2, y0 = innerHeight * 0.75, T = (type, x) => { const t = new Touch({ identifier: 7, target: el, clientX: x, clientY: y0 }); el.dispatchEvent(new TouchEvent(type, { bubbles: true, cancelable: true, touches: type === 'touchend' ? [] : [t], targetTouches: type === 'touchend' ? [] : [t], changedTouches: [t] })); };
      hopAt = 0;
      await wait(300 + (k * 7) % 33);
      const t0 = performance.now(); T('touchstart', x0);
      for (;;) { await wait(4); const u = Math.min(1, (performance.now() - t0) / ms); T('touchmove', x0 + dx * u); if (u === 1) break; }
      T('touchend', x0 + dx);
      for (let i = 0; i < 100 && !hopAt; i++) await wait(5);
      out.push({ ms, late: hopAt - t0 });
    }
    return out;
  });
  for (const ms of [60, 100, 160]) { const v = rows.filter((r) => r.ms === ms).map((r) => r.late).sort((a, b) => a - b); console.log(`${name}, a flick of 60 px in ${ms} ms: finger down to the hop, middle ${v[8].toFixed(0)} ms, slowest ${v.at(-1).toFixed(0)} ms${v[0] < 0 ? '  (SOME NEVER HOPPED)' : ''}`); }
  await ctx.close();
}
await browser.close(); srv.close();
