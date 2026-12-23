/**
 * WHAT IS SEEN AS IT FALLS (7-6): node tools/testlink/fallshoot.mjs <out dir> [dig | dig-second | dig-deep | dig-all]
 * On the built page (build.py --toy dig), both ways up: he goes in, the picture is dug at once along a set road (nobody's thumb), and from then on it plays by itself, in real
 * time: a still each fifth of a second from the moment it is done until a second after the hall is his, on one sheet.
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), 'dist-toy-dig'), out = process.argv[2], kind = process.argv[3] ?? 'dig';
const LABEL = { dig: 'Dig 1', 'dig-all': 'Dig 1', 'dig-second': 'Dig 2', 'dig-deep': 'Dig 3' };
/** squares dug, in order: a road a person might take, with a dead end or two */
const ROAD = {
  dig: 'RRRDDDDDDDRRULUUDDRRUUULLUU', 'dig-second': 'RRRRDDDDDDDUUULLLDDUURRRRDDDR', 'dig-deep': 'RRRRDDDDDDRDRRUUURLUU',
  // (a child who digs everything)
  'dig-all': 'RDDDDDRUUUURDDDDRUUUURDDDDRUUUUDDDDDR',
};
fs.mkdirSync(out, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const srv = http.createServer((q, r) => { const f = path.join(dist, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); if (!f.startsWith(dist) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
let bad = 0;
for (const [name, width, height] of [['upright', 390, 844], ['sideways', 844, 390]]) {
  const page = await (await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, isMobile: true, hasTouch: true })).newPage();
  page.on('pageerror', (e) => { bad++; console.log(`${name}: ${e.message.slice(0, 200)}`); });
  await page.goto(`http://127.0.0.1:${srv.address().port}/`);
  await page.waitForFunction(() => window.__toy?.engine?.()?.player?.grounded, null, { timeout: 60000 });
  await page.tap('.ft-chip'); await page.waitForTimeout(150); await page.getByText(LABEL[kind]).tap(); await page.waitForTimeout(400);
  await page.keyboard.down('ArrowRight'); await page.waitForFunction(() => { const e = window.__toy.engine(); return e.player.x > e.pieces.find((q) => q.kind === 'picture').walls[0].row.x - 35; }); await page.keyboard.up('ArrowRight');
  await page.waitForFunction(() => window.__toy.engine().pieces.find((q) => q.kind === 'picture').run?.phase === 'play', null, { timeout: 15000 });
  await page.evaluate((road) => {
    const g = window.__toy.engine().pieces.find((q) => q.kind === 'picture').run.game.game, W = { L: 'left', R: 'right', U: 'up', D: 'down' };
    for (const b of g.beasts) b.state = 'gone';
    g.end = 'none';
    for (const s of g.stones) s.state = 'gone';
    for (const c of road) { g.next = null; g.step(0.001, null); for (let i = 0; i < 40; i++) { g.step(1 / 60, i < 6 ? W[c] : null); if (i > 6 && !g.him.way) break; } }
    g.end = 'beasts';
  }, ROAD[kind]);
  const state = () => page.evaluate(() => { const e = window.__toy.engine(), h = e.pieces.find((q) => q.kind === 'dugHall'); return h.mode === 'open' ? 'open' : h.look || h.mode !== 'whole' ? 'falls' : 'before'; });
  for (let i = 0; i < 200 && (await state()) === 'before'; i++) await page.waitForTimeout(16);
  const t0 = Date.now(), stills = []; let opened = 0;
  for (let k = 0; k < 30; k++) { await page.waitForTimeout(Math.max(0, k * 200 - (Date.now() - t0))); stills.push({ t: Date.now() - t0, b: (await page.screenshot({ type: 'jpeg', quality: 85 })).toString('base64') }); if ((await state()) === 'open') { if (!opened && kind === 'dig-all') await page.keyboard.down('ArrowRight'); opened ||= Date.now(); } if (opened && Date.now() - opened > (kind === 'dig-all' ? 2600 : 900)) break; }
  // one sheet of them
  const w = name === 'upright' ? 195 : 422, h = name === 'upright' ? 422 : 195, cols = name === 'upright' ? 8 : 4, sheet = await browser.newPage({ viewport: { width: cols * (w + 6), height: Math.ceil(stills.length / cols) * (h + 24) } });
  await sheet.setContent(`<body style="margin:0;font:13px sans-serif;display:flex;flex-wrap:wrap;gap:6px 6px">${stills.map((s) => `<div style="width:${w}px"><img width=${w} height=${h} src="data:image/jpeg;base64,${s.b}"><br>${(s.t / 1000).toFixed(1)} s</div>`).join('')}</body>`);
  await sheet.waitForTimeout(200);
  await sheet.screenshot({ path: path.join(out, `fall-${kind}-${name}.jpg`), type: 'jpeg', quality: 88 });
  console.log(`${name}: ${stills.length} stills, the hall his after ${((opened - t0) / 1000).toFixed(1)} s`);
}
await browser.close(); srv.close();
process.exit(bad ? 1 : 0);
