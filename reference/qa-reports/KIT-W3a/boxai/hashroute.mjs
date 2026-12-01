// FRESH load of a built folder at '#autostart=1&level=3-1' (hash only), the way the new private link opens; upright or sideways.
// With a development-mode build's hooks: Pokey pinned on the shelf under a deep cap, a bank in the lower third, and the sky's lip.
//   node hashroute.mjs <dist> <up|side> <outdir> <label>
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/Sloths-Adventure-/package.json')('playwright');
const [distArg, orient, outDir, label] = process.argv.slice(2);
const dist = path.resolve(distArg), PREFIX = '/Sloths-Adventure-/';
fs.mkdirSync(outDir, { recursive: true });
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.json': 'application/json', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.webm': 'audio/webm' };
const server = http.createServer((req, res) => {
  let u = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (u.startsWith(PREFIX)) u = '/' + u.slice(PREFIX.length); if (u === '/') u = '/index.html';
  const p = path.join(dist, u); if (!p.startsWith(dist) || !fs.existsSync(p) || !fs.statSync(p).isFile()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': T[path.extname(p)] ?? 'application/octet-stream' }); fs.createReadStream(p).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: orient === 'up' ? { width: 390, height: 844 } : { width: 844, height: 390 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await ctx.route(/script\.google\.com/, (r) => r.abort());
const page = await ctx.newPage();
const problems = []; let chunk = '';
page.on('pageerror', (e) => problems.push('page error: ' + e.message.slice(0, 200)));
page.on('console', (m) => m.type() === 'error' && problems.push('console: ' + m.text().slice(0, 200)));
page.on('requestfailed', (r) => { if (!/script\.google/.test(r.url())) problems.push('failed: ' + r.url()); });
page.on('response', (r) => { if (r.status() >= 400) problems.push(`HTTP ${r.status()} ${r.url()}`); else if (/seeds-3-1[-.]/.test(r.url())) chunk = r.url().split('/').pop(); });
const shot = async (n) => { const f = path.join(outDir, `${label}-31-${orient}-${n}.png`); await page.screenshot({ path: f }); console.log('  still', f); };
const url = `http://127.0.0.1:${server.address().port}${PREFIX}index.html#autostart=1&level=3-1`;
console.log(`== ${label} ${orient}: ${url.replace(/^http:\/\/[^/]+/, '')}`);
await page.goto(url, { waitUntil: 'load', timeout: 120000 });
await sleep(6000);
await shot('0-opens');
for (let i = 0; i < 6; i++) { const sk = page.getByRole('button', { name: /^skip/i }).first(); if (await sk.isVisible().catch(() => false)) { await sk.click().catch(() => {}); await sleep(1500); } else break; }
await sleep(5000);
await shot('1-start');
console.log(`  the seed list chunk: ${chunk || 'NOT LOADED'}`);
const hooks = await page.evaluate(() => !!window.__engine);
if (hooks) {
  const info = await page.evaluate(() => {
    const e = typeof window.__engine === 'function' ? window.__engine() : window.__engine, s = e.currentStage;
    const solid = s.platforms.filter((p) => p.type === 'solid' && !p.broken);
    const ys = s.platforms.map((p) => p.y), top = Math.min(...ys), bot = Math.max(...ys);
    const caps = s.platforms.filter((p) => p.type === 'bouncy');
    const capRows = caps.map((c) => { const cx = c.x + c.width / 2; const u = solid.filter((q) => q.y > c.y + 2 && q.x <= cx && q.x + q.width >= cx).sort((a, b) => a.y - b.y)[0]; return { x: Math.round(cx), y: c.y, shelf: u ? { x: Math.round(u.x), y: u.y, w: Math.round(u.width) } : null, stalk: u ? Math.round(u.y - c.y) : null }; });
    const deepCap = [...capRows].filter((c) => c.shelf).sort((a, b) => b.y - a.y)[0];
    const banks = solid.filter((p) => p.height >= 90 && p.y > top + (bot - top) * 0.7).sort((a, b) => a.y - b.y);
    const bank = banks[Math.floor(banks.length / 2)];
    const sky = (s.zones || []).find((z) => z.kind === 'dark' && z.sky)?.sky;
    const lip = sky && solid.find((p) => Math.abs(p.y - sky.lip.y) < 2 && p.x <= sky.lip.x1 && p.x + p.width >= sky.lip.x0);
    const spot = (p) => p && { x: Math.round(p.x + Math.min(p.width / 2, 80)), y: p.y };
    const R = Object.getPrototypeOf(e).render;
    e.render = function () { const pin = window.__pin; if (pin && this.player) { const p = this.player; p.x = pin.x; p.y = pin.y; p.vx = pin.vx ?? 0; p.vy = 0; p.grounded = true; if (this.lives < 5) this.lives = 9; } R.call(this); };
    return { seed: s.gen2?.seed, travel: s.config?.travel, caps: capRows, capShelf: deepCap && { x: Math.min(Math.max(deepCap.x, deepCap.shelf.x + 40), deepCap.shelf.x + deepCap.shelf.w - 40), y: deepCap.shelf.y }, bank: spot(bank), lip: spot(lip) };
  });
  console.log(`  BUILT: travel ${info.travel}, seed ${info.seed}; caps ${info.caps.length}, each cap's stalk to the solid under it (px): ${JSON.stringify(info.caps.map((c) => c.stalk))}; caps with no solid under: ${info.caps.filter((c) => !c.shelf).length}`);
  // (Dot's cards, as a player clears them: 'Tap here' waits for a tap; 'Skip tips' turns the rest of the tips off, so the pinned stills
  // after the start show the moment and not a card over it; the start still keeps the first card as a fresh player sees it)
  const card = async () => {
    for (let i = 0; i < 3; i++) {
      const t = page.getByText(/Tap here when you/i).first(), k = page.getByRole('button', { name: /Skip tips/i }).first();
      if (await t.isVisible().catch(() => false)) { await t.click().catch(() => {}); await sleep(1200); continue; }
      if (await k.isVisible().catch(() => false)) { await k.click().catch(() => {}); await sleep(1200); continue; }
      break;
    }
  };
  // (the camera must HOLD him before a still: after a long pin it eases there; until it does he is off the screen)
  const inView = async () => { for (let t = Date.now(); Date.now() - t < 12000; ) { if (await page.evaluate(() => { const e = typeof window.__engine === 'function' ? window.__engine() : window.__engine, c = e.camera, p = e.player; return p.x > c.x + 40 && p.x < c.x + c.viewportWidth - 40 && p.y > c.y + 80 && p.y < c.y + c.viewportHeight - 20; })) return true; await sleep(250); } return false; };
  const pinAt = async (at, vx = 0) => { await page.evaluate(([p, v]) => { window.__pin = { ...p, vx: v }; }, [at, vx]); };
  for (const [n, at] of [['2-cap-stalk', info.capShelf], ['3-lower-tower', info.bank]]) {
    if (!at) { problems.push(`no spot for ${n}`); continue; }
    await card(); await pinAt(at); await sleep(1500); await card();
    if (!(await inView())) problems.push(`${n}: the camera never held him`);
    await sleep(1200); await card(); await shot(n);
  }
  if (info.lip) {
    // (walking in place on the lip: not 'still', so the sky waits until the camera holds him; then he stands)
    await card(); await pinAt(info.lip, 40); await sleep(1500); await card();
    if (!(await inView())) problems.push('lip: the camera never held him');
    await sleep(800); await card();
    const asleep = await page.evaluate(() => { const e = typeof window.__engine === 'function' ? window.__engine() : window.__engine; for (const [, st] of e.skyWoke ?? []) if (st.at !== undefined) return false; return true; });
    if (!asleep) problems.push('the sky woke before the before-the-wake still');
    await shot('4-lip-before-wake');
    await pinAt(info.lip, 0); await sleep(2600); await shot('5-lip-waking');
    await sleep(4500); await card(); await shot('6-lip-after-wake');
  } else problems.push('no sky lip');
  const woke = await page.evaluate(() => { const e = typeof window.__engine === 'function' ? window.__engine() : window.__engine; let n = 0; for (const [, st] of e.skyWoke ?? []) if (st.at !== undefined) n++; return n; });
  console.log(`  sky woke: ${woke}`);
  if (!woke) problems.push('the sky did not wake');
}
for (const p of problems) console.log('  PROBLEM', p);
console.log(`hashroute ${label} ${orient}: ${problems.length || !chunk ? 'FAIL' : 'PASS'}`);
await browser.close(); server.close(); process.exit(problems.length || !chunk ? 1 : 0);
