// REL-31 step 7: open the BUILT test page at 3-1 and 3-2, Normal and Easy, upright (390x844) and sideways (844x390), fresh page each;
// count page errors and console errors, and save a still of each after the stage has run a few seconds.
//   node stills.mjs <dist folder> <out folder>
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const dist = path.resolve(process.argv[2]);
const out = path.resolve(process.argv[3]);
fs.mkdirSync(out, { recursive: true });
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.json': 'application/json', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((req, res) => {
  const u = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  let f = path.join(dist, u);
  if (!f.startsWith(dist)) { res.writeHead(403); return res.end(); }
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  if (!fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': types[path.extname(f)] ?? 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const port = server.address().port;
const browser = await chromium.launch();
let bad = 0;
const lines = [];
for (const stage of ['3-1', '3-2']) for (const setting of ['normal', 'easy']) for (const [w, h, o] of [[390, 844, 'up'], [844, 390, 'side']]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  await ctx.addInitScript((s) => { try { localStorage.setItem('sloth_difficulty', s); } catch {} }, setting);
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(`pageerror: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error') errs.push(`console: ${m.text()}`); });
  page.on('requestfailed', (r) => errs.push(`requestfailed: ${r.url()} ${r.failure()?.errorText}`));
  await page.goto(`http://127.0.0.1:${port}/?autostart=1&level=${stage}`, { waitUntil: 'load', timeout: 120000 });
  // (a fresh save opens World 3's story first: tap its Skip, in the page, until the stage is playing)
  let skips = 0;
  for (let t = 0; t < 8; t++) {
    await page.waitForTimeout(1500);
    const hit = await page.evaluate(() => { const b = [...document.querySelectorAll('button, [role=button]')].find((e) => /^\s*skip\b/i.test(e.textContent ?? '')); if (b) { b.click(); return true; } return false; });
    if (hit) skips++;
  }
  await page.waitForTimeout(6000);
  const name = `${stage}-${setting}-${o}.png`;
  await page.screenshot({ path: path.join(out, name) });
  const line = `${stage} ${setting} ${o} ${w}x${h} (story skips ${skips}): ${errs.length} errors${errs.length ? ' :: ' + errs.slice(0, 3).join(' | ') : ''} -> ${name}`;
  lines.push(line); console.log(line);
  bad += errs.length;
  await ctx.close();
}
await browser.close();
server.close();
console.log(`stills: ${lines.length} views, ${bad} errors in all`);
process.exit(bad ? 1 : 0);
