/**
 * "WHOEVER WAKES COMES ALONG", PLAYED ON THE BUILT PAGE by real touch events in real time (ENG-W7SENTRY), both ways up:
 *   node tools/testlink/alongplay.mjs <out dir> [--picks Normal,Easy] [--only upright] [--how stops|hops|runs]
 * He wakes the first, takes the dusty one's present, wakes the third, hops the tiles, stops on the firm steps of the last row till both are over (`hops`: he never stops; `runs`: nor hops), and waits at the door.
 * Exit 1 if the door does not open, a friend is missing at the goodbye, or the page does not say how long it took.
 */
import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const here = path.dirname(fileURLToPath(import.meta.url)), dist = path.join(here, 'dist-toy-along'), out = process.argv[2], arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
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
  const S = () => page.evaluate(() => { const e = window.__toy.engine(), k = e.pieces.find((q) => q.kind === 'sentry'), p = e.player, h = k.hall; return { x: p.x, y: p.y, vx: p.vx, ground: p.grounded, door: h.row.door, open: h.open, through: h.through, count: h.count, tiles: h.tiles.map((c) => [c.x0, c.x1, c.gone]), men: k.men.men.map((m) => ({ x: m.x, phase: m.phase, dust: m.dust, comes: !!m.row.comes, stands: m.stands, gift: m.gift && !m.gift.got ? m.gift.x : null })), log: k.log.map((q) => q.what) }; });
  let way = 0; const lean = async (d) => { if (d === way) return; if (!d) await up(1); else { if (!pts.has(1)) await down(1, ...L); await move(1, L[0] + 24 * d, L[1]); await move(1, L[0] + 52 * d, L[1]); } way = d; };
  const how = arg('how', 'stops'), tap = async () => { await down(2, ...R); await wait(50); await up(2); await wait(120); }, flick = async () => { await down(2, ...R); for (const k of [30, 70, 110]) await move(2, R[0], R[1] - k); };
  const goTo = async (x, hops = true, ms = 30000) => { const t = Date.now(); let q, up2 = 0; while (Date.now() - t < ms) { q = await S(); if (q.through || Math.abs(x - q.x) < 14) break; const d = Math.sign(x - q.x); await lean(d); if (up2 && Date.now() > up2) { await up(2); up2 = 0; } const lip = q.ground && !up2 && ((hops && q.tiles.some(([a, b]) => { const n = d > 0 ? a - q.x : q.x - b; return n < 34 && n > -4; })) || q.y > 820); if (lip) { await flick(); up2 = Date.now() + 380; } await wait(8); } await up(2); await lean(0); await wait(200); return S(); };
  for (const pick of arg('picks', 'Normal').split(',')) {
    await page.tap('.ft-chip'); await wait(150); await page.locator('.ft-pick').getByText(pick, { exact: true }).tap(); await wait(600); if (pick === arg('picks', 'Normal').split(',')[0]) await shot('page-start');
    const until = async (f, ms) => { const t = Date.now(); let q; while (Date.now() - t < ms) { q = await S(); if (f(q)) break; await wait(16); } return q; }, hops = how !== 'runs'; let q = await S(), n = 0;
    const [one, dusty, two] = [0, 1, 2]; await goTo(q.men[one].x - 40); await tap(); await until((z) => z.men[one].phase === 'moss', 5000); await wait(500); await shot(`${pick}-1-moss`); await until((z) => z.men[one].phase === 'awake', 3000);
    await goTo(q.men[dusty].x - 40); await tap(); q = await until((z) => z.men[dusty].gift, 5000); await wait(500); await shot(`${pick}-2-present`); if (q.men[dusty].gift) await goTo(q.men[dusty].gift);
    await goTo(q.men[two].x - 40, hops); await tap(); await until((z) => z.men[two].phase === 'awake', 7000); const door = q.door - 30; let sunk = 0, going = true;
    const eye = (async () => { for (let k = 0; going && k < 200; k++) { await wait(90); const z = await S(); if (!sunk && z.men.some((m) => m.phase === 'sinks')) { sunk = 1; await wait(350); await shot(`${pick}-3-sand`); await wait(1700); await shot(`${pick}-3-out-of-it`); } } })();
    if (how === 'stops') for (const [k, c] of q.tiles.slice(3).entries()) { await goTo(c[1] + 90); await until((z) => z.men.filter((m) => m.comes).some((m) => m.x > c[1] + 14), 4000); if (k === 0) await shot(`${pick}-3-one-at-a-time`); await until((z) => z.men.filter((m) => m.comes).every((m) => m.x > c[1] + 14), 5000); }
    const paid = (async () => { await until((z) => z.log.includes('petal') || z.log.includes('sneezes'), 40000); await wait(330); await shot(`${pick}-4-petal-or-sneeze`); })();
    await goTo(door, hops); await paid;
    for (n = 0; n < 5; n++) { q = await until((z) => z.open, 7000); if (q.open) break; await shot(`${pick}-4-one-eye`); const last = q.men.filter((m) => m.comes && !m.stands).sort((a, b) => a.x - b.x)[0]; if (last) { await goTo(last.x + 60); await goTo(door); } }
    going = false; await eye; await shot(`${pick}-5-both`); await lean(1); q = await until((z) => z.through, 5000); await wait(2500); await shot(`${pick}-6-goodbye`); await lean(0); await wait(2500); await shot(`${pick}-7-end`); q = await S();
    const kept = await page.evaluate(() => JSON.parse(localStorage.getItem('along-toy-plays') ?? '[]').at(-1)), good = q.open && q.through && q.count === 2 && q.log.includes('goodbye') && !!kept && (await page.locator('.ft-end').count()) === 1; if (!good) bad++;
    console.log(`${name} ${pick}: ${good ? 'all of it' : 'NOT ALL OF IT ' + JSON.stringify(q)}; written down: ${kept?.lines?.join(' | ')}`); await wait(300);
  }
  await ctx.close();
}
await browser.close(); srv.close(); process.exit(bad ? 1 : 0);
