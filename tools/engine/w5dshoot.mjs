/**
 * Stills of THE FEAST (ENG-W5D) on the real page at phone size, upright 390x844 and sideways 844x390, 2x, from its toys:
 *   node tools/engine/w5dshoot.mjs <out dir> <toy: jelly|hill|cookies|sniff|feast> [port] [easy]
 * (w5bshoot.mjs's harness.) Each shot's line: his place and the piece's state.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..', '..');
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const [outDir, toyName = 'jelly', portArg, which] = process.argv.slice(2);
const port = Number(portArg || 5483);
const setting = which === 'easy' ? 'easy' : 'normal';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(outDir, { recursive: true });
const TOYS = { jelly: '5-65', hill: '5-66', cookies: '5-67', sniff: '5-68', feast: '5-69', cookierun: '5-96' };
const toyId = TOYS[toyName];

// (a server already up on the port is used and left running: several toys shoot from one at the same time)
const up = await fetch(`http://127.0.0.1:${port}/`).then((r) => r.ok, () => false);
const vite = up ? null : spawn('npx', ['vite', '--port', String(port), '--host', '127.0.0.1', '--strictPort'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
let vout = '';
vite?.stdout.on('data', (d) => (vout += d));
vite?.stderr.on('data', (d) => (vout += d));
for (let i = 0; !up && i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
const errors = [];
let shots = 0;

/** each toy's scenes: (h) => shots, h the page helpers */
const feast = (h) => h.read(() => { const f = window.__engine().w5.feast, s = f.st; return { due: s.jellies.map((b) => b.map((j) => +j.due.toFixed(2))), sniff: s.sniff.on && +s.sniff.on.t.toFixed(2), fling: !!s.fling, vy: Math.round(window.__engine().player.vy) }; });
/** press a key and step 33 ms at a time until `fn` is true in the page (or `n` steps) */
const until = async (h, keys, fn, arg, n = 120) => {
  for (const k of keys) await h.page.keyboard.down(k);
  let i = 0;
  for (; i < n && !(await h.read(fn, arg)); i++) { await h.page.clock.runFor(34); await sleep(8); }
  for (const k of keys) await h.page.keyboard.up(k);
  return i;
};
const SCENES = {
  async jelly(h) {
    const row = await h.read(() => window.__engine().currentStage.proto.w5.feast.bridges.map((b) => ({ x0: b.x0, y: b.y })));
    const x = (b, i) => row[b].x0 + i * 112 + 48;
    await h.stand(row[0].x0 - 190, 900, 1600); await h.shot('1-two-jellies-dot-line', () => feast(h));
    await h.stand(row[1].x0 - 150, 900, 1400); await h.shot('2-four-jellies', () => feast(h));
    // straight down onto the second of the four: it squashes; then its wobble reaches the next as a straight hop would
    await h.read((x) => { const p = window.__engine().player; Object.assign(p, { x, y: 860, vx: 0, vy: 200, grounded: false }); }, x(1, 1));
    await until(h, [], () => window.__engine().player.vy < -700);
    await h.page.clock.runFor(34); await h.shot('3-landed-it-squashes', () => feast(h));
    await until(h, [], () => window.__engine().w5.feast.st.jellies[1][2].due <= 0.1);
    await h.shot('4-the-next-swells', () => feast(h));
    // from it, steered onto the third as it swells: thrown higher
    await h.read((x) => { const p = window.__engine().player; Object.assign(p, { x, y: 860, vx: 137, vy: 200, grounded: false }); window.__engine().w5.feast.letGo(); }, x(1, 0));
    for (let i = 0; i < 60; i++) { await h.read(() => { const p = window.__engine().player; if (p.vy < 0 || p.vy > 0) p.vx = 137; }); await h.page.clock.runFor(34); await sleep(8); if (await h.read(() => window.__engine().player.vy < -900)) break; }
    await until(h, [], () => window.__engine().player.vy > -60);
    await h.shot('5-thrown-higher-by-the-swell', () => feast(h));
  },
  async hill(h) {
    const R = await h.read(() => { const f = window.__engine().currentStage.proto.w5.feast; return { cubes: f.cubes.map((c) => ({ x: c.x, y: c.y, n: c.n })), b: f.beetles[0], c: f.cream[0] }; });
    await h.stand(R.cubes[0].x - 170, R.cubes[0].y, 1400); await h.shot('1-sugar-stairs', () => feast(h));
    await h.stand(R.cubes[1].x, R.cubes[1].y - 112, 900); await h.shot('2-on-the-second-step', () => feast(h));
    await h.stand(R.b.x - 330, R.b.y, 1600); await h.shot('3-shell-and-cream', () => feast(h));
    await h.stand(R.b.x, R.b.y - 72, 1300); await h.shot('4-on-the-shell', () => feast(h));
    await h.stand(R.c.x0 + 90, R.c.y - 30, 200); await h.key('ArrowRight', 100);
    await until(h, [], () => window.__engine().w5.softNow.phase === 'held', undefined, 60); await h.step(300);
    await h.shot('5-sat-in-the-cream', () => feast(h));
  },
  async cookies(h) {
    const C = await h.read(() => window.__engine().currentStage.proto.w5.feast.cookies.map((c) => ({ x: c.x, y: c.y })));
    await h.stand(C[0].x - 210, C[0].y, 1500); await h.shot('1-one-cookie-dot-line', () => feast(h));
    await h.stand(C[0].x - 20, C[0].y - 4, 100); await h.step(350); await h.shot('2-it-cracks', () => feast(h));
    await h.step(500); await h.shot('3-cracked-through-crumbs', () => feast(h));
    await until(h, [], () => window.__engine().player.y > 880); await h.step(100); await h.shot('4-it-breaks', () => feast(h));
    await h.stand(C[1].x - 200, C[1].y, 1400); await h.shot('5-four-cookies', () => feast(h));
  },
  async cookierun(h) {
    const C = await h.read(() => window.__engine().currentStage.proto.w5.feast.cookies.map((c) => ({ x: c.x, y: c.y })));
    const near = await h.read((y) => window.__engine().platforms.find((q) => q.type === 'solid' && q.x === 0 && q.y < y).y, C[0].y), edge = C[0].x - 115;
    await h.stand(edge - 260, near, 1500); await h.shot('1-walking-up-to-the-edge', () => feast(h));
    await h.stand(edge - 14, near, 1500); await h.shot('2-at-the-edge', () => feast(h));
    await until(h, ['ArrowRight'], () => !window.__engine().player.grounded, undefined, 60); await h.step(200); await h.shot('3-dropping', () => feast(h));
    await until(h, [], () => window.__engine().player.grounded, undefined, 60); await h.step(300); await h.shot('4-landed-and-looking', () => feast(h));
    await until(h, [], (y) => window.__engine().player.y > y + 60, C[0].y); await h.shot('5-it-broke', () => feast(h));
    await h.stand(C[2].x, C[2].y, 200); await h.shot('6-the-last-one-and-home', () => feast(h));
  },
  async sniff(h) {
    const R = await h.read(() => { const f = window.__engine().currentStage.proto.w5.feast; return { s: f.sniffs.map((c) => ({ x: c.x, y: c.y })), r: f.ribbons[0] }; });
    await h.stand(R.s[0].x - 170, R.s[0].y, 1300); await h.shot('1-a-cake-ahead', () => feast(h));
    for (const [i, n] of [[0, ''], [1, '-second'], [2, '-third']]) {
      await h.stand(R.s[i].x - 110, R.s[i].y, 300);
      await h.read(() => { window.__engine().w5.feast.st.sniff.since = 99; });
      await until(h, ['ArrowRight'], () => !!window.__engine().w5.feast.sniffing, undefined, 60);
      await until(h, [], () => (window.__engine().w5.feast.sniffing?.t ?? 9) > 0.35, undefined, 20);
      if (!i) await h.shot('2-he-leans-in', () => feast(h));
      await until(h, [], () => (window.__engine().w5.feast.sniffing?.t ?? 9) > 0.62, undefined, 20);
      await h.shot(`3-dot-tugs-him-back${n}`, () => feast(h));
      await h.step(500); await h.shot(`3b-the-line${n}`, () => feast(h));
    }
    await h.stand(R.r.x - 90, R.r.top, 1300); await h.shot('4-the-ribbon-from-its-ledge', () => feast(h));
    await h.read((r) => { const e = window.__engine(), p = e.player; Object.assign(p, { x: r.x, y: r.top + 220, vx: 0, vy: 0, grounded: false, climbing: true, climbingVineId: r.vineId }); }, R.r);
    await h.step(900); await h.shot('5-down-the-ribbon', () => feast(h));
  },
  async feast(h) {
    const R = await h.read(() => { const f = window.__engine().currentStage.proto.w5.feast; return { d: f.drops[0], c: f.cookies[0], i: f.icing[0].pts }; });
    await h.stand(700, R.d.y, 1500); await h.shot('1-the-big-table', () => feast(h));
    await h.stand(R.d.x0 - 70, R.d.y, 1500); await h.shot('2-the-cookie-and-the-cliff', () => feast(h));
    await h.stand(R.c.x, R.c.y - 4, 700); await h.shot('3-he-stands-still-on-it', () => feast(h));
    await until(h, [], (y) => window.__engine().player.y > y + 40, R.c.y); await h.shot('4-it-breaks-under-him', () => feast(h));
    await until(h, [], () => window.__engine().player.vy < -900); await h.page.clock.runFor(68); await h.shot('5-the-jelly-throws-him', () => feast(h));
    await until(h, [], (y) => window.__engine().player.y < y - 20, R.d.cliff); await h.shot('6-over-the-cliff', () => feast(h));
    await until(h, [], () => window.__engine().player.grounded); await h.step(300); await h.shot('7-on-the-cliff', () => feast(h));
    await h.stand(R.i[0].x - 60, R.i[0].y, 700);
    await until(h, ['ArrowRight'], (x) => window.__engine().player.x > x, (R.i[0].x + R.i[1].x) / 2); await h.shot('8-the-icing-slope', () => feast(h));
    await until(h, [], (x) => window.__engine().player.x > x, R.i[1].x + 20); await h.shot('9-its-foot', () => feast(h));
  },
};

try {
  {
    const page = await browser.newPage();
    await page.goto(`http://127.0.0.1:${port}/?lessons=off`, { timeout: 180000 }).catch(() => {});
    for (let t0 = Date.now(); Date.now() - t0 < 300000; ) {
      if (await page.evaluate(() => typeof window.__play === 'function').catch(() => false)) break;
      await sleep(1000);
    }
    await sleep(4000);
    await page.close();
  }
  for (const orient of [{ id: 'upright', viewport: { width: 390, height: 844 } }, { id: 'sideways', viewport: { width: 844, height: 390 } }]) {
    // (ORIENT=upright or sideways: that one only, so the two can shoot at the same time from one server)
    if (process.env.ORIENT && process.env.ORIENT !== orient.id) continue;
    const ctx = await browser.newContext({ viewport: orient.viewport, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await ctx.route(/script\.google\.com/, (r) => r.abort());
    if (setting === 'easy') await ctx.addInitScript(() => { try { localStorage.setItem('sloth_difficulty', 'easy'); } catch { /* */ } });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => errors.push(`${orient.id}: ${e.message.slice(0, 200)}`));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(`${orient.id} console: ${m.text().slice(0, 300)}`); });
    const T0 = Date.UTC(2026, 11, 21, 22);
    await page.clock.install({ time: T0 });
    await page.clock.pauseAt(T0 + 1000);
    await page.goto(`http://127.0.0.1:${port}/?layout=1&lessons=off`, { timeout: 180000 });
    for (let t0 = Date.now(); Date.now() - t0 < 300000; ) {
      await page.clock.runFor(200);
      if (await page.evaluate(() => typeof window.__play === 'function')) break;
      await sleep(1000);
    }
    for (let i = 0; i < 6; i++) { await page.clock.runFor(500); await sleep(200); }
    if (setting === 'easy') await page.evaluate(async () => (await import('/src/game/difficulty.ts')).setDifficulty('easy'));
    for (let tries = 0; tries < 3; tries++) {
      await page.evaluate((id) => window.__play(id), toyId);
      for (let i = 0; i < 12; i++) { await page.clock.runFor(250); await sleep(300); }
      if (await page.evaluate(() => !!window.__engine?.())) break;
    }
    const read = (fn, arg) => page.evaluate(fn, arg);
    const stage = await read(() => window.__engine()?.currentStage.config.id);
    console.log(orient.id, setting, stage);
    if (stage !== toyId) throw new Error(`no toy ${toyId}`);
    const step = async (ms) => { for (let t = 0; t < ms; t += 100) { await page.clock.runFor(Math.min(100, ms - t)); await sleep(15); } };
    const h = {
      page, read, step,
      async stand(x, y, settle = 1200) {
        await read(([x, y]) => { const e = window.__engine(); const p = e.player; Object.assign(p, { x, y, vx: 0, vy: 0, grounded: true, climbing: false, hanging: false, facing: 1, invincibleTimer: 0 }); e.lives = 9; e.w5?.calm(); }, [x, y]);
        await step(settle);
      },
      async key(k, ms) { await page.keyboard.down(k); await step(ms); await page.keyboard.up(k); },
      async shot(name, state) {
        const file = path.join(outDir, `${name}-${orient.id}${setting === 'easy' ? '-easy' : ''}.png`);
        await page.screenshot({ path: file });
        shots++;
        const p = await read(() => { const p = window.__engine().player; return { x: Math.round(p.x), y: Math.round(p.y), g: p.grounded }; });
        console.log('shot', path.basename(file), JSON.stringify(p), state ? JSON.stringify(await state()) : '');
      },
    };
    // (SKY=5-3: the toy under that stage's own painted sky, in place of the night a toy's id gets)
    if (process.env.SKY) {
      await page.evaluate(async (id) => { const b = await import('/src/game/paintedBackdrops.ts'); b.setBackdropStage(id); await b.backdropReady(5, id); }, process.env.SKY);
    }
    // (the stage's intro card has its few seconds first)
    await step(5500);
    await SCENES[toyName](h);
    await ctx.close();
  }
} finally {
  await browser.close();
  try { if (vite) process.kill(-vite.pid); } catch { /* */ }
}
console.log(`shots ${shots}`);
console.log(errors.length ? `page errors: ${errors.join(' | ')}` : 'no page errors');
process.exit(errors.length ? 1 : 0);
