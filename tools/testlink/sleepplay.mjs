/**
 * THE SLEEPWALKERS' TOY PLAYED BY REAL TOUCHES (8-7 in gray; ENG-W6HERD), upright and sideways: python3 tools/testlink/build.py --toy w87 && node tools/testlink/sleepplay.mjs <out dir> [--way bridge] [--hand 0.3] [--easy] [--upright | --sideways] [--shots]
 * app=<port>: in the game itself on a dev server there (npx vite --port <port>), with no page built.
 * The hand looks (its reaction late, `--hand` s), then does one of four things: run, stand, flick, lift. It plays by what is on the screen: where they are, where the gaps are.
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { plan } from './sleephand.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const here = path.dirname(fileURLToPath(import.meta.url)), argv = process.argv.slice(2), dist = path.join(here, 'dist-toy-w87'), out = argv[0], opt = (k, d) => (argv.includes(`--${k}`) ? argv[argv.indexOf(`--${k}`) + 1] : d), way = opt('way', ''), late = +opt('hand', 0.3), shots = argv.includes('--shots'), app = argv.find((a) => a.startsWith('app='))?.slice(4);
fs.mkdirSync(out, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const f = path.join(dist, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); if (!f.startsWith(dist) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
await Promise.all([['upright', 390, 844], ['sideways', 844, 390]].filter(([n]) => !(argv.includes('--upright') || argv.includes('--sideways')) || argv.includes(`--${n}`)).map(async ([name, width, height]) => {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, isMobile: true, hasTouch: true }), page = await ctx.newPage(); page.on('pageerror', (e) => console.log(name, 'PAGE ERROR', e.message));
  if (app) { await ctx.route(/script\.google\.com/, (q) => q.abort()); await page.addInitScript((easy) => { localStorage.setItem('sloth_difficulty', easy ? 'easy' : 'normal'); }, argv.includes('--easy')); await page.goto(`http://127.0.0.1:${app}/?lessons=off&layout=0`, { timeout: 90000 }); await page.waitForFunction(() => typeof window.__play === 'function', null, { timeout: 90000 }); await page.waitForTimeout(800); await page.evaluate(() => { window.__toy = { engine: () => (typeof window.__engine === 'function' ? window.__engine() : window.__engine ?? null) }; window.__play('8-70', 1); }); }
  else await page.goto(`http://127.0.0.1:${srv.address().port}/`); await page.waitForFunction(() => window.__toy?.engine()?.player && window.__toy.engine().pieces?.some((q) => q.kind === 'sleepwalk') && window.__toy.engine().gameTime > 0.2, null, { timeout: 60000 });
  if (!app && argv.includes('--easy')) { await page.tap('.ft-chip'); await page.waitForTimeout(150); await page.getByText('Normal', { exact: true }).tap(); await page.waitForTimeout(400); }
  if (way) { await page.tap('.ft-chip'); await page.waitForTimeout(150); await page.getByText(way, { exact: true }).tap(); await page.waitForTimeout(500); }
  const S = () => page.evaluate(() => { const e = window.__toy.engine(), p = e.player, s = e.pieces.find((q) => q.kind === 'sleepwalk'), r = s.run; return { t: r.t, x: p.x, y: p.y, vx: p.vx, vy: p.vy, g: p.grounded, c: !!p.climbing, hangs: r.hangs?.gap ?? null, gaps: r.row.gaps, nest: r.row.nest, ladders: r.row.ladders, boxes: r.row.boxes, enough: r.row.enough, w: r.walkers.map((w) => ({ x: w.x, y: w.y, dir: w.dir, how: w.how, fell: w.fell })), done: r.done, log: r.log.length }; });
  const cdp = await ctx.newCDPSession(page), tx = width * 0.4, ty = height * 0.82; let on = 0;
  const touch = (type, x = tx, y = ty) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] });
  const lift = async () => { if (on) await touch('touchEnd'); on = 0; };
  const run = async (d) => { if (on === d) return; await lift(); await page.waitForTimeout(30); await touch('touchStart'); for (const k of [14, 34, 58, 72]) await touch('touchMove', tx + d * k); on = d; };
  const flick = async (d) => { await lift(); await page.waitForTimeout(30); await touch('touchStart'); for (const k of [1, 2, 3, 4, 5]) await touch('touchMove', tx + d * k * 13, ty - k * 15); on = d || 9; };
  const pull = async () => { if (on === 7) return; await lift(); await page.waitForTimeout(30); await touch('touchStart'); for (const k of [14, 34, 58, 72]) await touch('touchMove', tx, ty + k); on = 7; };
  const hand = plan(), seen = []; let shot = 0, idle = 0, longest = 0, last = 0, moves = 0, was = '';
  for (const end = Date.now() + 200000; Date.now() < end; await page.waitForTimeout(30)) {
    const s = await S(); seen.push([Date.now(), s]); if (s.done) break;
    // (what he acts on is what stood there `late` s ago; where he himself is he feels at once)
    const old = seen.findLast?.(([t]) => t <= Date.now() - late * 1000)?.[1] ?? seen[0][1], w = hand({ ...s, w: old.w });
    const key = JSON.stringify(w); if (key !== was) { moves++; longest = Math.max(longest, s.t - last); last = s.t; was = key; }
    if (w.do === 'run') await run(w.dir); else if (w.do === 'flick') { await flick(w.dir); await page.waitForTimeout(110); } else if (w.do === 'twice') { await flick(0); await page.waitForTimeout(230); await flick(0); await page.waitForTimeout(400); } else if (w.do === 'down') await pull(); else if (w.do !== 'keep') await lift();
    if (shots && s.t > shot * 1.25) { await page.screenshot({ path: path.join(out, `${name}-${String(shot).padStart(2, '0')}.png`) }); shot++; }
  }
  await lift(); const s = await S(); await page.waitForTimeout(300); await page.screenshot({ path: path.join(out, `${name}-end.png`) });
  const log = await page.evaluate(() => window.__toy.engine().pieces.find((q) => q.kind === 'sleepwalk').run.log);
  console.log(`${name}, hand ${late} s${argv.includes('--easy') ? ', Easy' : ''}: ${s.done ? 'HOME' : 'NOT DONE'} at ${s.t.toFixed(1)} s, ${log.filter((e) => e.what === 'falls').length} fell, ${log.filter((e) => e.what === 'takes').length} bridges, longest without a move ${longest.toFixed(1)} s`);
  console.log('  ', log.filter((e) => !['on', 'off'].includes(e.what)).map((e) => `${e.t.toFixed(1)} ${e.what}${e.who ?? ''}${e.n !== undefined ? `/${e.n}` : ''}`).join(', '));
}));
await browser.close(); srv.close();
