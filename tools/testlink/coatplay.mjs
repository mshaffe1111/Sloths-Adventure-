/**
 * 9-6 IN GRAY PLAYED ON THE BUILT PAGE WITH ONE FINGER (ENG-W9HEAT; direct/coatHarness.ts), upright and sideways side by side, to the door: real touches (slides and flicks), real time, by one of four
 * thumbs (coathand.mjs: knows, child, late, never). It reads the stage, so it proves a thumb can do it, not that a child will.
 *   python3 tools/testlink/build.py --toy w96 && node tools/testlink/coatplay.mjs [out dir for pictures] [easy] [--who child] [--upright | --sideways] [--two] [--from 7: the places from the 7th on] (pictures at 2 px a point)
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { coatHand } from './coathand.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const here = path.dirname(fileURLToPath(import.meta.url)), argv = process.argv.slice(2), dist = path.join(here, `dist-toy-${argv.includes('--page') ? argv[argv.indexOf('--page') + 1] : 'w96'}`), out = argv.find((a, i) => !a.startsWith('--') && a !== 'easy' && !['--who', '--from', '--page'].includes(argv[i - 1])) ?? path.join(here, 'coatplay-out');
if (!fs.existsSync(path.join(dist, 'index.html'))) { console.log('no page: python3 tools/testlink/build.py --toy w96'); process.exit(1); }
fs.mkdirSync(out, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => {
  const f = path.join(dist, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html'));
  if (!f.startsWith(dist) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': TYPES[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
let bad = 0;
const who = argv.includes('--who') ? argv[argv.indexOf('--who') + 1] : 'knows';
await Promise.all([['upright', 390, 844], ['sideways', 844, 390]].filter(([n]) => !(argv.includes('--upright') || argv.includes('--sideways')) || argv.includes(`--${n}`)).map(async ([name, width, height]) => {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: argv.includes('--two') ? 2 : 1, isMobile: true, hasTouch: true }), page = await ctx.newPage(), errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  const S = () => page.evaluate(() => {
    const e = window.__toy?.engine?.(), c = e?.pieces?.find((q) => q.kind === 'coat'), z = e?.pieces?.find((q) => q.kind === 'heat'); if (!c) return null;
    const p = e.player, L = c.laid;
    return { t: e.gameTime, x: p.x, y: p.y, g: p.grounded, c: p.climbing, vx: p.vx, vy: p.vy, hp: p.hp, on: c.run.on, paw: c.run.paw, look: c.looks, holds: c.holds, sad: c.run.hunters.findIndex((h) => h.sad > 0.4), points: c.run.hunters.findIndex((h) => h.sad > 2.2), glad: Math.max(...c.run.hunters.map((h) => h.glad)), heat: z.heat, sits: z.sits, easy: e.pieceHost.easy, log: c.log.map((q) => q.what), floors: window.__floors ??= e.platforms.filter((q) => q.art !== 'kit' && q.width > 400 && q.height > 40).map((q) => ({ x0: q.x, x1: q.x + q.width, y: q.y })).sort((a, b) => a.x0 - b.x0),
      shelves: window.__shelves ??= e.platforms.filter((q) => q.art !== 'kit' && q.width > 400 && q.height <= 40).map((q) => ({ x0: q.x, x1: q.x + q.width, y: q.y })), exit: e.currentStage.shrine?.x ?? L.paw.x + 320, puddles: L.puddles, hunters: L.hunters.map((h, i) => ({ ...h, x: c.run.hunters[i].x, phase: c.run.hunters[i].phase, at: c.run.hunters[i].t, given: c.run.hunters[i].given })) };
  });
  const cdp = await ctx.newCDPSession(page), tx = width * 0.4, ty = height * 0.8;
  let on = 0, n = 0;
  const touch = (type, x = tx, y = ty) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] });
  const lift = async () => { if (on) await touch('touchEnd'); on = 0; };
  const slide = async (d) => { if (on === d) return; await lift(); if (!d) return; await page.waitForTimeout(30); await touch('touchStart'); on = d; for (const k of [14, 34, 58, 72]) await touch('touchMove', tx + d * k); };
  const rise = async () => { if (on === 5) return; await lift(); await page.waitForTimeout(24); await touch('touchStart'); on = 5; for (const k of [10, 24, 40, 58, 76, 90]) { await touch('touchMove', tx, ty - k); await page.waitForTimeout(14); } };
  const flick = async (d) => { await lift(); await page.waitForTimeout(24); await touch('touchStart'); on = 9; for (const k of [1, 2, 3, 4, 5]) await touch('touchMove', tx + d * k * 11, ty - k * 17); await page.waitForTimeout(60); await lift(); };
  const shot = async (what) => { await page.screenshot({ path: path.join(out, `${name}-${String(++n).padStart(2, '0')}-${what}.png`) }); };
  const got = new Set(), once = async (what) => { if (!got.has(what)) { got.add(what); await shot(what); } };
  const until = async (fn, s, what) => { let q; for (const end = Date.now() + s * 1000; Date.now() < end; await page.waitForTimeout(15)) { q = await S(); if (q && fn(q)) return q; } throw new Error(`${what}: x ${Math.round(q?.x)}`); };
  try {
    await page.goto(`http://127.0.0.1:${srv.address().port}/`);
    let q = await until((s) => s.g && s.t > 0.4, 60, 'it never starts');
    if (argv.includes('easy')) { await page.locator('.ft-chip').tap(); await page.getByRole('button', { name: 'Normal' }).tap(); q = await until((s) => s.easy && s.g && s.t > 0.4 && s.t < 9, 20, 'it is not Easy'); }
    const from = argv.includes('--from') ? argv[argv.indexOf('--from') + 1] : '';
    if (from) { await page.locator('.ft-chip').tap(); await page.getByRole('button', { name: new RegExp(`^${from}\\. `) }).tap(); await page.waitForTimeout(400); await page.evaluate(() => { window.__floors = window.__shelves = undefined; }); q = await until((s) => s.g && s.t > 0.4 && s.t < 9, 20, 'that place never starts'); }
    let r = 17; const hand = coatHand(who, () => { r = (r * 1664525 + 1013904223) >>> 0; return r / 4294967296; }), t0 = q.t; let hp = q.hp, lost = 0, falls = 0, up2 = 0;
    await shot('start');
    for (const end = Date.now() + 420000; ; await page.waitForTimeout(12)) {
      q = await S();
      if (q.x > q.exit - 45) break;
      if (Date.now() > end) throw new Error(`420 s and still at ${Math.round(q.x)}, ${Math.round(q.y)}`);
      if (q.hp < hp) lost += hp - q.hp; hp = q.hp;
      const m = hand({ ...q, still: Math.abs(q.vx) < 60 }), k = q.hunters.findIndex((h) => Math.abs(h.x - q.x) < 260 && Math.abs(h.y - q.y) < 260 && !['ash', 'sinks'].includes(h.phase));
      if (q.on && q.g) await once('coat');
      for (const h of q.hunters) if (['brings', 'comes'].includes(h.phase)) await once(h.phase);
      if (k >= 0) await once(`${k}-${q.hunters[k].phase}`);
      if (q.hunters.some((h) => h.phase === 'lifts' && h.at > 0.5)) await once('lifted'); if (q.hunters.some((h) => h.phase === 'begs' && h.at > 1)) await once('begged'); if (q.hunters.filter((h) => h.pile && h.phase === 'sleeps' && h.at > 0.5 && Math.abs(h.x - q.x) < 160).length === 2) await once('piled'); if (q.holds && q.hunters.some((h) => h.tail && Math.abs(h.tail.x - q.x) < 130)) await once('holds-up');
      if (q.holds) await once('holds'); if (q.sad >= 0) await once('sad'); if (q.points >= 0) await once(`points-${q.points}`); if (q.glad > 0.3) await once('smiles'); if (q.glad > 2) await once('smiles-at-him');
      if (q.look) await once(`looks-${q.look}`);
      if (q.paw > 0) await once('paw'); if (q.paw > 0.85) await once('plop'); if (q.paw > 1.9) await once('cloud');
      if (m.climb) { up2 = 0; await rise(); await once('climbs'); continue; }
      if (m.hop && q.g) { await flick(m.d); up2 = m.once ? 0 : q.t + 0.24; continue; }
      if (up2 && q.t > up2 && !q.g) { up2 = 0; await flick(m.d); await slide(m.d); continue; }
      if (q.g) up2 = up2 && q.t < up2 ? up2 : 0;
      if (!up2 || q.g) await slide(m.d);
    }
    await lift(); await shot('door');
    console.log(`${name}, ${q.easy ? 'Easy' : 'Normal'}, "${who}": to the door in ${(q.t - t0).toFixed(0)} s; hearts lost ${lost}, coats ${q.log.filter((w) => w === 'mud').length}, taken ${q.log.filter((w) => w === 'takes').length}`);
  } catch (e) { bad++; console.log(`FAIL ${name}: ${e.message}`); await shot('fail'); }
  if (errs.length) { bad++; console.log(`${name}: page errors: ${errs.slice(0, 3).join(' | ')}`); }
  await ctx.close();
}));
await browser.close(); srv.close();
console.log(bad ? 'FAIL' : 'GOOD.');
process.exit(bad ? 1 : 0);
