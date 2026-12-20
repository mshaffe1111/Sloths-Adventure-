/**
 * ENG-W4MID's stills on the real page (the dev server of the tree given), a fresh save, upright 412x915 and sideways 915x412 at 2x.
 * Each shot pins Pokey at a point (his x = his middle, his y = his feet) every frame, waits, and shoots. A thin magenta tick is drawn at
 * his x on the screen (the engine's own number, to show it is his middle), and a caption says the tree, where he is, and, at a wait place,
 * whether that place counts him (its own reader's rule: his middle inside the place's ends, his feet on its ground).
 *   node reference/qa-reports/ENG-W4MID/midshoot.mjs <tree root> <out dir> <label> <shot,shot,..> [normal|easy] [port]
 * Shots are in SHOTS below. vite runs in its own process group and is stopped with it (a vite left behind holds ~1 GB).
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

/** each shot: its stage; `pin` (x, feet; `net`: he hangs on the net there; `climb`: on the vine there); `place`: a JS expression giving the
 *  wait place {x0, x1, y} from `e` (the engine) and `T` (easy), to say whether he counts; `before`: JS run once pinned (a line, a fall);
 *  `wait` ms after pinning (a knot's or a slit's "on" shot: 0.4 s, its ring filling, before it is done and its mark fades; shoot its
 *  "off" shot first, the same page) */
/** a knot held just short of asking (its ring half filled), so the view can settle while he waits on it: run every frame */
const HOLD_KNOT = 'const q = e.w4.knots[0]; if (q.phase === "tied" && q.t > 0.55) e.w4.knots[0] = { phase: "tied", t: 0.55 }';
/** 4-3's first frond held half unrolled (its ring half filled) */
const HOLD_FROND = 'const i = e.w4.w4.patience.findIndex((s) => s.kind === "frond" && s.x0 === 980); const q = e.w4.patience[i]; if (q && !q.done && q.level > 0.5) e.w4.patience[i] = { ...q, level: 0.5 }';
const SHOTS = {
  frond43on: { stage: '4-3', pin: { x: 1040, y: 1500 }, hold: HOLD_FROND, place: 'e.w4.w4.patience.filter((s) => s.kind === "frond").sort((a, b) => a.x0 - b.x0)[0]' },
  frond43off: { stage: '4-3', pin: { x: 956, y: 1500 }, place: 'e.w4.w4.patience.filter((s) => s.kind === "frond").sort((a, b) => a.x0 - b.x0)[0]' },
  knot45on: { stage: '4-5', pin: { x: 2680, y: 3430, net: true }, hold: HOLD_KNOT, place: '(({ x0, x1, ground }) => ({ x0, x1, y: ground }))(e.w4.w4.knots[0])' },
  knot45off: { stage: '4-5', pin: { x: 2634, y: 3430, net: true }, hold: HOLD_KNOT, place: '(({ x0, x1, ground }) => ({ x0, x1, y: ground }))(e.w4.w4.knots[0])' },
  slit45on: { stage: '4-5', pin: { x: 8348, y: 2682, net: true }, hold: 'const q = e.w4.slits[0]; if (q.phase === "shut" && q.t > 0.4) e.w4.slits[0] = { phase: "shut", t: 0.4 }', place: '(({ x0, x1, feet }) => ({ x0: x0 - (T ? 14 : 0), x1: x1 + (T ? 14 : 0), y: feet }))(e.w4.w4.slits[0])' },
  knot49on: { stage: '4-9', pin: { x: 7384, y: 3244 }, hold: HOLD_KNOT, place: '(({ x0, x1, ground }) => ({ x0, x1, y: ground }))(e.w4.w4.knots[0])' },
  knot49off: { stage: '4-9', pin: { x: 7434, y: 3244 }, hold: HOLD_KNOT, place: '(({ x0, x1, ground }) => ({ x0, x1, y: ground }))(e.w4.w4.knots[0])' },
  // Dot beside him (dotGuidePerch.ts): standing, and on a vine, each with the stage's own first line put on her card by hand (e.guide)
  // 4-9's first mist band: him 60 px short of its spot (the glow full, its rim band at the spot's ends), and on it
  mist49off: { stage: '4-9', pin: { js: '(() => { const s = e.w4.w4.patience.filter((q) => q.kind === "mist").sort((a, b) => a.x0 - b.x0)[0]; return { x: s.x0 - 60, y: s.y }; })()' }, place: 'e.w4.w4.patience.filter((q) => q.kind === "mist").sort((a, b) => a.x0 - b.x0)[0]', wait: 2000 },
  dot43stand: { stage: '4-3', pin: { x: 700, y: 1500 }, keepCards: true, wait: 3500 },
  dot43vine: { stage: '4-3', pin: { js: '(() => { const v = e.vines.filter((q) => q.vineType === "tree_climb").sort((a, b) => a.x - b.x)[0]; return { x: v.x, y: (v.topY + v.bottomY) / 2, climb: true }; })()' }, keepCards: true, before: 'e.guide(e.proto.hints[0].text, 6)', wait: 3500 },
  // the camera's chase lead (engine.ts updateCamera `mid`): 1-8's chase span, him on the ground in it
  chase18: { stage: '1-8', pin: { js: '(() => { const X = 6000; const q = e.platforms.filter((q) => q.type === "solid" && !q.broken && q.x <= X && q.x + q.width >= X).sort((a, b) => a.y - b.y)[0]; return { x: X, y: q.y }; })()' }, wait: 3500 },
  // 7-4's slide overlay (anchored over him), and Meeca's stage (her thought box keeps off her)
  slide74: { stage: '7-4', pin: { js: '({ x: e.player.x + 300, y: e.player.y })' }, wait: 2500 },
  meeca5M: { stage: '5-M', pin: { js: '({ x: e.player.x + 120, y: e.player.y })' }, wait: 4000 },
};

const [root, outDir, label, shotList, setting = 'normal', portArg] = process.argv.slice(2);
const ids = (shotList ?? '').split(',').filter(Boolean);
if (!root || !outDir || !label || !ids.length || ids.some((s) => !SHOTS[s])) { console.error('usage: midshoot.mjs <tree root> <out dir> <label> <shot,..> [setting] [port]'); process.exit(2); }
const port = Number(portArg || 5199);
fs.mkdirSync(outDir, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const vite = spawn('npx', ['vite', '--port', String(port), '--strictPort', '--host', '127.0.0.1'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
const stopVite = () => { try { process.kill(-vite.pid, 'SIGTERM'); } catch { /* gone */ } };
process.on('exit', stopVite);
let vout = '';
vite.stdout.on('data', (d) => (vout += d));
vite.stderr.on('data', () => {});
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);
const browser = await chromium.launch();
const rows = [];
let bad = 0;
for (const o of [{ id: 'upright', viewport: { width: 412, height: 915 } }, { id: 'sideways', viewport: { width: 915, height: 412 } }]) {
  const ctx = await browser.newContext({ viewport: o.viewport, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  await ctx.addInitScript((d) => { try { localStorage.setItem('sloth_difficulty', d); } catch { /* none */ } }, setting);
  const page = await ctx.newPage();
  await page.goto(`http://127.0.0.1:${port}/`, { timeout: 300000 });
  for (let t = Date.now(); Date.now() - t < 300000; ) { if (await page.evaluate(() => typeof window.__play === 'function').catch(() => false)) break; await sleep(1000); }
  await sleep(2500);
  let stage = null;
  for (const id of ids) {
    const S = SHOTS[id];
    if (stage !== S.stage) {
      let ok = false;
      for (let tries = 0; tries < 6 && !ok; tries++) {
        await page.evaluate((s) => window.__play(s, 1), S.stage).catch(() => {});
        await sleep(5000);
        ok = await page.evaluate((s) => { const e = window.__engine?.(); return !!(e && e.currentStage?.config?.id === s); }, S.stage).catch(() => false);
      }
      if (!ok) { console.log(o.id, id, 'NOT PLAYED'); bad++; continue; }
      stage = S.stage;
      await page.waitForFunction(() => document.documentElement.dataset.hudCard !== '1', null, { timeout: 30000 }).catch(() => {});
      await sleep(3000);
      await page.evaluate(() => {
        const e = window.__engine(), R = Object.getPrototypeOf(e).render;
        e.render = function () {
          const pin = window.__pin;
          if (pin) Object.assign(this.player, { x: pin.x, y: pin.y, vx: 0, vy: 0, grounded: pin.net === undefined && !pin.climb, climbing: pin.net !== undefined || !!pin.climb, netId: pin.net, hanging: false, facing: 1 });
          if (window.__hold) { const e = this; try { eval(window.__hold); } catch { /* not yet */ } }
          R.call(this);
        };
      });
    }
    const at = S.pin.js ? await page.evaluate((js) => { const e = window.__engine(); return eval(js); }, S.pin.js) : S.pin;
    const net = at.net ? await page.evaluate((s) => window.__engine().nets.find((n) => !n.off && s.x >= n.x0 && s.x <= n.x1 && s.y - 70 >= n.top && s.y <= n.bottom)?.id, at) : undefined;
    await page.evaluate((p) => { window.__pin = p; Object.assign(window.__engine().player, { x: p.x, y: p.y }); }, { x: at.x, y: at.y, climb: at.climb, net });
    await page.evaluate((h) => { window.__hold = h; }, S.hold ?? null);
    // (Dot's cards that wait for a tap: tapped away, so the shot shows him and the place)
    for (let k = 0; k < (S.keepCards ? 0 : 4); k++) {
      await sleep(700);
      const card = page.getByText("Tap here when you've read it", { exact: false });
      if (!(await card.count().catch(() => 0))) break;
      await card.first().click({ force: true, timeout: 2000 }).catch(() => {});
    }
    if (S.before) await page.evaluate((js) => { const e = window.__engine(); eval(js); }, S.before);
    await sleep(S.wait ?? 2500);
    const info = await page.evaluate(([placeJs, easy, lab, sid]) => {
      const e = window.__engine(), T = easy;
      const p = e.player;
      const pl = placeJs ? eval(placeJs) : null;
      const counts = pl ? p.x >= pl.x0 && p.x <= pl.x1 && Math.abs(p.y - pl.y) <= 40 : null;
      const cv = document.querySelector('canvas');
      const r = cv.getBoundingClientRect();
      const sx = r.left + (p.x - e.camera.x) * e.zoom, sy = r.top + (p.y - e.camera.y) * e.zoom;
      document.getElementById('__mid')?.remove();
      const box = document.createElement('div');
      box.id = '__mid';
      box.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:99999';
      const tick = document.createElement('div');
      tick.style.cssText = `position:fixed;left:${sx - 0.5}px;top:${sy - 110 * e.zoom}px;width:1px;height:${120 * e.zoom}px;background:#ff00ff`;
      const cap = document.createElement('div');
      cap.style.cssText = 'position:fixed;left:6px;bottom:6px;max-width:96vw;font:600 11px/1.25 system-ui,sans-serif;color:#fff;background:rgba(0,0,0,.72);padding:4px 6px;border-radius:4px';
      cap.textContent = `${lab} ${sid}: his x (his middle, magenta) ${Math.round(p.x)}` + (pl ? `; place ${pl.x0}..${pl.x1}: ${counts ? 'COUNTS' : 'does NOT count'}` : '');
      box.append(tick, cap);
      document.body.append(box);
      return { x: p.x, y: p.y, place: pl ? { x0: pl.x0, x1: pl.x1, y: pl.y } : null, counts, cam: [e.camera.x, e.camera.y], zoom: e.zoom };
    }, [S.place ?? null, setting === 'easy', label, id]);
    await sleep(150);
    const file = `${id}-${label}-${setting}-${o.id}.png`; // (converted to .jpg for the branch afterwards)
    await page.screenshot({ path: path.join(outDir, file) });
    await page.evaluate(() => document.getElementById('__mid')?.remove());
    const row = { shot: id, label, setting, shape: o.id, file, ...info };
    rows.push(row);
    console.log(JSON.stringify(row));
  }
  await ctx.close();
}
await browser.close();
stopVite();
fs.writeFileSync(path.join(outDir, `trace-${label}-${setting}-${ids.join('+')}.json`), JSON.stringify(rows, null, 1) + '\n');
console.log(bad ? `${bad} NOT PLAYED` : 'all played');
process.exit(bad ? 1 : 0);
