/**
 * DIG, THEN WALK WHAT YOU DUG: the built page (build.py --toy join) played one step at a time, both ways up (ENG-W6LIGHTS):
 *   node tools/testlink/joinplay.mjs <out dir> [dig|dig-second|dig-deep] [letters] [easy]      DPR=1|2 EVERY=n (a still every n steps from his last square on; 9)
 * He goes to the carving, digs by letters (tools/inspect/digThen.ts), and stands: stills from his last square till his hands are his, and how long that was; any page error fails it.
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), 'dist-toy-join'), [out, kind = 'dig-deep', plan = 'RRRDDDLRUUURDDDDDDRDRRUUUR....LUU', easy] = process.argv.slice(2), every = Number(process.env.EVERY || 9);
fs.mkdirSync(out, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg' };
const srv = http.createServer((q, r) => { const f = path.join(dist, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); if (!f.startsWith(dist) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] ?? 'application/octet-stream' }); r.end(fs.readFileSync(f)); });
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const browser = await chromium.launch();
let bad = 0;
await Promise.all([['upright', 390, 844], ['sideways', 844, 390]].map(async ([name, width, height]) => {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: Number(process.env.DPR || 1), isMobile: true, hasTouch: true }), page = await ctx.newPage(), errors = [];
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 200)));
  let n = 0;
  const shot = async (what) => { await page.evaluate(() => window.__toy.engine().render()); await page.screenshot({ path: path.join(out, `${name}-${String(n++).padStart(2, '0')}-${what}.png`) }); };
  try {
    await page.goto(`http://127.0.0.1:${srv.address().port}/`);
    const up = () => page.waitForFunction(() => window.__toy?.engine?.()?.player?.grounded, null, { timeout: 60000 });
    await up();
    if (easy) { await page.tap('.ft-chip'); await page.getByText('Normal').tap(); await up(); }
    if (kind !== 'dig') { await page.tap('.ft-chip'); await page.locator('.ft-pick > button').nth(['dig', 'dig-second', 'dig-deep'].indexOf(kind)).tap(); await up(); }
    await page.waitForTimeout(500);
    await shot('hall');
    // (stepped by hand from here: `go` one of left, right, up, down, or null)
    await page.evaluate(() => {
      const e = window.__toy.engine(), i = e.input, of = (k) => e.pieces.find((q) => q.kind === k);
      e.isPaused = true;
      window.__s = { e, pic: of('picture'), hall: of('dugHall'), g: of('picture').walls[0].game.game,
        step(go) { i.triggerTouchMove(go === 'left' || go === 'right' ? go : 'none'); i.triggerTouchClimb(go === 'up' ? -1 : go === 'down' ? 1 : 0); e.update(1 / 30); } };
      const s = window.__s, p = e.player;
      for (let f = 0; f < 200 && p.x < s.hall.hall.x0 + 130; f++) s.step('right');
      for (let f = 0; f < 20; f++) s.step(null);
    });
    await shot('at-the-carving');
    const say = await page.evaluate((plan) => {
      const { step, g, pic } = window.__s, W = { L: 'left', R: 'right', U: 'up', D: 'down' };
      const T = pic.run?.thumb; void T;
      for (let f = 0; f < 120 && pic.run?.phase !== 'play'; f++) step(null);
      if (pic.run?.phase !== 'play') return 'not in the picture';
      let was = '';
      for (const c of plan) {
        if (c === '.') { for (let i = 0; i < 7; i++) step(null); continue; }
        if (c === '~') { for (let i = 0; i < 300 && !g.beasts.some((b) => b.state === 'walk' && Math.hypot(b.x - g.him.x, b.y - g.him.y) < 2.4); i++) step(null); continue; }
        if (c === '*') { for (let i = 0; i < 6000 && !g.done; i++) step(null); continue; }
        if (c !== was) for (let i = 0; i < 3; i++) step(null);
        was = c;
        const x = Math.round(g.him.x), y = Math.round(g.him.y), gone = () => Math.hypot(g.him.x - x, g.him.y - y);
        for (let i = 0; i < 20 && !g.done && !(g.him.way === null && gone() > 0.5); i++) step(gone() > 0.5 ? null : W[c]);
      }
      return g.done ? '' : `not done: he is at ${g.him.x}, ${g.him.y}`;
    }, plan);
    if (say) throw new Error(say);
    let f = 0, mode = '';
    for (; f < 300 && mode !== 'open'; f += every) { await shot(`${(f / 30).toFixed(1)}s-${mode || 'picture'}`); mode = await page.evaluate((k) => { const s = window.__s; for (let i = 0; i < k; i++) s.step(null); return s.hall.mode; }, every); }
    await shot('his');
    for (let k = 0; k < 2; k++) { await page.evaluate(() => { for (let i = 0; i < 8; i++) window.__s.step(null); }); await shot('after'); }
    console.log(`${name}: ${kind} dug, ${(f / 30).toFixed(1)} s from his last square till he may go; ${n} stills`);
  } catch (e) { bad++; await shot('STUCK').catch(() => {}); console.log(`${name}: ${e.message.slice(0, 300)}`); }
  if (errors.length) { bad++; console.log(name, errors); }
  await ctx.close();
}));
await browser.close(); srv.close();
process.exit(bad ? 1 : 0);
