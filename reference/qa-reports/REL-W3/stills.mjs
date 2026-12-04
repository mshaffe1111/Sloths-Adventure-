// REL-W3 step 4: open the BUILT test link (tools/testlink/dist) at 3-1 and 3-2 on both settings, upright phone (390x844),
// count page errors and console errors, two stills each (about 3 s into play and about 12 s in). Exit 1 on any page error.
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
for (const stage of ['3-1', '3-2']) {
  for (const setting of ['normal', 'easy']) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    await ctx.addInitScript((d) => { try { localStorage.setItem('sloth_difficulty', d); } catch { /* none */ } }, setting);
    const page = await ctx.newPage();
    const errs = [];
    const cons = [];
    const http404 = [];
    page.on('pageerror', (e) => errs.push(e.message));
    page.on('console', (m) => m.type() === 'error' && cons.push(m.text()));
    page.on('response', (r) => { if (r.status() !== 200 && !r.url().startsWith('data:')) http404.push(`${r.status()} ${r.url()}`); });
    await page.goto(`${base}?autostart=1&level=${stage}`, { waitUntil: 'load', timeout: 120000 });
    await page.waitForTimeout(5000);
    // (a fresh save may open with a story: skip it to reach the stage itself, as smoke.mjs does)
    for (let i = 0; i < 4; i++) {
      const skip = page.getByRole('button', { name: /skip/i }).first();
      if (!(await skip.isVisible().catch(() => false))) break;
      await skip.click().catch(() => {});
      await page.waitForTimeout(2500);
    }
    await page.waitForTimeout(3000);
    const a = path.join(out, `${stage}-${setting}-upright-a.png`);
    await page.screenshot({ path: a });
    await page.waitForTimeout(9000);
    const b = path.join(out, `${stage}-${setting}-upright-b.png`);
    await page.screenshot({ path: b });
    const shown = await page.evaluate(() => {
      const c = document.querySelector('canvas');
      return { canvas: !!c, w: c?.width ?? 0, h: c?.height ?? 0 };
    });
    console.log(`${stage} ${setting}: page errors ${errs.length}, console errors ${cons.length}, non-200 ${http404.length}, canvas ${shown.canvas ? `${shown.w}x${shown.h}` : 'NONE'}; stills ${path.basename(a)} ${path.basename(b)}`);
    for (const e of errs) console.log(`  page error: ${e}`);
    for (const e of cons) console.log(`  console: ${e}`);
    for (const e of http404) console.log(`  http: ${e}`);
    pageErrors += errs.length;
    await ctx.close();
  }
}
await browser.close();
server.close();
console.log(pageErrors ? `stills: FAIL (${pageErrors} page errors)` : 'stills: OK (0 page errors on 3-1 and 3-2, both settings)');
process.exit(pageErrors ? 1 : 0);
