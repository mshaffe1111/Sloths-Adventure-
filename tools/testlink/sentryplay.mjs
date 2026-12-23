/**
 * THE SENTRIES' PAGE, PLAYED ON THE BUILT PAGE by real touch events in real time (ENG-W7SENTRY), both ways up:
 *   node tools/testlink/sentryplay.mjs <out dir> [--picks Normal,Easy] [--only upright]
 * He walks to a sleeper and taps, picks the present up, wakes the three with no dust, walks to the sill with them behind him, hops the gap, looks back, and goes out. Exit 1 if
 * the present, the three or the goodbye is missing, or he does not get out.
 */
import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const here = path.dirname(fileURLToPath(import.meta.url)), dist = path.join(here, 'dist-toy-sentry'), out = process.argv[2], arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
fs.mkdirSync(out, { recursive: true });
// (the toy build empties the pictures a toy does not keep: his must be in it, or he is a shadow and an arm)
if (fs.readdirSync(path.join(dist, 'assets')).filter((f) => /^sentry-anim-.*webp$/.test(f) && fs.statSync(path.join(dist, 'assets', f)).size > 50000).length !== 2) { console.log('the sentry\'s two sheets are not in the page'); process.exit(1); }
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.webm': 'audio/webm' };
const srv = http.createServer((q, r) => { const f = path.join(dist, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); if (!f.startsWith(dist) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] }), only = arg('only', ''); let bad = 0;
for (const [name, width, height] of [['upright', 390, 844], ['sideways', 844, 390]].filter((q) => !only || q[0] === only)) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }), page = await ctx.newPage(); page.on('pageerror', (e) => { bad++; console.log('page error', e.message.slice(0, 200)); });
  await page.goto(`http://127.0.0.1:${srv.address().port}/`); await page.waitForFunction(() => window.__toy?.engine?.()?.player?.grounded, null, { timeout: 60000 });
  // (a touch end names the finger that is lifted)
  const cdp = await ctx.newCDPSession(page), pts = new Map(), one = (id) => [{ id, x: pts.get(id)[0], y: pts.get(id)[1] }], all = () => [...pts.keys()].flatMap(one);
  const down = async (id, x, y) => { pts.set(id, [x, y]); await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: all() }); }, move = async (id, x, y) => { pts.set(id, [x, y]); await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: all() }); }, up = async (id) => { if (!pts.has(id)) return; const t = one(id); pts.delete(id); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: t }); };
  const L = [width * 0.25, height * 0.78], R = [width * 0.78, height * 0.72], wait = (ms) => page.waitForTimeout(ms), shot = (n) => page.screenshot({ path: path.join(out, `${n}-${name}.jpg`), type: 'jpeg', quality: 86 });
  const S = () => page.evaluate(() => { const e = window.__toy.engine(), k = e.pieces.find((q) => q.kind === 'sentry'), p = e.player; return { x: p.x, vx: p.vx, f: p.facing, ground: p.grounded, over: e.isGameOver, men: k.men.men.map((m) => ({ x: m.x, phase: m.phase, dust: m.dust, comes: !!m.row.comes, gift: m.gift && !m.gift.got ? m.gift.x : null })), log: k.log.map((q) => q.what) }; });
  let way = 0; const lean = async (d) => { if (d === way) return; if (!d) await up(1); else { if (!pts.has(1)) await down(1, ...L); await move(1, L[0] + 24 * d, L[1]); await move(1, L[0] + 52 * d, L[1]); } way = d; };
  const goTo = async (x, ms = 12000) => { const t = Date.now(); let q; while (Date.now() - t < ms) { q = await S(); if (q.over || Math.abs(x - q.x) < 14) break; await lean(Math.sign(x - q.x)); await wait(8); } await lean(0); await wait(200); return S(); };
  const tap = async () => { await down(2, ...R); await wait(50); await up(2); await wait(120); }, hop = async () => { await down(2, ...R); for (const k of [30, 70, 110]) await move(2, R[0], R[1] - k); await wait(420); await up(2); };
  for (const pick of arg('picks', 'Normal').split(',')) {
    await page.tap('.ft-chip'); await wait(150); await page.locator('.ft-pick').getByText(pick, { exact: true }).tap(); await wait(600); if (pick === arg('picks', 'Normal').split(',')[0]) await shot('page-start');
    const breath = pick === 'Easy' ? 2500 : 2000; let q = await S();
    q = await goTo(q.men[0].x - 42); await tap(); await wait(breath + 1700); q = await S(); await shot(`${pick}-present`); if (q.men[0].gift) q = await goTo(q.men[0].gift);
    for (const i of q.men.map((m, k) => [m, k]).filter(([m]) => m.comes).map(([, k]) => k)) { q = await goTo(q.men[i].x - 42); await tap(); await wait(breath + 700); await shot(`${pick}-moss-${i}`); await wait(900); }
    q = await goTo(2250); await wait(4500); await shot(`${pick}-sill`); await lean(1); for (let n = 0; n < 200; n++) { q = await S(); if (q.x > 2268) break; await wait(8); } await hop(); for (let n = 0; n < 200; n++) { q = await S(); if (q.ground && q.x > 2440) break; await wait(8); } await lean(0); await wait(3000);
    await lean(-1); await wait(60); await lean(0); await wait(breath + 700); await shot(`${pick}-goodbye`); await wait(1500); await lean(1); for (let n = 0; n < 1200; n++) { q = await S(); if (q.over) break; await wait(8); } await lean(0); await wait(1200); await shot(`${pick}-end`);
    const kept = await page.evaluate(() => JSON.parse(localStorage.getItem('sentry-toy-plays') ?? '[]').at(-1)), n = (w) => q.log.filter((z) => z === w).length, good = q.over && n('got') === 1 && n('opens') === 3 && n('thanked') === 3 && n('goodbye') === 1 && !!kept; if (!good) bad++;
    console.log(`${name} ${pick}: ${good ? 'all of it' : 'NOT ALL OF IT ' + JSON.stringify(q)}; written down: ${kept?.lines?.join(' | ')}`); await wait(300);
  }
  await ctx.close();
}
await browser.close(); srv.close(); process.exit(bad ? 1 : 0);
