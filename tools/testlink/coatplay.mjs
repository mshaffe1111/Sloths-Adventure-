/**
 * 9-6 IN GRAY PLAYED ON THE BUILT PAGE WITH ONE FINGER (ENG-W9HEAT; direct/coatHarness.ts), upright and sideways side by side, to the door: real touches (slides and flicks), real time, by one of four
 * thumbs (coathand.mjs: knows, child, late, never). It reads the stage, so it proves a thumb can do it, not that a child will.
 *   python3 tools/testlink/build.py --toy w96 && node tools/testlink/coatplay.mjs [out dir for pictures] [easy] [--who child] [--upright | --sideways] [--two] [--from 7: the places from the 7th on] [--lag 0.1: a finger felt that much later, s] [--sloppy: it lands and slips up to 40 px any way, and flicks in 0.2 to 0.35 s] [--seed 2] (pictures at 2 px a point)
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { coatHand } from './coathand.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const here = path.dirname(fileURLToPath(import.meta.url)), argv = process.argv.slice(2), dist = path.join(here, `dist-toy-${argv.includes('--page') ? argv[argv.indexOf('--page') + 1] : 'w96'}`), out = argv.find((a, i) => !a.startsWith('--') && a !== 'easy' && !['--who', '--from', '--lag', '--seed', '--page'].includes(argv[i - 1])) ?? path.join(here, 'coatplay-out');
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
const arg = (k, d) => (argv.includes(k) ? argv[argv.indexOf(k) + 1] : d), who = arg('--who', 'knows'), lag = Number(arg('--lag', 0)), sloppy = argv.includes('--sloppy');
await Promise.all([['upright', 390, 844], ['sideways', 844, 390]].filter(([n]) => !(argv.includes('--upright') || argv.includes('--sideways')) || argv.includes(`--${n}`)).map(async ([name, width, height]) => {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: argv.includes('--two') ? 2 : 1, isMobile: true, hasTouch: true }), page = await ctx.newPage(), errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  const S = () => page.evaluate(() => {
    const e = window.__toy?.engine?.(), c = e?.pieces?.find((q) => q.kind === 'coat'), z = e?.pieces?.find((q) => q.kind === 'heat'); if (!c) return null;
    const p = e.player, L = c.laid;
    return { t: e.gameTime, x: p.x, y: p.y, g: p.grounded, c: p.climbing, vx: p.vx, vy: p.vy, hp: p.hp, on: c.run.on, paw: c.run.paw, look: c.looks, holds: c.holds, sad: c.run.hunters.findIndex((h) => h.sad > 0.4), points: c.run.hunters.findIndex((h) => h.sad > 2.2), glad: Math.max(...c.run.hunters.map((h) => h.glad)), heat: z.heat, sits: z.sits, easy: e.pieceHost.easy, log: c.log.map((q) => q.what), when: c.log.map((q) => q.t), floors: window.__floors ??= e.platforms.filter((q) => q.art !== 'kit' && (q.width > 400 && q.height > 40 || (q.width > 200 && q.height <= 40 && e.platforms.some((w) => w.height > 40 && Math.abs(w.x - q.x - q.width) < 2)))).map((q) => ({ x0: q.x, x1: q.x + q.width, y: q.y })).sort((a, b) => b.y - a.y),
      shelves: window.__shelves ??= e.platforms.filter((q) => q.art !== 'kit' && q.width > 400 && q.height <= 40 && !e.platforms.some((w) => w.height > 40 && Math.abs(w.x - q.x - q.width) < 2)).map((q) => ({ x0: q.x, x1: q.x + q.width, y: q.y })), exit: e.currentStage.shrine?.x ?? L.paw.x + 320, puddles: L.puddles, hunters: L.hunters.map((h, i) => ({ ...h, x: c.run.hunters[i].x, phase: c.run.hunters[i].phase, at: c.run.hunters[i].t, given: c.run.hunters[i].given })) };
  });
  const cdp = await ctx.newCDPSession(page), tx = width * 0.4, ty = height * 0.8;
  let on = 0, n = 0, dice = Number(arg('--seed', 17)); const rnd = () => { dice = (dice * 1664525 + 1013904223) >>> 0; return dice / 4294967296; };
  // (a sloppy thumb: down somewhere near, a slip any way, and from there on)
  const slip = async () => { const a = 6.283 * rnd(), l = 40 * rnd(), x = tx + 30 * (rnd() - 0.5), y = ty + 30 * (rnd() - 0.5); await touch('touchStart', x, y); for (const k of [0.4, 1]) { await page.waitForTimeout(24); await touch('touchMove', x + Math.cos(a) * l * k, y + Math.sin(a) * l * k); } return [x + Math.cos(a) * l, y + Math.sin(a) * l]; };
  const touch = (type, x = tx, y = ty) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] });
  const lift = async () => { if (on) await touch('touchEnd'); on = 0; };
  const slide = async (d) => { if (on === d) return; await lift(); if (!d) return; await page.waitForTimeout(30); if (sloppy) { const [x, y] = await slip(); on = d; for (const k of [24, 50, 72]) await touch('touchMove', x + d * k, y); return; } await touch('touchStart'); on = d; for (const k of [14, 34, 58, 72]) await touch('touchMove', tx + d * k); };
  const rise = async () => { if (on === 5) return; await lift(); await page.waitForTimeout(24); if (sloppy) { const [x, y] = await slip(); on = 5; for (const k of [24, 50, 76, 96]) { await touch('touchMove', x, y - k); await page.waitForTimeout(20); } return; } await touch('touchStart'); on = 5; for (const k of [10, 24, 40, 58, 76, 90]) { await touch('touchMove', tx, ty - k); await page.waitForTimeout(14); } };
  const flick = async (d) => { await lift(); await page.waitForTimeout(24); if (sloppy) { const [x, y] = await slip(), step = 30 + 26 * rnd(); on = 9; for (const k of [1, 2, 3, 4, 5]) { await touch('touchMove', x + d * k * 11, y - k * 17); await page.waitForTimeout(step); } await lift(); return; } await touch('touchStart'); on = 9; for (const k of [1, 2, 3, 4, 5]) await touch('touchMove', tx + d * k * 11, ty - k * 17); await page.waitForTimeout(60); await lift(); };
  const shot = async (what) => { await page.screenshot({ path: path.join(out, `${name}-${String(++n).padStart(2, '0')}-${what}.png`) }); };
  const got = new Set(), once = async (what) => { if (!got.has(what)) { got.add(what); await shot(what); } };
  const until = async (fn, s, what) => { let q; for (const end = Date.now() + s * 1000; Date.now() < end; await page.waitForTimeout(15)) { q = await S(); if (q && fn(q)) return q; } throw new Error(`${what}: x ${Math.round(q?.x)}`); };
  try {
    await page.goto(`http://127.0.0.1:${srv.address().port}/`);
    let q = await until((s) => s.g && s.t > 0.4, 60, 'it never starts');
    if (argv.includes('easy')) { await page.locator('.ft-chip').tap(); await page.getByRole('button', { name: 'Normal' }).tap(); q = await until((s) => s.easy && s.g && s.t > 0.4 && s.t < 9, 20, 'it is not Easy'); }
    const from = argv.includes('--from') ? argv[argv.indexOf('--from') + 1] : '';
    if (from) { await page.locator('.ft-chip').tap(); await page.getByRole('button', { name: new RegExp(`^${from}\\. `) }).tap(); await page.waitForTimeout(400); await page.evaluate(() => { window.__floors = window.__shelves = undefined; }); q = await until((s) => s.g && s.t > 0.4 && s.t < 9, 20, 'that place never starts'); }
    let r = Number(arg('--seed', 17)); const queue = [], ways = []; let held = { d: 0 }; const hand = coatHand(who, () => { r = (r * 1664525 + 1013904223) >>> 0; return r / 4294967296; }), t0 = q.t; let hp = q.hp, lost = 0, up2 = 0; const at = { x: 0, y: 0, n: 0, t: q.t };
    await shot('start');
    for (const end = Date.now() + 420000; ; await page.waitForTimeout(12)) {
      q = await S();
      if (q.x > q.exit - 45) break;
      { const w = q.t - (q.when.at(-1) ?? t0); if (w > 9) await once(`quiet-${q.when.length}-${Math.floor(w / 3) * 3}s-${on}`); }
      { const k = q.floors.findIndex((f) => Math.abs(f.y - q.y) < 4 && q.x >= f.x0 && q.x <= f.x1) + 1; if (q.g && k > (ways.at(-1)?.[1] ?? 0)) ways.push([q.t, k]); }
      if (Date.now() > end) throw new Error(`420 s and still at ${Math.round(q.x)}, ${Math.round(q.y)}`);
      if (q.hp < hp) lost += hp - q.hp; hp = q.hp;
      queue.push([q.t, hand({ ...q, still: Math.abs(q.vx) < 60 })]);
      // (a late finger does what it wanted then: the newest that is due, and no hop between two looks is lost)
      let m = held; for (; queue.length && queue[0][0] <= q.t - lag; queue.shift()) m = { ...queue[0][1], ...(m.hop && !queue[0][1].hop ? { hop: true, once: m.once } : {}) };
      held = { ...m }; delete held.hop;
      // (nothing moves for 20 s: he is stuck, whatever the clock says)
      if (Math.abs(q.x - at.x) > 30 || Math.abs(q.y - at.y) > 30 || q.log.length > at.n) Object.assign(at, { x: q.x, y: q.y, n: q.log.length, t: q.t }); if (q.t - at.t > 20 && who !== 'blind') throw new Error(`20 s and nothing moves: x ${Math.round(q.x)}, y ${Math.round(q.y)}`);
      if (who === 'blind' && q.t - t0 > 90) break;
      const k = q.hunters.findIndex((h) => Math.abs(h.x - q.x) < 260 && Math.abs(h.y - q.y) < 260 && !['ash', 'sinks'].includes(h.phase));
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
    await lift(); if (who === 'blind' && q.x < q.exit - 45) { await shot('blind'); console.log(`${name}, ${q.easy ? 'Easy' : 'Normal'}, "blind": 90 s, and he is at ${Math.round(q.x)} of ${Math.round(q.exit)}: right`); return; }
    if (who === 'blind') throw new Error('a blind thumb is at the door');
    await shot('door');
    // (the holes: so long nothing happened to anybody, and in which place; and each place that took long)
    { const w = [t0, ...q.when, q.t], where = (t) => ways.findLast(([a]) => a <= t)?.[1] ?? 0; const holes = w.slice(1).map((t, i) => [t - w[i], w[i]]).filter(([d]) => d > 12).map(([d, a]) => `${d.toFixed(0)} s in ${where(a)} from ${(a - t0).toFixed(0)}`), long = ways.map(([a, k], i) => [(ways[i + 1]?.[0] ?? q.t) - a, k]).filter(([d]) => d > 30).map(([d, k]) => `${k}: ${d.toFixed(0)} s`); fs.writeFileSync(path.join(out, `${name}-log.json`), JSON.stringify({ ways: ways.map(([a, k]) => [+(a - t0).toFixed(1), k]), log: q.log.map((x, i) => [+(q.when[i] - t0).toFixed(1), x]) })); console.log(`  holes over 12 s: ${holes.join(', ') || 'none'}; places over 30 s: ${long.join(', ') || 'none'}`); }
    console.log(`${name}, ${q.easy ? 'Easy' : 'Normal'}, "${who}"${lag ? `, ${lag} s late` : ''}${sloppy ? ', sloppy' : ''}: to the door in ${(q.t - t0).toFixed(0)} s; hearts lost ${lost}, coats ${q.log.filter((w) => w === 'mud').length}, taken ${q.log.filter((w) => w === 'takes').length}`);
  } catch (e) { bad++; console.log(`FAIL ${name}: ${e.message}`); await shot('fail'); }
  if (errs.length) { bad++; console.log(`${name}: page errors: ${errs.slice(0, 3).join(' | ')}`); }
  await ctx.close();
}));
await browser.close(); srv.close();
console.log(bad ? 'FAIL' : 'GOOD.');
process.exit(bad ? 1 : 0);
