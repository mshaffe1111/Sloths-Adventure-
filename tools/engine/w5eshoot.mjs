/**
 * Stills of 5-4'S MUSICAL WEB (ENG-W5E) on the real page at phone size, upright 390x844 and sideways 844x390, 2x, from their toys:
 *   node tools/engine/w5eshoot.mjs <out dir> <toy: pads|silkline|web|swingpad|ring> [port] [easy]
 * (softshoot.mjs's harness.) Each shot's line: his place and the piece's state.
 *   each state of a leaf in turn, him crossing; the silk line held, thinning, let go; the bell's ripple; the spider's bow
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
const [outDir, toyName = 'pads', portArg, which] = process.argv.slice(2);
const port = Number(portArg || 5483);
const setting = which === 'easy' ? 'easy' : 'normal';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(outDir, { recursive: true });
const TOYS = { pads: '5-70', silkline: '5-71', web: '5-72', swingpad: '5-73', ring: '5-74', bowrun: '5-74', cost: '5-72', bowjump: process.env.W5E_LEVEL ?? '5-74' }; // (W5E_LEVEL=5-4: the level itself)
const toyId = TOYS[toyName];

// (W5E_ORIENT upright|sideways: one of the two only, so two runs share the time; W5E_VITE=1: a server already runs on the port)
const own = !process.env.W5E_VITE;
const vite = own && spawn('npx', ['vite', '--port', String(port), '--host', '127.0.0.1', '--strictPort'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
let vout = '';
if (own) vite.stdout.on('data', (d) => (vout += d));
if (own) vite.stderr.on('data', (d) => (vout += d));
for (let i = 0; own && i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
const errors = [];
let shots = 0;

/** each toy's scenes: (h) => shots, h the page helpers */
const SCENES = {
  /** three notes: from the bark, a still at each named moment of the round; then him crossing */
  async pads(h) { await watch(h, 0, 'three', [['1-all-shut', 0.02], ['2-first-bud', 0.45], ['3-first-open-second-bud', 1.75], ['4-two-open', 2.05], ['5-first-folding', 3.0, 1.2]]); await cross(h, 0, 'three'); },
  async web(h) {
    await watch(h, 0, 'five', [['1-five-bud', 0.45], ['2-five-pair-opens', 3.4], ['3-five-middle', 4.8]]);
    await watch(h, 2, 'echo', [['4-echo-far-one-first', 0.8], ['5-echo-comes-near', 3.45]]);
    await watch(h, 3, 'six', [['6-six-first', 0.8], ['7-six-middle', 4.5]]);
    await cross(h, 3, 'six');
  },
  /** what the web costs a frame, six leaves and their web on screen: the canvas calls of a whole round at the zigzag's lip, with the web and with it left undrawn */
  async cost(h) {
    const at = await h.read(() => { const q = window.__engine().w5.web.groups[3]; return { x: q.from.x - 24, y: q.from.y }; });
    // (the view has eased out to the whole tune, and settled, before a frame is counted)
    await h.stand(at.x, at.y, 7000);
    await h.read(() => {
      const C = CanvasRenderingContext2D.prototype, n = (window.__n = { image: 0, stroke: 0, fill: 0, gradient: 0 });
      const wrap = (k, to) => { const was = C[k]; C[k] = function (...a) { n[to]++; return was.apply(this, a); }; };
      wrap('drawImage', 'image'); wrap('stroke', 'stroke'); wrap('fill', 'fill'); wrap('createLinearGradient', 'gradient');
      // (per frame, by the game's own render)
      const e = window.__engine(), r = e.render.bind(e); window.__f = [];
      e.render = (...a) => { for (const k in n) n[k] = 0; const t = performance.now.call(performance); const v = r(...a); window.__f.push({ ...n, t: performance.now() - t }); return v; };
    });
    const round = async () => {
      await h.read(() => { window.__f.length = 0; });
      await h.step(10200);
      return h.read(() => { const f = window.__f, o = { frames: f.length }; for (const k of ['image', 'stroke', 'fill', 'gradient']) { const v = f.map((q) => q[k]); o[k] = { mean: +(v.reduce((a, b) => a + b, 0) / v.length).toFixed(1), most: Math.max(...v) }; } return o; });
    };
    const on = await round();
    await h.read(() => { const e = window.__engine(), w = e.w5.web, box = w.frame(e.player); w.frame = () => box; window.__g = w.groups; w.groups = []; }); // (the same view, held)
    const off = await round();
    await h.read(() => { window.__engine().w5.web.groups = window.__g; });
    console.log('COST with the web', JSON.stringify(on));
    console.log('COST without it  ', JSON.stringify(off));
    console.log('COST the web alone, a frame:', JSON.stringify(Object.fromEntries(['image', 'stroke', 'fill', 'gradient'].map((k) => [k, { mean: +(on[k].mean - off[k].mean).toFixed(1), most: on[k].most - off[k].most }]))));
  },
  async silkline(h) {
    const st = () => h.read(() => window.__engine().w5.web.silkSt.map((q) => ({ phase: q.phase, t: +q.t.toFixed(2) })));
    await h.stand(860, 900, 900); await h.shot('1-green-and-shiny', st);
    await h.read(() => { const e = window.__engine(), r = e.w5.web.silk[0]; Object.assign(e.player, { x: r.x - 10, y: r.bottom - 60, vx: 40, vy: 60, grounded: false }); });
    await h.page.keyboard.down('ArrowUp'); await h.step(100); await h.page.keyboard.up('ArrowUp');
    await h.step(500); await h.shot('2-silk-holds-bell-ripple', st);
    await h.step(1500); await h.shot('3-silk-thin', st);
    for (let i = 0; i < 40 && (await h.read(() => window.__engine().player.isVineSwinging)); i++) await h.step(100);
    await h.step(200); await h.shot('4-silk-lets-go', st);
  },
  async swingpad(h) {
    await h.stand(770, 900, 900); await h.shot('1-the-liana-and-the-leaves', groupState(h, 0));
    await h.read(() => { const e = window.__engine(), v = e.vines.find((q) => !q.slip); const l = v.bottomY - v.topY - 110, a = v.swingAngle ?? 0, x = v.x + Math.sin(a) * l, y = v.topY + Math.cos(a) * l; e.w5.last = { x, y }; Object.assign(e.player, { x, y, vx: 60, vy: 40, grounded: false }); });
    await h.step(300);
    if (!(await h.read(() => window.__engine().player.isVineSwinging))) throw new Error('he is not on the liana');
    for (let i = 0; i < 90 && !(await h.read(() => window.__engine().w5.web.at(0, 0).phase === 'open')); i++) await h.step(100);
    await h.step(300); await h.shot('2-on-the-liana-the-leaf-is-open', groupState(h, 0));
  },
  async ring(h) {
    const r = await h.read(() => { const w = window.__engine().w5.web; return { x: w.silk[0].x, b: w.silk[0].bottom, bow: w.bow }; });
    await h.stand(840, 900, 1000); await h.shot('1-shut-and-silent', groupState(h, 0));
    await h.read((r) => { Object.assign(window.__engine().player, { x: r.x, y: r.b - 10, vx: 0, vy: 40, grounded: false }); }, r);
    await h.page.keyboard.down('ArrowUp'); await h.step(100); await h.page.keyboard.up('ArrowUp');
    await h.step(500); await h.shot('2-pulling-the-bell', groupState(h, 0));
    for (let i = 0; i < 50 && (await h.read(() => window.__engine().player.isVineSwinging)); i++) await h.step(100);
    for (let i = 0; i < 60 && !(await h.read(() => window.__engine().w5.web.at(0, 1).phase === 'open')); i++) await h.step(100);
    await h.step(200); await h.shot('3-it-plays', groupState(h, 0));
    const bow = () => h.read(() => ({ ...window.__engine().w5.web.bowSt }));
    await h.stand(r.bow.x - 230, r.bow.floor, 900); await h.shot('4-spider-coming-down', bow);
    for (let i = 0; i < 60 && (await h.read(() => window.__engine().w5.web.bowSt.phase)) !== 'held'; i++) await h.step(50);
    await h.step(200); await h.shot('5-spider-bows', bow);
  },
  // (a RUNNER on the page's own input: the key down from 700 px before the spider and never lifted; he stops, it bows, he runs on)
  async bowrun(h) {
    const b = await h.read(() => window.__engine().w5.web.bow);
    const now = () => h.read(() => { const e = window.__engine(), w = e.w5.web; return { spider: w.bowSt.phase, look: w.look.is, from: Math.round(w.bow.x - e.player.x), vx: Math.round(e.player.vx) }; });
    await h.stand(b.x - 700, b.floor, 900);
    await h.page.keyboard.down('ArrowRight');
    const until = async (f, what) => { for (let i = 0; i < 160; i++) { if (f(await now())) return; await h.step(50); } throw new Error('never: ' + what); };
    await until((q) => q.spider === 'down' && q.from < 480, 'coming down'); await h.shot('1-running-it-starts-down', now);
    await until((q) => q.spider === 'look' && q.vx === 0, 'he stops'); await h.shot('2-he-stops-to-look', now);
    await until((q) => q.spider === 'held', 'the bow'); await h.step(200); await h.shot('3-it-bows', now);
    await until((q) => q.vx > 250, 'he runs on'); await h.shot('4-he-runs-on-by-himself', now);
    await h.page.keyboard.up('ArrowRight');
  },
  // (he stops to look, flicks a jump 0.4 s later and runs on: the spider finishes without him, ArrowRight never lifted)
  async bowjump(h) {
    const b = await h.read(() => window.__engine().w5.web.bow);
    const now = () => h.read(() => { const e = window.__engine(), w = e.w5.web; return { spider: w.bowSt.phase, look: w.look.is, from: Math.round(w.bow.x - e.player.x), y: Math.round(e.player.y), said: e.moments.includes('bow') }; });
    await h.stand(b.x - 420, b.floor, 300);
    await h.page.keyboard.down('ArrowRight');
    const until = async (f, what) => { for (let i = 0; i < 160; i++) { if (f(await now())) return; await h.step(33); } throw new Error('never: ' + what); };
    await until((q) => q.look === 'on', 'he stops');
    await h.step(400);
    await h.page.keyboard.down('Space'); await h.step(200); await h.page.keyboard.up('Space');
    await h.shot('1-he-jumps-away', now);
    await until((q) => q.from < 40, 'he passes under'); await h.shot('2-he-passes-under-it', now);
    await until((q) => q.spider === 'held', 'the bow'); await h.step(100); await h.shot('3-it-bows-all-the-same', now);
    await until((q) => q.said, 'its moment'); await h.step(900); await h.shot('4-its-line', now);
    await h.page.keyboard.up('ArrowRight');
  },
};
const groupState = (h, g) => () => h.read((g) => { const w = window.__engine().w5.web; return { t: +w.st[g].t.toFixed(2), on: w.st[g].on, pads: w.groups[g].pads.map((_, k) => w.at(g, k).phase).join(' '), wide: +window.__engine().frameWide.toFixed(2) }; }, g);
/** him on the bark at a group's lip, a still at each moment `at` (s into the round), `more` s later where given */
async function watch(h, g, _n, shots) {
  const at = await h.read((g) => { const q = window.__engine().w5.web.groups[g]; return { x: q.from.x - q.dir * 24, y: q.from.y }; }, g);
  await h.stand(at.x, at.y, 2600);
  for (const [name, t] of shots) {
    const now = () => h.read((g) => window.__engine().w5.web.st[g].t, g);
    // (round to its moment: the clock run on, a frame at a time near it)
    for (let i = 0; i < 400; i++) { const v = await now(); if (v >= t && v < t + 0.08) break; await h.step(v < t - 0.3 || v > t + 0.1 ? 100 : 33); }
    await h.shot(name, groupState(h, g));
  }
}
/** him standing on each leaf of a group as it is open: one still on the second */
async function cross(h, g, name) {
  for (let i = 0; i < 300 && !(await h.read((g) => { const w = window.__engine().w5.web; return w.at(g, 1).phase === 'open' && w.at(g, 1).u < 0.3; }, g)); i++) await h.step(66);
  await h.read((g) => { const e = window.__engine(), q = e.w5.web.groups[g].pads[1]; e.w5.last = { x: q.x, y: q.y }; Object.assign(e.player, { x: q.x, y: q.y - 30, vx: 0, vy: 60, grounded: false }); }, g);
  await h.step(233); await h.shot(`8-${name}-on-the-second-leaf`, groupState(h, g));
}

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
  for (const orient of [{ id: 'upright', viewport: { width: 390, height: 844 } }, { id: 'sideways', viewport: { width: 844, height: 390 } }].filter((o) => !process.env.W5E_ORIENT || o.id === process.env.W5E_ORIENT)) {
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
    // (the stage's intro card has its few seconds first; the glide-in replays its stage itself)
    if (toyName !== 'glide') await step(5500);
    await SCENES[toyName](h);
    await ctx.close();
  }
} finally {
  await browser.close();
  if (own) try { process.kill(-vite.pid); } catch { /* */ }
}
console.log(`shots ${shots}`);
console.log(errors.length ? `page errors: ${errors.join(' | ')}` : 'no page errors');
process.exit(errors.length ? 1 : 0);
