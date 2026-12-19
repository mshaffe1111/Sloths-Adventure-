/**
 * ONE DOT AT A KNOT, ON THE REAL PAGE (ENG-45A B, the lead 12-17): while Dot is out in the stage at a knot (GuideView.dotOut: asking,
 * flying up, picking), the guide draws no Dot of its own (.dg-dot or .dg-perch "on"), card or not. Before, a knot's teach card begun the
 * frame he reached the spot stayed placed with her by him: two Dots while she flew up and picked it (4-51 on Easy; on Normal once it teaches).
 * For each case: the page is opened (`?autostart=1&level=<id>`, the dev page's toy ids too) and Pokey is held still at its places in turn:
 * the first knot's spot (on its net when it is on the mesh), or a case's own places (a laid teach card's spot, then the piece where Dot goes
 * out with that card still up: DIRECT-45's 4-5 stills, the scout hold and the slit). Then every 100 ms for 4 s the page is read: Dot out (the
 * engine's guide view), the guide's own Dot shown, the card's words. A frame with both is a FAIL. One upright still while she is out.
 *   node tools/inspect/dotOutPage.mjs <outdir> [--cases knot:4-51,knot:4-8,4-5-scout,4-5-slit] [--setting easy|normal]
 * Run from a worktree root (it starts that worktree's vite); it stops its own vite when done.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const outDir = process.argv[2];
const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
/** the places of DIRECT-45's 4-5 stills (shoot45.mjs on t-direct-45 01f148d12): a laid teach card's spot, then the piece, the card still up */
const CASES = {
  '4-5-knot': { stage: '4-5', steps: [{ x: 960, y: 4200, wait: 2500 }, { x: 2680, y: 3430, net: 2 }] },
  '4-5-scout': { stage: '4-5', steps: [{ x: 6000, y: 3120, wait: 2500 }, { x: 6640, y: 3190, net: 6 }] },
  '4-5-slit': { stage: '4-5', steps: [{ x: 7480, y: 2600, wait: 2500 }, { x: 8348, y: 2682, net: 7 }] },
};
const cases = (arg('--cases') ?? 'knot:4-51,knot:4-8').split(',').map((c) => (c.startsWith('knot:') ? { name: c, stage: c.slice(5), steps: 'knot' } : { name: c, ...CASES[c] }));
const setting = arg('--setting') ?? 'easy';
fs.mkdirSync(outDir, { recursive: true });
const port = Number(process.env.PORT || 5199);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const vite = spawn('npx', ['vite', '--port', String(port), '--strictPort', '--host', '127.0.0.1'], { cwd: process.cwd(), stdio: ['ignore', 'pipe', 'pipe'], detached: true });
let vout = '';
vite.stdout.on('data', (d) => (vout += d));
vite.stderr.on('data', () => {});
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);
const browser = await chromium.launch();
let bad = 0;
for (const c of cases) {
  const id = c.stage;
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  await ctx.addInitScript((d) => { try { localStorage.setItem('sloth_difficulty', d); } catch { /* none */ } }, setting);
  const page = await ctx.newPage();
  await page.goto(`http://127.0.0.1:${port}/?autostart=1&level=${id}`, { timeout: 300000 });
  let ok = false, asked = false;
  for (let t = Date.now(); Date.now() - t < 300000 && !ok; ) {
    ok = await page.evaluate((s) => typeof window.__engine === 'function' && window.__engine()?.currentStage?.config?.id === s, id).catch(() => false);
    if (ok) break;
    await sleep(1000);
    // (a toy id the autostart link does not open: the dev page's own way in, once, as netshoot.mjs plays its toys)
    if (!asked && Date.now() - t > 20000 && (await page.evaluate(() => typeof window.__play === 'function').catch(() => false))) {
      asked = true;
      await page.evaluate((s) => window.__play(s, 1), id).catch(() => {});
      await sleep(5000);
    }
  }
  if (!ok) { console.log(c.name, 'NOT PLAYED'); bad++; await ctx.close(); continue; }
  await page.waitForFunction(() => document.documentElement.dataset.hudCard !== '1', null, { timeout: 30000 }).catch(() => {});
  await sleep(8000);
  // (Pokey held at a place: the engine's render pins him there each frame, as netshoot.mjs does, without taking Dot's card down)
  const pinAt = (to) => page.evaluate((to) => {
    const e = window.__engine();
    if (!window.__pinned) {
      const R = Object.getPrototypeOf(e).render;
      e.render = function () {
        const pin = window.__pin;
        if (pin) Object.assign(this.player, { x: pin.x, y: pin.y, vx: 0, vy: 0, grounded: !pin.net, climbing: !!pin.net, netId: pin.net, hanging: false, facing: 1 });
        R.call(this);
      };
      window.__pinned = true;
    }
    window.__pin = to;
    Object.assign(e.player, { x: to.x, y: to.y });
  }, to);
  let at;
  if (c.steps === 'knot') {
    at = await page.evaluate(() => {
      const e = window.__engine();
      const k = e.w4?.w4?.knots?.[0];
      if (!k) return null;
      const x = (k.x0 + k.x1) / 2, y = k.ground;
      const net = k.mesh ? (e.nets ?? []).find((n) => x >= n.x0 && x <= n.x1 && y >= n.top && y <= n.bottom) : undefined;
      return { x, y, net: net?.id };
    });
    if (!at) { console.log(c.name, 'NO KNOT'); bad++; await ctx.close(); continue; }
    await pinAt(at);
  } else {
    for (const st of c.steps) {
      at = { x: st.x, y: st.y, net: st.net };
      await pinAt(at);
      if (st.wait) await sleep(st.wait);
    }
  }
  let both = 0, out = 0, cardOut = 0, shot = false;
  const words = new Set();
  for (let i = 0; i < 40; i++) {
    const s = await page.evaluate(() => {
      const v = {}; window.__engine().guideView(v);
      // (what is painted: its opacity now, a fade included, not only its class)
      const on = (sel) => { const el = document.querySelector(sel); return !!el && Number(getComputedStyle(el).opacity) > 0.05; };
      const body = document.querySelector('.dg-bub:not(.dg-toast) .dg-bub-body')?.textContent ?? '';
      return { out: !!v.dotOut, dot: on('.dg-dot') || on('.dg-perch'), body, phase: window.__engine().w4?.knots?.[0]?.phase };
    });
    if (s.out) out++;
    if (s.out && s.body) cardOut++;
    if (s.out && s.dot) both++;
    if (s.body) words.add(s.body.slice(0, 60));
    if (s.out && s.body && !shot && i > 8) { await page.screenshot({ path: path.join(outDir, `${c.name.replace(':', '-')}-${setting}-upright-dot-out.png`) }); shot = true; }
    await sleep(100);
  }
  const pass = out > 0 && both === 0;
  if (!pass) bad++;
  console.log(JSON.stringify({ case: c.name, stage: id, setting, at, framesOut: out, framesCardWhileOut: cardOut, framesTwoDots: both, card: [...words], verdict: pass ? 'PASS' : 'FAIL' }));
  await ctx.close();
}
await browser.close();
try { process.kill(-vite.pid, 'SIGTERM'); } catch { /* gone */ }
console.log(bad ? `${bad} FAIL` : 'all PASS');
process.exit(bad ? 1 : 0);
