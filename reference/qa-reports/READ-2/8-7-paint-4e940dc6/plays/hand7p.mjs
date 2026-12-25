// READ-2: a hand on a built page whose clock runs only while a command runs. node hand.mjs <dist> <out> <port> [u|s]; then: curl --data '<cmds>' 127.0.0.1:<port>
// w500 wait; r500/l500 lean that long; j/jr400/jl400 flick up (leaning) held; k/kr400/kl400 the same with a second flick in the air; d400 drag down; t195,300 tap; b195,700,200 press there (while leaning: B); hr/hl hold a lean on; h0 let go; f flick with the other thumb; s still
import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path'; import { createRequire } from 'node:module';
const { chromium } = createRequire('/tmp/claude-0/s/006933365555/scratchpad/wt76/package.json')('playwright');
const [dist, out, port, shape = 'u'] = process.argv.slice(2), [W, H] = shape === 's' ? [844, 390] : [390, 844]; fs.mkdirSync(out, { recursive: true });
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const files = http.createServer((q, r) => { const f = path.join(dist, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); if (!fs.existsSync(f)) { r.statusCode = 404; r.end(); return; } r.setHeader('content-type', TYPE[path.extname(f)] ?? 'application/octet-stream'); fs.createReadStream(f).pipe(r); });
await new Promise((ok) => files.listen(0, '127.0.0.1', ok));
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] }), ctx = await browser.newContext({ viewport: { width: W, height: H }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }), page = await ctx.newPage(), errors = [];
page.on('pageerror', (e) => errors.push(e.message.slice(0, 200))); const T0 = Date.UTC(2026, 0, 1, 12), sleep = (ms) => new Promise((ok) => setTimeout(ok, ms)), STEP = 17;
await page.clock.install({ time: T0 }); await page.clock.pauseAt(T0 + 1000); await page.goto(`http://127.0.0.1:${files.address().port}/index.html`);
for (let i = 0; i < 400; i++) { await page.clock.runFor(34); await sleep(30); if (await page.evaluate(() => (window.__toy?.engine?.()?.gameTime ?? 0) > 0.05)) break; }
let played = 0, shot = 0, trail = []; const cdp = await ctx.newCDPSession(page), pts = new Map();
const see = () => page.evaluate(() => { const e = window.__toy?.engine?.(), p = e?.player, w = e?.pieces?.find?.((q) => q.kind === 'sleepwalk')?.run; return p ? { x: Math.round(p.x), y: Math.round(p.y), hp: p.hp, t: +(e.gameTime ?? 0).toFixed(2), h: w?.hangs?.gap ?? null, b: w?.walkers?.map((q) => [Math.round(q.x), Math.round(q.y), q.how]) } : {}; });
const all = () => [...pts].map(([id, [x, y]]) => ({ id, x, y }));
const run = async (ms) => { for (let t = 0; t < ms; t += STEP) { await page.clock.runFor(STEP); played += STEP; if (Math.floor(played / 250) !== Math.floor((played - STEP) / 250)) { const s = await see(), n = `f${(played / 1000).toFixed(2).padStart(6, '0')}.jpg`; trail.push([n, s]); await page.screenshot({ type: 'jpeg', quality: 72, path: path.join(out, n) }); } } };
const down = async (id, x, y) => { pts.set(id, [x, y]); await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: all() }); }, move = async (id, dx, dy, n = 3) => { for (let i = 0; i < n; i++) { const p = pts.get(id); pts.set(id, [p[0] + dx / n, p[1] + dy / n]); await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: all() }); await run(STEP); } }, up = async (id) => { const p = pts.get(id); if (!p) return; pts.delete(id); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [{ id, x: p[0], y: p[1] }] }); };
const L = [W * 0.25, H * 0.75], R = [W * 0.75, H * 0.75]; let lean = 0;
const go = async (d) => { if (d === lean) return; if (lean) await up(1); lean = d; if (d) { await down(1, ...L); await move(1, 44 * d, 0, 2); } };
async function act(c) {
  const m = c.match(/^([a-zA-Z])([rl0]?)([\d.,]*)$/); if (!m) return `? ${c}`; const [, k, s, v] = m, d = s === 'r' ? 1 : s === 'l' ? -1 : 0, ms = +(v || 300);
  if (k === 'w') await run(ms); else if (k === 'r' || k === 'l') { await go(k === 'r' ? 1 : -1); await run(+(v || 300)); await go(0); await run(STEP); }
  else if (k === 'h') await go(d); else if (k === 's') return '';
  else if (k === 'd') { await down(1, ...L); await move(1, 0, 60); await run(ms); await up(1); }
  else if (k === 't') { const [x, y] = v.split(',').map(Number); await down(5, x, y); await run(68); await up(5); await run(STEP * 2); }
  else if (k === 'b') { const [x, y, z = 200] = v.split(',').map(Number); await down(6, x, y); await run(z); await up(6); await run(STEP); }
  else if (k === 'f') { await down(2, ...R); await move(2, 0, -64); await run(ms); await up(2); }
  else if (k === 'j' || k === 'k') { const was = lean; if (d) await go(d); await down(2, ...R); await move(2, 0, -64); if (k === 'k') { await run(200); await up(2); await run(STEP); await down(2, ...R); await move(2, 0, -64); } await run(ms); await up(2); if (d && !was) { await go(0); } }
  return '';
}
http.createServer((q, r) => { let b = ''; q.on('data', (c) => { b += c; }); q.on('end', async () => { try { let msg = ''; trail = []; if (b.trim()) await run(300); for (const c of b.trim().split(/\s+/).filter(Boolean)) msg += await act(c); const s = await see(); await page.screenshot({ type: 'jpeg', quality: 88, path: path.join(out, `now${String(++shot).padStart(3, '0')}.jpg`) }); fs.appendFileSync(path.join(out, 'moves.txt'), `${(played / 1000).toFixed(1)} ${b.trim()} -> ${JSON.stringify(s)}\n`); r.end(JSON.stringify({ shot, played: +(played / 1000).toFixed(2), ...s, msg, errors, frames: trail.map((q2) => q2[0]) }) + '\n'); } catch (e) { r.end(`ERR ${e.message}\n`); } }); }).listen(+port, '127.0.0.1', () => console.log('ready'));
