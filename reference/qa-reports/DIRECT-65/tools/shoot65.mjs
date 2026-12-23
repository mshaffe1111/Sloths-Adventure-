/** stills of 6-5 on the real page: node shoot65.mjs <out> <port> <upright|sideways> [scene,scene]  (a dev server already on the port) */
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/Sloths-Adventure-/')('playwright');
const [out, port, orient, only] = process.argv.slice(2), SEA = 1600, B = 12770, E = B + 1540, z = E + 2100, sleep = (ms) => new Promise((r) => setTimeout(r, ms)); fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] }), errors = [];
const ctx = await browser.newContext({ viewport: orient === 'upright' ? { width: 390, height: 844 } : { width: 844, height: 390 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await ctx.route(/script\.google\.com/, (r) => r.abort());
const page = await ctx.newPage(); page.on('pageerror', (e) => errors.push(e.message.slice(0, 200)));
const T0 = Date.UTC(2026, 11, 21, 22); await page.clock.install({ time: T0 }); await page.clock.pauseAt(T0 + 1000);
await page.goto(`http://127.0.0.1:${port}/?layout=1&lessons=off`, { timeout: 120000 });
for (let i = 0; i < 100; i++) { await page.clock.runFor(200); if (await page.evaluate(() => typeof window.__play === 'function')) break; await sleep(500); }
for (let i = 0; i < 6; i++) { await page.clock.runFor(500); await sleep(150); }
for (let t = 0; t < 3; t++) { await page.evaluate(() => window.__play('6-5')); for (let i = 0; i < 12; i++) { await page.clock.runFor(250); await sleep(200); } if (await page.evaluate(() => window.__engine?.()?.currentStage?.config?.id === '6-5')) break; }
const step = async (ms) => { for (let t = 0; t < ms; t += 100) { await page.clock.runFor(Math.min(100, ms - t)); await sleep(8); } };
const st = () => page.evaluate(() => { const e = window.__engine(), p = e.player, w = e.pieces.find((q) => q.kind === 'basket'), r = w.rows.find((q) => !Number.isNaN(q.clock) && !q.done); return { x: Math.round(p.x), up: Math.round(1600 - p.y), g: p.grounded, vx: Math.round(p.vx), in: !!w.worn, ph: r ? r.phase : '', since: r ? r.since : -1, caught: !!w.caught }; });
const stand = async (x, up, settle = 500) => { await page.evaluate(([x, y]) => { const e = window.__engine(); const w = e.pieces.find((q) => q.kind === 'basket'); if (w) w.worn = null; Object.assign(e.player, { x, y, vx: 0, vy: 0, grounded: true, climbing: false, hanging: false, facing: 1, invincibleTimer: 0 }); e.lives = 9; }, [x, SEA - up]); await step(settle); };
const shot = async (n) => { await page.screenshot({ path: path.join(out, `${n}-${orient}.png`) }); console.log(orient, n, JSON.stringify(await st())); };
let held = false; const right = async (on) => { if (on !== held) { await page.keyboard[on ? 'down' : 'up']('ArrowRight'); held = on; } };
/** a careful thumb: on when free, still when not; till `until(state)` or `secs`; a shot at each new phase named in `take` */
const thumb = async (secs, until, take = {}) => { let was = ''; for (let t = 0; t < secs * 10; t++) { const s = await st(); if (until?.(s)) break; if (s.ph !== was && take[s.ph]) { await right(false); await step(take[s.ph][1]); await shot(take[s.ph][0]); delete take[s.ph]; } was = s.ph; await right(!s.in || s.ph === 'free' || s.ph === ''); await step(100); } await right(false); };
await step(4500);
const flick = async () => { await page.keyboard.down('ArrowUp'); await step(300); await page.keyboard.up('ArrowUp'); };
const run = async (n, x, up, secs, until, take, each) => { await stand(x, up, 300); if (n) await shot(n); await thumb(secs, until, take); if (each) await shot(each); };
const scenes = {
  async fix() { await stand(5180, 80, 900); await shot('Fa-4b'); await stand(8080, 100, 300); await thumb(4, (s) => s.in, {}); await step(900); await shot('Fb-glow'); await thumb(3, (s) => s.ph === 'ears', {}); await step(300); await shot('Fc-glow-stop'); await stand(9680, 180, 700); await shot('Fd-6b'); await stand(12275, 48, 1500); await shot('Fe-breath'); await stand(E + 1490, 176, 500); await shot('Ff-roots'); await stand(z + 190, 210, 1500); await shot('Fg-nine'); },
  async view() { for (const [i, [x, u]] of [[570, 60], [2150, 110], [5180, 80], [6500, 50], [9000, 262], [12000, 90], [12870, 90], [z + 190, 210]].entries()) { await stand(x, u, 900); await shot(`V${i + 1}`); } },
  async one() { await stand(200, 60, 1500); await shot('1a-start'); for (const [i, [x, u]] of [[560, 60], [741, 20], [1194, 26], [1667, 30]].entries()) { await stand(x, u, 1400); await shot(`1${'bcde'[i]}`); } },
  async dock() { await run('3a-dock', 2110, 110, 6, (s) => s.in, {}, '3b-in'); await thumb(9, (s) => s.x > 2700, { ears: ['3c-ears', 600], look: ['3d-look', 400] }); await shot('3e-on'); await stand(3010, 50, 1400); await shot('3f-spear'); await stand(3380, 218, 300); await shot('3g-high'); },
  async turns() { await run('4a-turns', 3820, 120, 5, (s) => s.in, {}, null); await thumb(14, (s) => s.x > 4500, { ears: ['4b-ears', 600], look: ['4c-look', 400] }); await shot('4d-down'); await stand(5180, 80, 900); await shot('4e-up'); await stand(5250, 226, 300); await shot('4f-high'); },
  async over() { await run('5a-first', 5700, 110, 9, (s) => s.x > 6140, { ears: ['5b-ears', 500] }, '5c-lip'); await stand(6345, 50, 300); await thumb(5, (s) => s.x > 6620, {}); await shot('5d-isle'); await stand(7310, 70, 200); await thumb(9, (s) => s.x > 7500, {}); await step(700); await shot('5e-glow'); await step(900); await shot('5f-glow2'); },
  async back() { await run('6a-in', 7980, 100, 4, (s) => s.in, {}, null); await thumb(14, (s) => s.x > 8660, {}); await shot('6b-wall'); await stand(8790, 262, 400); await shot('6c-top'); await stand(9660, 180, 900); await shot('6d-down'); },
  async taste() { await run('7a-board', 10040, 60, 4, (s) => s.in, {}, null); await thumb(12, (s) => s.x > 10560, { look: ['7b-look', 400] }); for (let i = 0; i < 60; i++) { const s = await st(); if (s.since > 1.0 && s.since < 1.5) break; await step(100); } await shot('7c-eaten'); await stand(11330, 28, 900); await shot('7d-hop'); },
  async breath() { await run('7e-breath', 11860, 90, 4, (s) => s.in, {}, null); await thumb(9, (s) => s.x > 12080, { ears: ['7f-ears', 500], look: ['7g-look', 400] }); await shot('7h-lip'); await stand(12275, 60, 400); await shot('7i-isle'); },
  async flag() { await stand(B + 100, 90, 200); await step(900); await shot('8a-flag-look'); await step(2600); await shot('8b-flag'); },
  async line() { await stand(B + 290, 60, 300); await thumb(6, (s) => s.in); await shot('8c-in'); await thumb(14, (s) => s.x > B + 860, { ears: ['8d-ears', 600], look: ['8e-look', 500] }); await shot('8f-line'); for (let i = 0; i < 60; i++) { const s = await st(); if (s.since > 0.9 && s.since < 1.4) break; await right(false); await step(100); } await shot('8g-spear'); },
  async gap() { await stand(E + 400, 28, 100); await thumb(3, (s) => s.in); await step(200); await shot('8h-second'); await thumb(12, (s) => !s.in && s.x > E + 600); await shot('8i-lid'); await step(400); await shot('8j-lid2'); },
  async roots() { await stand(E + 790, 28, 1300); await shot('8k-spear'); await stand(E + 1010, 40, 1200); await shot('8l-root'); await stand(E + 1290, 100, 500); await shot('8m-up'); await stand(E + 1530, 176, 500); await shot('8n-up2'); },
  async nine() { await stand(z - 200, 240, 1500); await shot('9a-flag'); for (const [i, [x, u]] of [[z - 40, 240], [z + 190, 210], [z + 405, 230], [z + 605, 200], [z + 790, 214]].entries()) { await stand(x, u, 1600); await shot(`9${'bcdef'[i]}`); } await right(true); await step(500); await right(false); await step(2500); await shot('9g-past'); },
};
for (const [n, f] of Object.entries(scenes)) if (!only || only.split(',').includes(n)) await f();
console.log(errors.length ? 'page errors ' + errors.join(' | ') : 'no page errors'); await browser.close();
