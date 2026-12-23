/**
 * THE DUG CARVING'S PAGE, PLAYED BY A FINGER on the built page in real time, both ways up (ENG-W7DIG): node tools/testlink/digplay.mjs <out dir> [kind: dig|dig-second] [fireflies]
 * One finger (real touch events, never lifted at a corner) goes up under a stone, holds it till a beast is close and steps aside; stills of each moment, how long each
 * turn took from the finger to the picture, what was written down, any page error.
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), 'dist-toy-dig'), out = process.argv[2], kind = process.argv[3] ?? 'dig';
fs.mkdirSync(out, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg' };
const srv = http.createServer((q, r) => { const f = path.join(dist, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); if (!f.startsWith(dist) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
let bad = 0;
await Promise.all([['upright', 390, 844], ['sideways', 844, 390]].map(async ([name, width, height]) => {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }), page = await ctx.newPage(), errors = [];
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 200)));
  page.on('console', (m) => { if (m.type() === 'error' && !/404/.test(m.text())) errors.push(m.text().slice(0, 200)); });
  const shot = (n) => page.screenshot({ path: path.join(out, `dig-${n}-${name}.jpg`), type: 'jpeg', quality: 86 });
  const S = () => page.evaluate(() => { const e = window.__toy.engine(), f = e.pieces.find((q) => q.kind === 'picture'), g = f.run?.game.game; return { x: e.player.x, y: e.player.y, phase: f.run?.phase ?? null, stone: f.walls[0].stone, again: !!document.querySelector('.ft-again'), g: g && { x: g.him.x, y: g.him.y, way: g.him.way, state: g.him.state, cols: g.cols, seeds: g.seeds, beasts: g.beasts.map((b) => b.state), at: g.beasts.map((b) => ({ x: b.x, y: b.y, state: b.state })), sent: g.sent, stones: g.stones.map((s) => ({ x: s.x, y: s.y, state: s.state })), rubs: g.rubs, done: g.done, rock: [...g.rock] } }; });
  const until = async (fn, s = 12) => { for (const end = Date.now() + s * 1000; Date.now() < end; await page.waitForTimeout(16)) { const q = await S(); if (fn(q)) return q; } throw new Error(`stuck: ${JSON.stringify(await S()).slice(0, 700)}`); };
  const cdp = await ctx.newCDPSession(page), fing = { x: width / 2, y: height * 0.72, down: false };
  const send = (type) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: fing.x, y: fing.y, id: 1 }] });
  const slide = async (dx, dy, n = 4) => { if (!fing.down) { fing.down = true; await send('touchStart'); } for (let i = 0; i < n; i++) { fing.x += dx / n; fing.y += dy / n; await send('touchMove'); await page.waitForTimeout(16); } };
  const lift = async () => { if (fing.down) { fing.down = false; await send('touchEnd'); } fing.x = width / 2; fing.y = height * 0.72; };
  const V = { left: [-36, 0], right: [36, 0], up: [0, -36], down: [0, 36] }, turns = [];
  /** a corner without lifting: the finger bends, and the time till the picture has him going that way */
  const go = async (way, till, s) => { const t = Date.now(); if (fing.x < 60 || fing.x > width - 60 || fing.y < 60 || fing.y > height - 60) await lift(); await slide(...V[way]); await until((q) => !q.g || q.g.way === way || till(q), 3).catch(() => {}); turns.push(Date.now() - t); return until((q) => !q.g || q.g.done || till(q), s); };
  const to = async (x, y) => { for (let k = 0; k < 40; k++) { const { g } = await S(); if (!g || g.done || (Math.abs(g.x - x) < 0.35 && Math.abs(g.y - y) < 0.35)) return; if (g.state !== 'in') { await lift(); await page.waitForTimeout(200); continue; } const solid = (cx, cy) => g.rock[cy * g.cols + cx] || g.stones.some((s) => s.state !== 'gone' && Math.round(s.x) === cx && Math.round(s.y) === cy); const cx = Math.round(g.x), cy = Math.round(g.y), h = Math.abs(x - g.x) > 0.35 && !solid(cx + Math.sign(x - cx), cy); if (h) { const w = x > g.x ? 'right' : 'left'; await go(w, (q) => q.g.state !== 'in' || (w === 'right' ? q.g.x >= x - 0.3 : q.g.x <= x + 0.3) || solid(Math.round(q.g.x) + Math.sign(x - q.g.x), Math.round(q.g.y)), 6); } else { const w = y > g.y ? 'down' : 'up'; await go(w, (q) => q.g.state !== 'in' || (w === 'down' ? q.g.y >= y - 0.3 : q.g.y <= y + 0.3) || solid(Math.round(q.g.x), Math.round(q.g.y) + Math.sign(y - q.g.y)), 6); } } };
  try {
    await page.goto(`http://127.0.0.1:${srv.address().port}/`);
    await page.waitForFunction(() => window.__toy?.engine?.()?.player?.grounded, null, { timeout: 60000 });
    await page.waitForTimeout(400);
    await shot('1-hall');
    await page.tap('.ft-chip');
    await page.waitForTimeout(150);
    await shot('0-switch');
    if (process.argv[4] === 'fireflies') { await page.getByText('Fireflies').tap(); await page.waitForTimeout(400); await page.tap('.ft-chip'); }
    await page.locator('.ft-pick > button').nth(['dig', 'dig-second', 'dig-deep'].indexOf(kind)).tap();
    await page.waitForTimeout(500);
    await slide(60, 0, 8);
    await until((q) => q.x > 385);
    await lift();
    await until((q) => q.phase === 'in');
    await page.waitForTimeout(220);
    await shot('2-going-in');
    await until((q) => q.phase === 'play');
    await shot('3-in');
    const near = (g) => Math.min(99, ...g.at.filter((b) => b.state === 'walk').map((b) => Math.hypot(b.x - g.x, b.y - g.y)));
    if (kind === 'dig') { await to(3, 0); await to(3, 3); await shot('4-small'); await to(3, 6); await shot('5-small-a-room'); await lift(); await page.waitForTimeout(300); const had = await S(); await cdp.send('Emulation.setDeviceMetricsOverride', { width: height, height: width, deviceScaleFactor: 2, mobile: true }); await page.waitForTimeout(350); const now = await S(); { const { data } = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 86 }); fs.writeFileSync(path.join(out, `dig-turned-from-${name}.jpg`), Buffer.from(data, 'base64')); } await cdp.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 2, mobile: true }); await page.waitForTimeout(250); console.log(`${name}: turned while he digs: ${now.g.x === had.g.x && now.g.y === had.g.y && now.phase === 'play' ? 'he stands where he stood, the picture goes on' : (bad++, `CHANGED ${JSON.stringify([had.g.x, had.g.y, now.g.x, now.g.y, now.phase])}`)}`); for (const [x, y] of [[3, 7], [5, 7], [5, 6], [4, 6], [4, 4]]) await to(x, y); await lift();
      // (he holds the stone up till one is close, and steps out on the side they do not come from; then the next stone, till both are gone)
      let first = true;
      for (const end = Date.now() + 60000; Date.now() < end;) {
        const { g, phase } = await S();
        if (!g || g.done || phase !== 'play') break;
        const s = g.stones.find((q) => q.state === 'still' && Math.round(q.x) === Math.round(g.x) && Math.round(q.y) === Math.round(g.y) - 1);
        if (!s) { const t = g.stones.find((q) => q.state === 'still'); if (!t || g.state !== 'in') { await lift(); await page.waitForTimeout(80); continue; } if (Math.round(g.y) !== t.y + 1) await to(Math.round(g.x), t.y + 1); await to(t.x, t.y + 1); await lift(); continue; }
        if (near(g) > 2.4) { await page.waitForTimeout(16); continue; }
        if (first) await shot('6-small-he-holds-it');
        const side = g.x < 7 ? 'right' : 'left';
        await slide(...V[side]); await page.waitForTimeout(260); await lift();
        if (first) { await until((q) => !q.g || q.g.stones.every((t) => t.state !== 'wobble'), 3); await shot('7-small-it-falls'); first = false; }
      }
      const q = await S();
      console.log(`${name}: the first picture by a finger: beasts ${q.g ? q.g.beasts.join(' ') : 'gone'}, sent off by a stone ${q.g?.sent}, rubbed out ${q.g?.rubs}, done ${q.g?.done}`);
      if (q.phase === 'hold') await shot('8-small-the-face-wakes'); else if (!q.g?.done) throw new Error('the first picture not done in a minute');
    }
    else {
      // (SCOUT-W7's road: the lone one first; then the pair, brought out and under the one stone together; then round to the face)
      const hold = async (n, side) => { await lift(); await until((q) => near(q.g) < 2.3, 8); await shot(n); await slide(...V[side]); await page.waitForTimeout(260); };
      for (const p of [[3, 0], [3, 6], [2, 6], [2, 4]]) await to(...p);
      await hold('4-second-the-lone-one', 'left'); await to(1, 4); await to(1, 0); await to(4, 0); await to(4, 7); await to(5, 7); await to(5, 5);
      await hold('5-second-the-pair', 'right'); await to(6, 5); await lift(); await until((q) => q.g.stones.every((t) => t.state !== 'wobble'), 3); await page.waitForTimeout(250); await shot('6-second-both');
      await to(6, 0); await to(4, 0); await to(4, 7); await to(7, 7); await lift();
      const q = await until((v) => !v.g || v.g.done, 6);
      await page.waitForTimeout(150);
      await shot('7-second-the-face');
      console.log(`${name}: the second picture by a finger: sent off by a stone ${q.g?.sent}, rubbed out ${q.g?.rubs}, done ${q.g?.done}`);
    }
    {
      await until((q) => q.phase === null && q.stone === 'wobble', 6);
      await until((q) => q.stone === 'down');
      await shot('9-the-real-stone');
      const kb = page.keyboard;
      await kb.down('ArrowRight');
      await until((q) => q.x > 660); await kb.down('ArrowUp'); await page.waitForTimeout(250); await kb.up('ArrowUp'); await page.waitForTimeout(60); await kb.down('ArrowUp'); await page.waitForTimeout(250); await kb.up('ArrowUp');
      await until((q) => q.y < 900, 4); await until((q) => q.y <= 881, 4).catch(() => {});
      await page.waitForTimeout(100); await kb.down('ArrowUp'); await page.waitForTimeout(280); await kb.up('ArrowUp'); await page.waitForTimeout(40); await kb.down('ArrowUp'); await page.waitForTimeout(280); await kb.up('ArrowUp');
      await until((q) => q.again, 10); await kb.up('ArrowRight');
      const kept = await page.evaluate(() => JSON.parse(localStorage.getItem('dig-toy-plays') ?? '[]'));
      console.log(`${name}: to the way out; written down:\n    ${(kept.at(-1)?.lines ?? ['NONE']).join('\n    ')}`);
    }
    turns.sort((a, b) => a - b);
    console.log(`${name}: ${turns.length} turns by a finger that never lifted; from the bend's start till he goes that way: middle ${turns[turns.length >> 1]} ms, slowest ${turns.at(-1)} ms`);
  } catch (e) { bad++; console.log(`${name}: FAIL ${e.message.slice(0, 900)}`); await shot('fail').catch(() => {}); }
  if (errors.length) { bad++; console.log(`${name}: page errors: ${errors.slice(0, 4).join(' | ')}`); }
  await ctx.close();
}));
await browser.close(); srv.close();
process.exit(bad ? 1 : 0);
