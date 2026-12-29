/**
 * THE SLEEPWALKERS' TOY PLAYED BY REAL TOUCHES (8-7 in gray; ENG-W6HERD), upright and sideways: python3 tools/testlink/build.py --toy w87 && npx tsx tools/testlink/sleepplay.mjs <out dir> [--way bridge] [--hand 0.3] [--easy] [--upright | --sideways] [--shots]
 * --query paint: (with app=) the builder's switch, the toy in its own paint; "paint&way=level" for another part of it.
 * --with <file.js>: that script is put into the page after the way is chosen (other paint over the same play); --sharp 2: pictures at a phone's sharpness.
 * --paint: the painted page (build.py --toy w87p).
 * app=<port>: in the game itself on a dev server there (npx vite --port <port>), with no page built.
 * --id 8-7: (with app=) the level itself in its place, not the toy; --card: and on to the card at its end, with its stars.
 * The hand is sleephand.ts's; what it sees of them is `--hand` s old, and its thumb goes once it has made up its mind, a little later still.
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { hand as newHand } from './sleephand.ts';
const { chromium } = createRequire(import.meta.url)('playwright');
const here = path.dirname(fileURLToPath(import.meta.url)), argv = process.argv.slice(2), dist = path.join(here, `dist-toy-${process.argv.includes('--paint') ? 'w87p' : 'w87'}`), out = argv[0], opt = (k, d) => (argv.includes(`--${k}`) ? argv[argv.indexOf(`--${k}`) + 1] : d), way = opt('way', 'tree'), late = +opt('hand', 0.3), shots = argv.includes('--shots'), app = argv.find((a) => a.startsWith('app='))?.slice(4);
fs.mkdirSync(out, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const f = path.join(dist, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); if (!f.startsWith(dist) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
await Promise.all([['upright', 390, 844], ['sideways', 844, 390]].filter(([n]) => !(argv.includes('--upright') || argv.includes('--sideways')) || argv.includes(`--${n}`)).map(async ([name, width, height]) => {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: +opt('sharp', 1), isMobile: true, hasTouch: true }), page = await ctx.newPage(); page.on('pageerror', (e) => console.log(name, 'PAGE ERROR', e.message));
  if (app) { await ctx.route(/script\.google\.com/, (q) => q.abort()); await page.addInitScript((easy) => { localStorage.setItem('sloth_difficulty', easy ? 'easy' : 'normal'); }, argv.includes('--easy')); await page.goto(`http://127.0.0.1:${app}/?lessons=off&layout=0${argv.includes('--query') ? `&${opt('query')}` : ''}`, { timeout: 90000 }); await page.waitForFunction(() => typeof window.__play === 'function', null, { timeout: 90000 }); await page.waitForTimeout(800); await page.evaluate(() => { window.__toy = { engine: () => (typeof window.__engine === 'function' ? window.__engine() : window.__engine ?? null) }; }); await page.evaluate((id) => window.__play(id, 1), opt('id', '8-70')); }
  else await page.goto(`http://127.0.0.1:${srv.address().port}/`); await page.waitForFunction(() => window.__toy?.engine()?.player && window.__toy.engine().pieces?.some((q) => q.kind === 'sleepwalk') && window.__toy.engine().gameTime > 0.2, null, { timeout: 60000 });
  if (!app && argv.includes('--easy')) { await page.tap('.ft-chip'); await page.waitForTimeout(150); await page.getByText('Normal', { exact: true }).tap(); await page.waitForTimeout(400); }
  if (way && !app) { await page.tap('.ft-chip'); await page.waitForTimeout(150); await page.getByText({ ground: 'The ground', meet: 'The meeting', bridge: 'The bridge alone', five: 'The tree with five', six: 'The tree with six', tree: 'The tree', level: argv.includes('--paint') ? 'The whole level' : 'Both together', door: 'The slow one' }[way] ?? way, { exact: true }).tap(); await page.waitForTimeout(500); }
  if (argv.includes('--with')) await page.addScriptTag({ path: opt('with') }); // (a script put into the page: other paint over the same play, for a still)
  const S = () => page.evaluate(() => { const e = window.__toy.engine(), p = e.player, s = e.pieces.find((q) => q.kind === 'sleepwalk'), r = s.run; return { t: r.t, x: p.x, y: p.y, vx: p.vx, g: p.grounded, hangs: r.hangs?.gap ?? null, walkers: r.walkers.map((w) => ({ ...w })), crossed: [...r.crossed], row: r.row, easy: r.easy, noses: r.noses, done: r.done }; });
  const cdp = await ctx.newCDPSession(page), tx = width * 0.4, ty = height * 0.82; let on = 0;
  const touch = (type, x = tx, y = ty) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] });
  const lift = async () => { if (on) await touch('touchEnd'); on = 0; };
  const run = async (d) => { if (on === d) return; await lift(); await page.waitForTimeout(30); await touch('touchStart'); for (const k of [14, 34, 58, 72]) await touch('touchMove', tx + d * k); on = d; };
  const flick = async (d) => { await lift(); await page.waitForTimeout(30); await touch('touchStart'); for (const k of [1, 2, 3, 4, 5]) await touch('touchMove', tx + d * k * 13, ty - k * 15); on = d || 9; };
  const pull = async () => { if (on === 7) return; await lift(); await page.waitForTimeout(30); await touch('touchStart'); for (const k of [14, 34, 58, 72]) await touch('touchMove', tx, ty + k); on = 7; };
  const trail = [], began = Date.now(), hand = newHand(4, argv.includes('--never') ? false : argv.includes('--never-up') ? 'ground' : true, argv.includes('--five')), seen = []; let shot = 0, longest = 0, last = 0, act = { do: 'stand' }, next = act, due = 0, hung = false;
  for (const end = Date.now() + 200000; Date.now() < end; await page.waitForTimeout(16)) {
    const s = await S(), now = Date.now(); seen.push([now, s]); if (s.done) break;
    if (now > (trail.at(-1)?.[0] ?? 0) + 3000) trail.push([now, `${((now - began) / 1000).toFixed(0)} s: him ${Math.round(s.x)},${Math.round(s.y)}${s.g ? '' : ' air'}${s.hangs === null ? '' : ` hangs ${s.hangs}`}, thumb ${JSON.stringify(act)} | ${s.walkers.map((w) => `${w.how}${Math.round(w.x)}`).join(' ')}`]);
    if (s.hangs !== null && !hung && act.do === 'run') { await lift(); act = next = { do: 'stand' }; } hung = s.hangs !== null;
    // (what he acts on is what stood there `late` s ago; where he himself is he feels at once)
    const old = seen.findLast(([t]) => t <= now - late * 1000)?.[1] ?? seen[0][1], w = hand({ ...s, walkers: old.walkers });
    // (the same move to a place that shifts a little is no new thought: else one who paces keeps him thinking for ever)
    if (w.do === next.do && w.dir === next.dir) Object.assign(next, w); else if (w.do !== 'keep') { next = w; due = now + late * (0.35 + Math.random() * 0.5) * 1000; }
    if (now >= due && next !== act) {
      longest = Math.max(longest, s.t - last); last = s.t; act = next;
      if (act.do === 'run') await run(act.dir); else if (act.do === 'flick') { await flick(act.dir); await page.waitForTimeout(110); await lift(); act = next = { do: 'stand' }; } else if (act.do === 'twice') { await flick(0); await page.waitForTimeout(230); await flick(0); await page.waitForTimeout(250); act = next = { do: 'stand' }; await lift(); } else if (act.do === 'slide') await pull(); else if (act.do === 'down') { await pull(); await page.waitForTimeout(120); await lift(); act = next = { do: 'stand' }; } else await lift();
    }
    if (act.do === 'run' && act.stop !== undefined && (act.stop - s.x) * act.dir < 25) { await lift(); act = next = { do: 'stand' }; }
    if (shots && s.t > shot * +opt('every', 1.25)) { await page.screenshot({ path: path.join(out, `${name}-${String(shot).padStart(3, '0')}.png`) }); shot++; }
  }
  await lift(); const s = await S(); await page.waitForTimeout(1300); await page.screenshot({ path: path.join(out, `${name}-end.png`) });
  console.log(name, "petals", await page.evaluate(() => { const q = window.__toy.engine().collectibles.filter((c) => c.type === "flower"); return `${q.filter((c) => c.collected).length} of ${q.length}, left: ${q.filter((c) => !c.collected).map((c) => Math.round(c.x) + "," + Math.round(c.y) + (c.hidden ? " never came" : "")).join(" | ")}`; })); const whole = (await page.evaluate(() => window.__toy.engine().gameTime)) - 1.3, log = await page.evaluate(() => window.__toy.engine().pieces.find((q) => q.kind === 'sleepwalk').run.log);
  if (argv.includes('--card')) { await page.waitForTimeout(14000); await page.screenshot({ path: path.join(out, `${name}-card.png`) }); console.log(`  ${name}: ${await page.evaluate(() => JSON.stringify({ star: window.__toy.engine().pieces.map((q) => q.star), over: window.__toy.engine().isGameOver, saved: localStorage.getItem('sloth_lvl_8-7') }))}`); }
  console.log(`${name}, hand ${late} s${argv.includes('--easy') ? ', Easy' : ''}: ${s.done ? 'HOME' : 'NOT DONE'} at ${s.t.toFixed(1)} s, the whole round ${whole.toFixed(0)} s, ${log.filter((e) => e.what === 'falls').length} fell, ${log.filter((e) => e.what === 'takes').length} bridges, longest without a move ${longest.toFixed(1)} s`);
  if (!s.done || whole > opt('long', 130)) console.log('   the trail:\n    ', trail.map((q) => q[1]).join('\n     '));
  console.log('  ', log.filter((e) => !['on', 'off'].includes(e.what)).map((e) => `${e.t.toFixed(1)} ${e.what}${e.who ?? ''}${e.n !== undefined ? `/${e.n}` : ''}`).join(', '));
}));
await browser.close(); srv.close();
