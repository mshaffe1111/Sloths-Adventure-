/**
 * 6-8 (DIRECT-68) PLAYED from the foot to the look back on the real page, a recorded run's own thumbs (src/__d68/play.ts), with stills on the way:
 *   node tools/engine/d68play.mjs <out dir> <upright|sideways|both> <play.json: rec, hold, shots [[name, frame]]> [port]
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const { chromium } = createRequire(import.meta.url)('playwright');
const [outDir, shapes = 'both', scenesFile, portArg, which] = process.argv.slice(2);
const port = Number(portArg || 5621), easy = which === 'easy', TOY = '6-8', play = JSON.parse(fs.readFileSync(scenesFile, 'utf8'));
// (FROM=1: only the ending, from the last branch)
if (process.env.FROM) { const f = play.n0 - 20; play.rec = play.rec.slice(f); play.shots = play.shots.map(([n, a]) => [n, a - f]).filter(([, a]) => a > 0); play.from = true; }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(outDir, { recursive: true });
const vite = spawn('npx', ['vite', '--port', String(port), '--host', '127.0.0.1', '--strictPort'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
let vout = '';
vite.stdout.on('data', (d) => (vout += d)); vite.stderr.on('data', (d) => (vout += d));
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(250);
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
const errors = [];
let shots = 0;
async function shoot(shape) {
  const ctx = await browser.newContext({ viewport: shape === 'upright' ? { width: 390, height: 844 } : { width: 844, height: 390 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  if (easy) await ctx.addInitScript(() => { try { localStorage.setItem('sloth_difficulty', 'easy'); } catch { /* */ } });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 300)));
  const T0 = Date.UTC(2026, 11, 23, 18);
  await page.clock.install({ time: T0 }); await page.clock.pauseAt(T0 + 1000);
  await page.goto(`http://127.0.0.1:${port}/?layout=1&lessons=off`, { timeout: 120000 });
  for (let t = Date.now(); Date.now() - t < 120000; ) { await page.clock.runFor(200); if (await page.evaluate(() => typeof window.__play === 'function')) break; await sleep(300); }
  for (let i = 0; i < 6; i++) { await page.clock.runFor(500); await sleep(100); }
  const step = async (ms) => { for (let t = 0; t < ms; t += 100) { await page.clock.runFor(Math.min(100, ms - t)); await sleep(4); } };
  await page.evaluate((id) => window.__play(id), TOY);
  for (let i = 0; i < 10; i++) { await page.clock.runFor(250); await sleep(60); }
  await step(1500);
  // the recorded thumbs, one engine step a frame through the real touch layer; off the recorded place by over 12 px he is put back on it, and it is counted
  await page.evaluate(({ rec, hold, from }) => {
    const e = window.__engine(), p = e.player, first = rec[0]; if (from) { const t = e.pieces.find((k) => k.kind === 'tide').tides[0]; t.y = t.water.y = 4890 - 3560; t.best = 4890 - 4000; e.checkpoint = { x: 1900, y: 4890 - 3720 }; } Object.assign(p, { x: first[1], y: first[2], vx: 0, vy: 0, grounded: true }); e.vineClock = first[6]; e.lives = 9;
    const last = { dir: 0, climb: 0, jump: false }, out = window.__d68 = { i: 1, snaps: [], hearts: [], end: rec.length };
    // (the page's own loop only draws while the recording steps the engine)
    const stepIt = e.update.bind(e), draw = e.render.bind(e); e.update = () => {}; window.__draws = (on) => { let n = 0; e.render = on ? draw : () => { if (++n % 2) draw(); }; }; window.__draws(false);
    window.__frames = (n) => { for (let k = 0; k < n && out.i < rec.length; k++, out.i++) {
      const [b, x, y, vx, vy, st, vc] = rec[out.i], inp = e.input, dir = b & 1 && !(b & 2) ? -1 : b & 2 && !(b & 1) ? 1 : 0, climb = b & 8 ? 1 : b & 4 && !(b & 48) ? -1 : 0, held = !!(b & 48);
      if (dir !== last.dir) inp.triggerTouchMove(dir > 0 ? 'right' : dir < 0 ? 'left' : 'none');
      if (climb !== last.climb) inp.triggerTouchClimb(climb);
      if (b & 32) inp.triggerTouchUp(0, hold); else if (last.jump && !held) inp.releaseTouchUp();
      Object.assign(last, { dir, climb, jump: held });
      const hp = p.hp; stepIt(1 / 30); if (p.hp < hp) out.hearts.push([out.i, Math.round(p.x), 4890 - Math.round(p.y)]);
      if (Math.abs(e.vineClock - vc) > 0.02) e.vineClock = vc;
      if (Math.hypot(p.x - x, p.y - y) > 12) { out.snaps.push([out.i, Math.round(p.x - x), Math.round(p.y - y), st]); Object.assign(p, { x, y, vx, vy }); if (st === 1) p.grounded = true; }
    } if (out.i >= rec.length) delete e.update; return out.i; };
  }, play);
  // every line on the screen: when it came and when it went
  const LINES = ['of your foot', 'just flew off', "Dot's spot", "That's the sun", 'keep watch', "She's waiting"], up = {}, said = [];
  const seen = async (i) => { const now = await page.evaluate((all) => all.filter((q) => document.body.innerText.includes(q)), LINES); for (const q of LINES) if (now.includes(q) !== !!up[q]) { if (up[q]) said.push(`${q}: ${(up[q] / 30).toFixed(1)} to ${(i / 30).toFixed(1)} s`); up[q] = now.includes(q) ? i || 1 : 0; } };
  let after = play.rec.length;
  for (const [name, at] of play.shots) {
    for (let i = 0; i < at; ) { i = await page.evaluate((to) => { const o = window.__d68; return window.__frames(Math.min(10, to - o.i)); }, at); await page.clock.runFor(330); await seen(i); if (i >= play.rec.length) break; }
    await page.evaluate(() => window.__draws(true));
    if (at > play.rec.length) { await step((at - after) * 1000 / 30); after = at; }
    await page.clock.runFor(34); await sleep(40);
    await page.screenshot({ path: path.join(outDir, `${name}-${shape}.jpg`), type: 'jpeg', quality: 88 }); shots++;
    if (at < play.rec.length) await page.evaluate(() => window.__draws(false));
  }
  console.log(shape, 'lines:', said.join(' | '), '| still up:', Object.keys(up).filter((q) => up[q]).join(', '));
  console.log(shape, JSON.stringify(await page.evaluate(() => { const o = window.__d68; return { frames: o.i, putBackOnTheRecording: o.snaps.length, first: o.snaps.slice(0, 12), hearts: o.hearts }; })));
  await ctx.close();
}
try { await Promise.all((shapes === 'both' ? ['upright', 'sideways'] : [shapes]).map(shoot)); } finally { await browser.close(); try { process.kill(-vite.pid); } catch { /* */ } }
console.log(`shots ${shots}`, errors.length ? `page errors: ${errors.join(' | ')}` : 'no page errors');
process.exit(errors.length ? 1 : 0);
