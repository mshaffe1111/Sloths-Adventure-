// REL-33B step 7: the BUILT test page (tools/testlink/dist) at a stage, Normal and Easy, upright 390x844 and sideways 844x390, at 2x.
// REL-33's stills33.mjs (a still a few seconds in, page errors, console errors, failed or non-200 requests, the setting read back from
// the save, the stage's name on the page), plus a WALK: the right arrow held (the built page has no engine handle: it is played, as a
// player plays it) for `walk` seconds, a still every 2 s, so the painted giant (body 1, which sets off as he comes to the ledge's lip)
// is on screen in one of them. Every problem on the page counts during the walk too.
//   node reference/qa-reports/REL-33B/probes/stills33b.mjs <dist> <outDir> <stage id> <stage name> [seconds] [walk seconds]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const [distArg, outArg, stage, name, secArg, walkArg] = process.argv.slice(2);
if (!distArg || !outArg || !stage || !name) { console.error('usage: stills33b.mjs <dist> <outDir> <stage id> <stage name> [seconds] [walk seconds]'); process.exit(2); }
const dist = path.resolve(distArg), out = path.resolve(outArg), secs = Number(secArg || 8), walk = Number(walkArg || 16);
fs.mkdirSync(out, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.m4a': 'audio/mp4', '.wav': 'audio/wav', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.ico': 'image/x-icon' };
const server = http.createServer((req, res) => {
  const p = path.join(dist, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!p.startsWith(dist) || !fs.existsSync(p) || !fs.statSync(p).isFile()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': TYPES[path.extname(p)] ?? 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}/index.html`;
const browser = await chromium.launch();
let bad = 0;
for (const setting of ['normal', 'easy']) for (const [shape, w, h] of [['upright', 390, 844], ['sideways', 844, 390]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.addInitScript((d) => { try { localStorage.setItem('sloth_difficulty', d); } catch { /* none */ } }, setting);
  const page = await ctx.newPage();
  const problems = [];
  page.on('console', (m) => m.type() === 'error' && problems.push(`console: ${m.text()}`));
  page.on('pageerror', (e) => problems.push(`page error: ${e.message}`));
  page.on('requestfailed', (r) => problems.push(`failed: ${r.url()} ${r.failure()?.errorText}`));
  page.on('response', (r) => { if (r.status() !== 200 && !r.url().startsWith('data:')) problems.push(`HTTP ${r.status()}: ${r.url()}`); });
  await page.goto(`${base}?autostart=1&level=${stage}`, { waitUntil: 'load', timeout: 120000 });
  let sawName = false;
  for (let t = 0; t < secs * 2; t++) {
    await page.waitForTimeout(500);
    if (!sawName) sawName = await page.evaluate((n) => document.body.innerText.includes(n), name).catch(() => false);
  }
  const stored = await page.evaluate(() => localStorage.getItem('sloth_difficulty')).catch(() => null);
  const file = path.join(out, `${stage}-${setting}-${shape}.jpg`);
  await page.screenshot({ path: file, type: 'jpeg', quality: 85 });
  console.log(`${stage} ${setting} ${shape} ${w}x${h}@2x: setting read back '${stored}', name "${name}" on the page: ${sawName}, start still -> ${path.relative(process.cwd(), file)}`);
  // (THE WALK: the right arrow held, a still every 2 s)
  await page.keyboard.down('ArrowRight');
  for (let t = 2; t <= walk; t += 2) {
    await page.waitForTimeout(2000);
    const wf = path.join(out, `${stage}-${setting}-${shape}-walk${String(t).padStart(2, '0')}s.jpg`);
    await page.screenshot({ path: wf, type: 'jpeg', quality: 85 });
  }
  await page.keyboard.up('ArrowRight');
  await page.waitForTimeout(1000);
  console.log(`  walk: right held ${walk} s, ${walk / 2} stills (${stage}-${setting}-${shape}-walkNNs.jpg); ${problems.length} problems in all`);
  for (const p of problems) console.log(`  ${p}`);
  bad += problems.length + (stored === setting ? 0 : 1) + (sawName ? 0 : 1);
  await ctx.close();
}
await browser.close();
server.close();
console.log(bad ? `stills: FAIL (${bad})` : 'stills: OK, 0 page errors');
process.exit(bad ? 1 : 0);
