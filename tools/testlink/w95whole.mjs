/**
 * 9-5 WHOLE, PLAYED ON THE BUILT PAGE BY TOUCHES, in real time, both ways up (ENG-W5H): the hand of tools/engine/hand95.ts through the game's own touch layer. On the roads two thumbs, or --one: one that slides and
 * flicks; on the walls a flick a hop. It says whether he got to the end, how long each part took, hearts lost, page errors, and leaves a still of every part.
 *   python3 tools/testlink/build.py --toy w95l && node tools/testlink/w95whole.mjs <out dir> [--easy] [--who sure|child|late|finger|...] [--only upright|sideways] [--seed 11]
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
const { chromium } = createRequire(import.meta.url)('playwright');
const here = path.dirname(fileURLToPath(import.meta.url)), dist = path.join(here, 'dist-toy-w95l'), out = process.argv[2], has = (k) => process.argv.includes(`--${k}`), arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
fs.mkdirSync(out, { recursive: true });
const entry = path.join(out, 'hand-entry.ts'), eng = path.join(here, '../engine/hand95.ts'), lvl = path.join(here, '../../src/game/direct/level95.ts');
fs.writeFileSync(entry, `import { hand95, HANDS95 } from ${JSON.stringify(eng)}; import { tower95 } from ${JSON.stringify(lvl)}; (window as any).__hand = { hand95, tower95, HANDS95 };`);
const made = await build({ configFile: false, logLevel: 'error', root: path.join(here, '../..'), build: { write: false, minify: false, assetsInlineLimit: 1e8, rollupOptions: { input: entry, output: { format: 'iife' } } } });
const code = made.output.find((q) => q.type === 'chunk').code;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg' };
const srv = http.createServer((q, r) => { const f = path.join(dist, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); if (!f.startsWith(dist) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
/** in the page: after each step the hand is asked, and its fingers go */
const play = ([s, who, seed]) => {
  const { hand95, tower95, HANDS95 } = window.__hand, late = HANDS95[who].late ?? 0, held = [], e = window.__toy.engine(), f = e.pieces.find((q) => q.kind === 'flip'), W = innerWidth, Hh = innerHeight, rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647), hand = hand95(e, f, tower95(s), who, rnd);
  const L = { x: W * 0.24, y: Hh * 0.72, on: false, way: '' }, R = { x: W * 0.72, y: Hh * 0.7, on: false }, m = (window.__m = { lost: 0, where: [], parts: [], done: false, log: [] });
  const F = (type, id, x, y) => window.__finger(type, Math.round(x), Math.round(y), id);
  const pad = (q) => {
    const way = q.left ? 'left' : q.right ? 'right' : '';
    if (way !== L.way) { if (!way) { F('touchEnd', 1, 0, 0); L.on = false; } else { if (!L.on) { F('touchStart', 1, L.x, L.y); L.on = true; } F('touchMove', 1, L.x + (way === 'left' ? -46 : 46), L.y); } L.way = way; }
    // (a jump is a flick up of the other thumb, held up as long as he holds it)
    if (q.press) { if (R.on) F('touchEnd', 2, 0, 0); F('touchStart', 2, R.x, R.y); F('touchMove', 2, R.x, R.y - 28); F('touchMove', 2, R.x, R.y - 60); R.on = true; } else if (R.on && !q.jump) { F('touchEnd', 2, 0, 0); R.on = false; }
  };
  const flick = ([x, y]) => { const l = Math.hypot(x, y), n = 4; pad({}); F('touchStart', 3, W * 0.6, Hh * 0.66); for (let i = 1; i <= n; i++) F('touchMove', 3, W * 0.6 + (x / l) * 16 * i, Hh * 0.66 + (y / l) * 16 * i); F('touchEnd', 3, 0, 0); };
  const now = () => (f.on ? 2 * f.k + 1 : 2 * (f.walk ? f.k + 1 : f.k)), was = e.update.bind(e); let part = 0, t = 0, t0 = 0, fell = 0, walls = 0;
  e.update = (dt) => {
    const k0 = f.walk ? f.k + 1 : f.k, r0 = f.roads[k0], f0 = r0?.fell ?? 0; was(dt); t += dt;
    if (m.done) return;
    if (now() !== part && !f.lift) { m.parts.push(+(t - t0).toFixed(1)); t0 = t; part = now(); }
    if (r0 && r0.fell > f0) { if (!r0.row.free) m.lost++; m.where.push(`road ${f.roads.slice(0, k0).filter((q) => q).length} at ${Math.round(e.player.x)}, for stand ${hand.aim}${r0.last && r0.last === r0.row.chase?.home ? ' (the boulder)' : ''}`); hand.lost(t); }
    for (const q of f.log.splice(0)) if (q.what === 'caught' || q.what === 'burn') { const free = f.wall.tries > 0 && f.wall.spared; if (!free) m.lost++; m.where.push(`wall ${f.k + 1}${free ? ' (free)' : ''}`); hand.lost(t); }
    if (!Number.isNaN(f.over)) { m.parts.push(+(t - t0).toFixed(1)); m.done = t; pad({}); return; }
    if (f.lift) held.length = 0; else held.push(hand.next(t)); const q = !f.lift && held.length > late ? held.shift() : {}; /* (a late finger: what he meant some steps ago) */ if (q.flick) flick(q.flick); else if (f.on || f.lift) pad({}); else pad(q.pad ?? {});
    void fell; void walls;
  };
};
let bad = 0;
for (const [name, width, height] of [['upright', 390, 844], ['sideways', 844, 390]].filter(([n]) => !arg('only', '') || n === arg('only', ''))) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, isMobile: true, hasTouch: true }), page = await ctx.newPage(), errors = [], cdp = await ctx.newCDPSession(page), held = new Map(); let queue = Promise.resolve(), touches = 0;
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 200)));
  await page.exposeFunction('__finger', (type, x, y, id) => { touches++; const was = held.get(id); if (type === 'touchEnd') held.delete(id); else held.set(id, { x, y, id }); const touchPoints = type === 'touchEnd' && held.size ? [was] : [...held.values()]; queue = queue.then(() => cdp.send('Input.dispatchTouchEvent', { type, touchPoints })).catch((e) => errors.push(`a touch: ${e.message}`)); });
  await page.goto(`http://127.0.0.1:${srv.address().port}/`); const up = () => page.waitForFunction(() => window.__toy?.engine?.()?.player?.grounded, null, { timeout: 60000 }); await up();
  if (has('easy')) { await page.tap('.ft-chip'); await page.getByText('Normal', { exact: true }).tap(); await page.waitForTimeout(900); await up(); }
  await page.waitForTimeout(600); await page.addScriptTag({ content: code });
  await page.evaluate(play, [has('easy') ? 'easy' : 'normal', arg('who', 'sure'), +arg('seed', '11')]);
  const t0 = Date.now(); let part = -1, n = 0, m;
  for (;;) { m = await page.evaluate(() => ({ ...window.__m, x: Math.round(window.__toy.engine().player.x), y: Math.round(window.__toy.engine().player.y), over: window.__toy.engine().isGameOver })); if (m.parts.length !== part) { part = m.parts.length; await page.waitForTimeout(500); await page.screenshot({ path: path.join(out, `${name}-${String(++n).padStart(2, '0')}.jpg`), type: 'jpeg', quality: 80 }); } if (m.done || m.over || Date.now() - t0 > 480000) break; await page.waitForTimeout(150); }
  await page.waitForTimeout(3000); await page.screenshot({ path: path.join(out, `${name}-end.jpg`), type: 'jpeg', quality: 80 });
  console.log(`${name}, ${has('easy') ? 'easy' : 'normal'}, ${arg('who', 'sure')}: ${m.done ? `HOME in ${m.done.toFixed(0)} s of the game, ${((Date.now() - t0) / 1000).toFixed(0)} real` : `NOT HOME at ${m.x}, ${m.y}${m.over ? ' (game over)' : ''}`}; lost ${m.lost}: ${m.where.join(', ')}; parts ${m.parts.join(' ')}; ${touches} touches; page errors ${errors.length} ${errors.slice(0, 2).join(' | ')}`);
  if (!m.done || errors.length) bad++;
}
fs.rmSync(entry); await browser.close(); srv.close(); process.exit(bad ? 1 : 0);
