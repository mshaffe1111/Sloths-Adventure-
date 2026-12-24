/**
 * ANY TOY PAGE PLAYED BY HAND, one move at a time (W8-PITCH-1): real finger events, two thumbs, the page's clock held between moves, so whoever
 * plays can look at the picture before the next one. It knows nothing of any level. Build the toy first (build.py --toy <name>), then
 *   node tools/testlink/handplay.mjs <the page's folder, or http://...> <out dir> [--wide] [--port 7801]        and leave it running;
 *   curl -s --data-binary 'down a .5 .72; move a 40 0 34; wait 600; up a; shot landed' http://127.0.0.1:7801
 * Moves, parted by ; or a new line (times in ms of game time; a finger is a or b):
 *   down a X Y      a finger comes down (0..1 of the screen)       move a DX DY MS   it slides that far (px)
 *   up a            it lifts                                       tap a X Y [MS]    down, held MS (80), up
 *   wait MS         the clock runs                                 until MS JS       ... till JS is true (e, the engine; p, him), MS at most
 *   shot NAME       a picture                                      film N MS         N pictures, MS apart, on one sheet's worth of files
 *   click WORDS     a button of the page, by its words or label    read JS           print it (e, p)
 *   live | hold      from here on the page runs by itself in real time (moves too), or its clock is held again; the answer says how many frames a second it drew
 * The answer: the game time played, where he is, and every heart, life, or page error since the last one. `quit` ends it.
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const argv = process.argv.slice(2), has = (k) => argv.includes(`--${k}`), arg = (k, d) => (has(k) ? argv[argv.indexOf(`--${k}`) + 1] : d);
const [from, out] = argv, port = Number(arg('port', 7801)), [W, H] = has('wide') ? [844, 390] : [390, 844], STEP = 17;
if (!from || !out || out.startsWith('--')) { console.error('node tools/testlink/handplay.mjs <page folder or url> <out dir> [--wide] [--port n]'); process.exit(2); }
const web = /^https?:/.test(from), dist = web ? '' : path.resolve(from);
if (!web && !fs.existsSync(path.join(dist, 'index.html'))) { console.error(`no page at ${dist}`); process.exit(2); }
fs.mkdirSync(out, { recursive: true });
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.json': 'application/json' };
const files = http.createServer((q, r) => {
  const f = path.join(dist, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
  if (!f.startsWith(dist + path.sep) || !fs.existsSync(f)) { r.statusCode = 404; r.end(); return; }
  r.setHeader('content-type', TYPE[path.extname(f)] ?? 'application/octet-stream'); fs.createReadStream(f).pipe(r);
});
await new Promise((ok) => files.listen(0, '127.0.0.1', ok));
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
const ctx = await browser.newContext({ viewport: { width: W, height: H }, isMobile: true, hasTouch: true }), page = await ctx.newPage(), cdp = await ctx.newCDPSession(page);
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms)), T0 = Date.UTC(2026, 0, 1, 12);
let news = [], played = 0, shots = 0, was = null;
page.on('pageerror', (e) => news.push(`PAGE ERROR ${e.message}`));
await page.clock.install({ time: T0 }); await page.clock.pauseAt(T0 + 1000);
await page.goto(web ? from : `http://127.0.0.1:${files.address().port}/index.html`);
const settle = async () => {
  for (let i = 0; i < 400 && !(await page.evaluate(() => !!window.__toy?.engine?.()?.player)); i++) { await page.clock.runFor(100); await sleep(50); }
  for (let i = 0; i < 25; i++) { await page.clock.runFor(STEP * 2); await sleep(20); }
  if (!(await page.evaluate(() => !!window.__toy?.engine?.()?.player))) throw new Error('the page never showed a game (window.__toy.engine().player)');
};
const see = () => page.evaluate(() => { const e = window.__toy.engine(), p = e.player; return { x: Math.round(p.x), y: Math.round(p.y), vx: Math.round(p.vx), vy: Math.round(p.vy), ground: !!p.grounded, hp: p.hp, lives: e.lives, over: !!document.querySelector('.ft-again') }; });
const js = (code) => page.evaluate((c) => { const e = window.__toy.engine(); return new Function('e', 'p', `return (${c})`)(e, e.player); }, code);
const look = async () => {
  const s = await see();
  if (was && (s.hp < was.hp || s.lives < was.lives)) news.push(`HURT at ${(played / 1000).toFixed(1)} s near ${was.x},${was.y}: hearts ${was.hp} to ${s.hp}, lives ${was.lives} to ${s.lives}`);
  if (was && s.over && !was.over) news.push(`THE END at ${(played / 1000).toFixed(1)} s`);
  was = s; return s;
};
let live = false, liveAt = 0;
const clock = () => page.evaluate(() => Date.now());
const run = async (ms, till) => {
  if (live) { const end = Date.now() + ms; do { await sleep(Math.max(0, Math.min(STEP, end - Date.now()))); if (till && await js(till)) { await look(); return true; } } while (Date.now() < end); await look(); return !till; }
 for (let t = 0; t < ms; t += STEP) { const d = Math.min(STEP, ms - t); await page.clock.runFor(d); played += d; await look(); if (till && await js(till)) return true; } return !till; };

const fingers = new Map(), id = { a: 1, b: 2 };
const send = (type) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: [...fingers].map(([k, f]) => ({ x: f.x, y: f.y, id: id[k] })) });
const finger = (k) => { if (!(k in id)) throw new Error(`a finger is a or b, not '${k}'`); return k; };
const num = (v, d) => { const n = v === undefined ? d : Number(v); if (!Number.isFinite(n)) throw new Error(`not a number: '${v}'`); return n; };
const DO = {
  async down([k, x, y]) { if (fingers.has(finger(k))) throw new Error(`${k} is down already`); fingers.set(k, { x: num(x) * W, y: num(y) * H }); await send('touchStart'); await run(STEP); },
  async move([k, dx, dy, ms]) { const f = fingers.get(finger(k)); if (!f) throw new Error(`${k} is not down`); const n = Math.max(1, Math.round(num(ms, 34) / STEP)); for (let i = 0; i < n; i++) { f.x += num(dx) / n; f.y += num(dy) / n; await send('touchMove'); await run(STEP); } },
  // (a touchEnd that names the lifted finger ends that one alone, at once; a touchMove without it, or a touchEnd naming the one that stays, ends it an event late or ends the wrong one: tried, 12-24)
  async up([k]) { const f = fingers.get(finger(k)); if (!f) throw new Error(`${k} is not down`); fingers.delete(k); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: fingers.size ? [{ x: f.x, y: f.y, id: id[k] }] : [] }); await run(STEP); },
  async tap([k, x, y, ms]) { await DO.down([k, x, y]); await run(num(ms, 80)); await DO.up([k]); },
  async live() { if (live) return; await page.evaluate(() => { window.__drew = 0; const f = () => { window.__drew++; window.__hf = requestAnimationFrame(f); }; f(); }); liveAt = await clock(); await page.clock.resume(); live = true; },
  async hold() { if (!live) return; await page.clock.pauseAt((await clock()) + 50); live = false; const ms = (await clock()) - liveAt; played += ms; news.push(`live for ${(ms / 1000).toFixed(1)} s at ${((await page.evaluate(() => { cancelAnimationFrame(window.__hf); return window.__drew; })) * 1000 / ms).toFixed(0)} frames a second`); },
  async wait([ms]) { await run(num(ms)); },
  async until([ms, ...code]) { if (!(await run(num(ms), code.join(' ')))) news.push(`never in ${ms} ms: ${code.join(' ')}`); },
  async shot([...name]) { const f = path.join(out, `${String(++shots).padStart(3, '0')}-${name.join('-').replace(/[^\w-]+/g, '-') || 'shot'}.png`); await page.screenshot({ path: f }); news.push(`picture ${f}`); },
  async film([n, ms]) { for (let i = 0; i < num(n); i++) { await DO.shot(['film', String(Math.round(played))]); await run(num(ms)); } },
  async click([...w]) { const ok = await page.evaluate((q) => { const b = [...document.querySelectorAll('button')].find((z) => z.textContent.trim() === q || z.getAttribute('aria-label') === q); b?.click(); return !!b; }, w.join(' ')); if (!ok) throw new Error(`no button '${w.join(' ')}'`); await run(120); await settle(); was = null; },
  async read([...code]) { news.push(`${code.join(' ')} = ${JSON.stringify(await js(code.join(' ')))}`); },
};
await settle(); await look();

let busy = Promise.resolve();
const hand = http.createServer((q, r) => {
  let text = ''; q.on('data', (d) => { text += d; });
  q.on('end', () => { busy = busy.then(async () => {
    let quit = false;
    try { for (const line of text.split(/[;\n]/).map((s) => s.trim()).filter(Boolean)) { const [verb, ...rest] = line.split(/\s+/); if (verb === 'quit') { quit = true; break; } if (!Object.hasOwn(DO, verb)) throw new Error(`no move '${verb}'`); await DO[verb](rest); } }
    catch (e) { news.push(`STOPPED: ${e.message}`); }
    const s = await look().catch(() => null);
    r.end(`${(played / 1000).toFixed(2)} s  ${JSON.stringify(s)}  fingers: ${[...fingers.keys()].join('') || 'none'}\n${news.map((n) => `  ${n}\n`).join('')}`); news = [];
    if (quit) { await browser.close(); files.close(); hand.close(); process.exit(0); }
  }); });
});
hand.listen(port, '127.0.0.1', () => console.log(`ready: ${W}x${H}, http://127.0.0.1:${port}`));
