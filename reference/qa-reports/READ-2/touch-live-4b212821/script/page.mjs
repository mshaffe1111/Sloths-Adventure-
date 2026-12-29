// page.mjs <port> <u|s> <level> <vite port> : one level of the game on its dev page, real touches, a clock that runs only during a command, seeded chance.
import http from 'node:http'; import { createRequire } from 'node:module';
const { chromium } = createRequire(process.env.PW)('playwright');
const [port, shape, level, vp] = process.argv.slice(2), [W, H] = shape === 's' ? [844, 390] : [390, 844], STEP = 17, sleep = (ms) => new Promise((o) => setTimeout(o, ms));
const b = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] }), ctx = await b.newContext({ viewport: { width: W, height: H }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 }), page = await ctx.newPage(), errs = [];
page.on('pageerror', (e) => errs.push(e.message.slice(0, 160)));
await page.addInitScript(() => { let s = 1; window.__seed = (n) => { s = n >>> 0; }; Math.random = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const L = localStorage; if (L.getItem('sloth_howto_seen')) return; L.setItem('sloth_howto_seen', '1'); L.setItem('sloth_coach_done', '1'); L.setItem('sloth_difficulty', 'normal'); L.setItem('sloth_lessons', JSON.stringify(['foe','nostomp','eagle','tough','gap','climb','climbdown','swing','rope','bounce','crumble','moving','water','fruit','heart','cage','idol','power','checkpoint','shrine'])); for (let w = 1; w <= 8; w++) { L.setItem(`sloth_story_w${w}`, '1'); L.setItem(`sloth_mid_w${w}`, '1'); for (let m = 1; m <= 10; m++) L.setItem(`sloth_lvl_${w}-${m}`, JSON.stringify({ completed: true, stars: 2, highScore: 3000, bestTime: 140 })); } });
const T0 = Date.UTC(2026, 0, 1, 12); await page.clock.install({ time: T0 }); await page.clock.pauseAt(T0 + 1000);
await page.goto(`http://127.0.0.1:${vp}/?lessons=off`, { timeout: 100000 });
for (let i = 0; i < 400; i++) { await page.clock.runFor(34); await sleep(40); if (await page.evaluate(() => typeof window.__play === 'function').catch(() => false)) break; }
await page.evaluate((id) => { window.__play(id); }, level);
const E = `(typeof window.__engine === 'function' ? window.__engine() : window.__engine)`;
for (let i = 0; i < 400; i++) { await page.clock.runFor(34); await sleep(30); if (await page.evaluate(`!!${E}?.player && (${E}.gameTime ?? 0) > 0.4`).catch(() => false)) break; }
const cdp = await ctx.newCDPSession(page), pts = new Map(), all = () => [...pts].map(([id, [x, y]]) => ({ id, x, y }));
const run = async (ms) => { for (let t = 0; t < ms; t += STEP) await page.clock.runFor(STEP); };
const st = () => page.evaluate(`(() => { const e = ${E}, p = e.player, i = e.input.state; return { x: p.x, y: p.y, vy: p.vy, g: !!p.grounded, d: !!p.ducking, c: !!p.climbing, s: !!p.isVineSwinging, h: !!p.hanging, w: !!p.swim, div: !!p.diving, pu: !!p.punching, ki: !!p.kicking, mega: p.punching && p.punchType === 'mega', f: p.facing, dn: !!i.down, up: !!i.up, hp: p.hp }; })()`);
const down = async (id, x, y) => { pts.set(id, [x, y]); await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: all() }); }, move = async (id, x, y) => { if (!pts.has(id)) return; pts.set(id, [x, y]); await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: all() }); }, up = async (id) => { const p = pts.get(id); if (!p) return; pts.delete(id); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [{ id, x: p[0], y: p[1] }] }); };
async function one(q) {
  if (q.phase) return void await page.clock.runFor(q.phase); if (q.w) return run(q.w); if (q.js) return page.evaluate(`(() => { const e = ${E}, p = e.player; ${q.js} })()`); if (q.seed) return page.evaluate((n) => window.__seed(n), q.seed);
  if (q.shot) return void await page.screenshot({ type: 'jpeg', quality: 76, path: q.shot }); if (q.st) return st();
  // a stroke: {ev: [[ms, 'down'|'move'|'up', finger, dx, dy]], after}. Finger 1 lands on the left half, 2 on the right. Answers with every 17 ms what he does
  if (q.ev) { const at = (id) => [W * (id === 1 ? 0.25 : 0.75), H * 0.68], out = []; let n = 0; const tot = Math.max(q.ev.length ? q.ev[q.ev.length - 1][0] : 0, q.least ?? 0) + (q.after ?? 500);
    for (let t = 0; t < tot; t += STEP) { while (n < q.ev.length && q.ev[n][0] <= t) { const [, what, id, dx = 0, dy = 0] = q.ev[n++], [x, y] = at(id); if (what === 'down') await down(id, x + dx, y + dy); else if (what === 'move') await move(id, x + dx, y + dy); else await up(id); } await run(STEP); out.push({ ms: t + STEP, ...(await st()) }); } for (const id of [...pts.keys()]) await up(id); await run(50); return out; }
}
http.createServer((q, r) => { let s = ''; q.on('data', (c) => { s += c; }); q.on('end', async () => { try { const res = []; for (const c of JSON.parse(s)) res.push((await one(c)) ?? null); r.end(JSON.stringify({ res, errs })); } catch (e) { for (const id of [...pts.keys()]) await up(id).catch(() => {}); r.end(JSON.stringify({ error: String(e).slice(0, 400), errs })); } }); }).listen(+port, '127.0.0.1', async () => console.log('ready', level, JSON.stringify(await st())));
