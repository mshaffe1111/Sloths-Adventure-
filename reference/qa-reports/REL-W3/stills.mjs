// REL-W3 step 4: open the BUILT test link (tools/testlink/dist) at 3-2 and 3-1 on both settings, upright phone (390x844),
// count page errors and console errors, two stills each (about 3 s into play and about 12 s in). Exit 1 on any page error or a
// visit whose page never answers. Every screenshot is capped (CAP_MS): a page whose main thread is busy (3-1 Normal's seed walk on
// this line) is polled every 30 s up to BUSY_MS and reported as BUSY with the seconds it took, never waited on forever.
//   node reference/qa-reports/REL-W3/stills.mjs [dist] [out]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const dist = path.resolve(process.argv[2] ?? 'tools/testlink/dist');
const out = path.resolve(process.argv[3] ?? 'reference/qa-reports/REL-W3/stills');
fs.mkdirSync(out, { recursive: true });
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
let pageErrors = 0;
const VISITS = (process.env.VISITS ?? '3-2:normal,3-2:easy,3-1:easy,3-1:normal').split(',').map((v) => v.split(':'));
const CAP_MS = 20000;
const BUSY_MS = Number(process.env.BUSY_MS ?? 1200000);
const capped = (pr, ms) => Promise.race([pr.then(() => true, () => false), new Promise((r) => setTimeout(() => r(false), ms))]);
let stuck = 0;
{
  for (const [stage, setting] of VISITS) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    await ctx.addInitScript((d) => { try { localStorage.setItem('sloth_difficulty', d); } catch { /* none */ } }, setting);
    const page = await ctx.newPage();
    const errs = [];
    const cons = [];
    const http404 = [];
    page.on('pageerror', (e) => errs.push(e.message));
    page.on('console', (m) => m.type() === 'error' && cons.push(m.text()));
    page.on('response', (r) => { if (r.status() !== 200 && !r.url().startsWith('data:')) http404.push(`${r.status()} ${r.url()}`); });
    const t0 = Date.now();
    const secs = () => ((Date.now() - t0) / 1000).toFixed(0);
    page.on('pageerror', (e) => console.log(`  [${secs()} s] page error: ${e.message.slice(0, 300)}`));
    await page.goto(`${base}?autostart=1&level=${stage}`, { waitUntil: 'load', timeout: 120000 });
    await page.waitForTimeout(5000);
    // (a fresh save may open with a story: skip it to reach the stage itself, as smoke.mjs does)
    for (let i = 0; i < 4; i++) {
      const skip = page.getByRole('button', { name: /skip/i }).first();
      // (the VALUE of isVisible, capped: capped() alone says only that the call answered, and a false answer clicked a missing button)
      const seen = await Promise.race([skip.isVisible().catch(() => false), new Promise((r) => setTimeout(() => r(false), CAP_MS))]);
      if (!seen) break;
      await capped(skip.click(), CAP_MS);
      await page.waitForTimeout(2500);
    }
    await page.waitForTimeout(3000);
    const a = path.join(out, `${stage}-${setting}-upright-a.png`);
    // (the first still: retried every 30 s while the page does not answer, up to BUSY_MS)
    let okA = await capped(page.screenshot({ path: a, timeout: CAP_MS }), CAP_MS + 2000);
    while (!okA && Date.now() - t0 < BUSY_MS) {
      console.log(`  [${secs()} s] ${stage} ${setting}: the page does not answer (busy); page errors so far ${errs.length}`);
      await new Promise((r) => setTimeout(r, 30000));
      okA = await capped(page.screenshot({ path: a, timeout: CAP_MS }), CAP_MS + 2000);
    }
    if (!okA) {
      console.log(`${stage} ${setting}: BUSY: no frame in ${secs()} s; page errors ${errs.length}, console errors ${cons.length}; NO STILLS`);
      for (const e of errs) console.log(`  page error: ${e.slice(0, 300)}`);
      pageErrors += errs.length; stuck++;
      await capped(ctx.close(), 10000);
      continue;
    }
    const firstAt = secs();
    await page.waitForTimeout(9000);
    const b = path.join(out, `${stage}-${setting}-upright-b.png`);
    const okB = await capped(page.screenshot({ path: b, timeout: CAP_MS }), CAP_MS + 2000);
    const shown = (await Promise.race([page.evaluate(() => {
      const c = document.querySelector('canvas');
      return { canvas: !!c, w: c?.width ?? 0, h: c?.height ?? 0 };
    }), new Promise((r) => setTimeout(() => r({ canvas: false, w: 0, h: 0, busy: true }), CAP_MS))]));
    console.log(`${stage} ${setting}: first still at ${firstAt} s; page errors ${errs.length}, console errors ${cons.length}, non-200 ${http404.length}, canvas ${shown.canvas ? `${shown.w}x${shown.h}` : shown.busy ? 'BUSY' : 'NONE'}; stills ${path.basename(a)} ${okB ? path.basename(b) : '(second still: no answer)'}`);
    for (const e of errs) console.log(`  page error: ${e}`);
    for (const e of cons) console.log(`  console: ${e}`);
    for (const e of http404) console.log(`  http: ${e}`);
    pageErrors += errs.length;
    await capped(ctx.close(), 10000);
  }
}
await browser.close();
server.close();
console.log(pageErrors || stuck ? `stills: FAIL (${pageErrors} page errors, ${stuck} visits with no frame)` : `stills: OK (0 page errors; ${VISITS.map((v) => v.join(' ')).join(', ')})`);
process.exit(pageErrors || stuck ? 1 : 0);
