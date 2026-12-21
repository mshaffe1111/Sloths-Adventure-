/**
 * ENG-MIDPLAY's stills on the real page (the dev server of the tree given), a fresh save, upright 412x915 and sideways 915x412 at 2x.
 * ENG-W4MID's midshoot.mjs, with steps: each shot is a list of steps, each pins Pokey (his x = his middle, his y = his feet), waits, and
 * may shoot. A magenta tick marks the engine's own x; the caption says the tree, his x, where he is across the view, and whether a
 * "Not there!" card is on the page.
 *   chase18run  1-8's chase: he runs right at 285 px/s (his top run) through the chase span; shot 2.5 s in (the chase camera's aim)
 *   knot45 / knot49 / slit45  each "Not there!" card: off the place, still, until its card is on the screen (shot "off"); then on the place, the piece
 *               held just short of done, 1.3 s on (shot "on": past the page's 1.5 s least read time from the card going up, inside its 3.4 s)
 *   node reference/qa-reports/ENG-MIDPLAY/midplayshoot.mjs <tree root> <out dir> <label> <shot,shot,..> [normal|easy] [port]
 * vite runs in its own process group and is stopped with it.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const HOLD_KNOT = 'const q = e.w4.knots[0]; if (q.phase === "tied" && q.t > 0.45) e.w4.knots[0] = { phase: "tied", t: 0.45 }';
const HOLD_SLIT = 'const q = e.w4.slits[0]; if (q.phase === "shut" && q.t > 0.4) e.w4.slits[0] = { phase: "shut", t: 0.4 }';
const SLIT_OFF = '(() => { const s = e.w4.w4.slits[0]; const n = e.nets.find((q) => !q.off && s.x >= q.x0 && s.x <= q.x1 && s.y >= q.top && s.y <= q.bottom); return { x: Math.max(n.x0 + 40, s.x0 - 110), y: s.feet, net: true }; })()';
const SLIT_ON = '(() => { const s = e.w4.w4.slits[0]; return { x: (s.x0 + s.x1) / 2, y: s.feet, net: true }; })()';
const SHOTS = {
  chase18run: { stage: '1-8', steps: [{ pin: { js: '({ run: 285, x0: 5400 })' }, wait: 2500, shot: 'run' }] },
  // (he really runs: pinned standing at 13950 (the start of a flat 795 px log, 13881..14676) a moment, then let go with the right key held 1.5 s, kept from harm; the camera sees his real vx)
  chase18key: { stage: '1-8', hold: 'e.player.invincibleTimer = 9', steps: [{ pin: { js: '(() => { const X = 13950; const q = e.platforms.filter((q) => q.type === "solid" && !q.broken && q.x <= X && q.x + q.width >= X).sort((a, b) => a.y - b.y)[0]; return { x: X, y: q.y }; })()' }, wait: 1200 }, { pin: { free: true }, key: 'ArrowRight', wait: 1500, shot: 'run' }] },
  knot45: { stage: '4-5', hold: HOLD_KNOT, steps: [{ pin: { x: 2634, y: 3430, net: true }, wait: 3000, until: 15000, shot: 'off' }, { pin: { x: 2680, y: 3430, net: true }, wait: 1300, shot: 'on' }] },
  knot49: { stage: '4-9', hold: HOLD_KNOT, steps: [{ pin: { x: 7434, y: 3244 }, wait: 3000, until: 15000, shot: 'off' }, { pin: { x: 7384, y: 3244 }, wait: 1300, shot: 'on' }] },
  slit45: { stage: '4-5', hold: HOLD_SLIT, steps: [{ pin: { js: SLIT_OFF }, wait: 3000, until: 15000, shot: 'off' }, { pin: { js: SLIT_ON }, wait: 1300, shot: 'on' }] },
};

const [root, outDir, label, shotList, setting = 'normal', portArg] = process.argv.slice(2);
const ids = (shotList ?? '').split(',').filter(Boolean);
if (!root || !outDir || !label || !ids.length || ids.some((s) => !SHOTS[s])) { console.error('usage: midplayshoot.mjs <tree root> <out dir> <label> <shot,..> [setting] [port]'); process.exit(2); }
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
  for (const id of ids) {
    // (a fresh page a shot: the "said once a stage" lines start unsaid)
    const S = SHOTS[id];
    const ctx = await browser.newContext({ viewport: o.viewport, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await ctx.route(/script\.google\.com/, (r) => r.abort());
    await ctx.addInitScript((d) => { try { localStorage.setItem('sloth_difficulty', d); } catch { /* none */ } }, setting);
    const page = await ctx.newPage();
    await page.goto(`http://127.0.0.1:${port}/`, { timeout: 300000 });
    for (let t = Date.now(); Date.now() - t < 300000; ) { if (await page.evaluate(() => typeof window.__play === 'function').catch(() => false)) break; await sleep(1000); }
    await sleep(2500);
    let ok = false;
    for (let tries = 0; tries < 6 && !ok; tries++) {
      await page.evaluate((s) => window.__play(s, 1), S.stage).catch(() => {});
      await sleep(5000);
      ok = await page.evaluate((s) => { const e = window.__engine?.(); return !!(e && e.currentStage?.config?.id === s); }, S.stage).catch(() => false);
    }
    if (!ok) { console.log(o.id, id, 'NOT PLAYED'); bad++; await ctx.close(); continue; }
    await page.waitForFunction(() => document.documentElement.dataset.hudCard !== '1', null, { timeout: 30000 }).catch(() => {});
    await sleep(3000);
    // (the stage's opening cards that wait for a tap: tapped away before the steps, so a step's card is the only one)
    for (let k = 0; k < 4; k++) {
      const card = page.getByText("Tap here when you've read it", { exact: false });
      if (!(await card.count().catch(() => 0))) break;
      await card.first().click({ force: true, timeout: 2000 }).catch(() => {});
      await sleep(700);
    }
    await page.evaluate(() => {
      const e = window.__engine(), R = Object.getPrototypeOf(e).render;
      e.render = function () {
        const pin = window.__pin;
        if (pin && pin.run) {
          // (a steady run: his x from the clock, his feet on the top solid ground there)
          const x = pin.x0 + (pin.run * (performance.now() - pin.t0)) / 1000;
          const g = this.platforms.filter((q) => q.type === 'solid' && !q.broken && q.x <= x && q.x + q.width >= x).sort((a, b) => a.y - b.y)[0];
          Object.assign(this.player, { x, y: g ? g.y : this.player.y, vx: pin.run, vy: 0, grounded: true, climbing: false, hanging: false, facing: 1, invincibleTimer: 9 });
        } else if (pin) Object.assign(this.player, { x: pin.x, y: pin.y, vx: 0, vy: 0, grounded: pin.net === undefined && !pin.climb, climbing: pin.net !== undefined || !!pin.climb, netId: pin.net, hanging: false, facing: 1 });
        if (window.__hold) { const e = this; try { eval(window.__hold); } catch { /* not yet */ } }
        R.call(this);
      };
    });
    await page.evaluate((h) => { window.__hold = h; }, S.hold ?? null);
    for (const st of S.steps) {
      if (st.pin.free) {
        await page.evaluate(() => { window.__pin = null; });
        if (st.key) await page.keyboard.down(st.key);
        await sleep(st.wait);
      }
      const at = st.pin.free ? null : st.pin.js ? await page.evaluate((js) => { const e = window.__engine(); return eval(js); }, st.pin.js) : st.pin;
      if (st.pin.free) { /* shot below, after the run */ } else {
      const net = at?.net ? await page.evaluate((s) => window.__engine().nets.find((n) => !n.off && s.x >= n.x0 && s.x <= n.x1 && s.y - 70 >= n.top && s.y <= n.bottom)?.id, at) : undefined;
      await page.evaluate((p) => { window.__pin = p.run ? { ...p, t0: performance.now() } : p; if (!p.run) Object.assign(window.__engine().player, { x: p.x, y: p.y }); }, { ...at, net });
      await sleep(st.wait);
      }
      // (`until`: up to this long more for the "Not there!" card to reach the screen: the page queues it behind a card already up)
      if (st.until) await page.waitForFunction(() => document.body.innerText.includes('Not there!'), null, { timeout: st.until }).then(() => sleep(400)).catch(() => {});
      if (!st.shot) continue;
      const info = await page.evaluate(([lab, sid]) => {
        const e = window.__engine();
        const p = e.player;
        const vw = e.camera.viewportWidth;
        const cv = document.querySelector('canvas');
        const r = cv.getBoundingClientRect();
        const sx = r.left + (p.x - e.camera.x) * e.zoom, sy = r.top + (p.y - e.camera.y) * e.zoom;
        const notThere = document.body.innerText.includes('Not there!');
        const vx = p.vx;
        document.getElementById('__mid')?.remove();
        const box = document.createElement('div');
        box.id = '__mid';
        box.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:99999';
        const tick = document.createElement('div');
        tick.style.cssText = `position:fixed;left:${sx - 0.5}px;top:${sy - 110 * e.zoom}px;width:1px;height:${120 * e.zoom}px;background:#ff00ff`;
        const cap = document.createElement('div');
        cap.style.cssText = 'position:fixed;left:6px;bottom:6px;max-width:96vw;font:600 11px/1.25 system-ui,sans-serif;color:#fff;background:rgba(0,0,0,.72);padding:4px 6px;border-radius:4px';
        const across = (p.x - e.camera.x) / vw;
        cap.textContent = `${lab} ${sid}: his x (his middle, magenta) ${Math.round(p.x)}, ${Math.round(p.x - e.camera.x)} px of ${Math.round(vw)} across (${(across * 100).toFixed(0)}%); "Not there!" card ${notThere ? 'UP' : 'not up'}`;
        box.append(tick, cap);
        document.body.append(box);
        return { x: p.x, y: p.y, vx, cam: [e.camera.x, e.camera.y], vw, across, zoom: e.zoom, notThere };
      }, [label, `${id} ${st.shot}`]);
      await sleep(150);
      const file = `${id}-${st.shot}-${label}-${setting}-${o.id}.png`;
      await page.screenshot({ path: path.join(outDir, file) });
      await page.evaluate(() => document.getElementById('__mid')?.remove());
      if (st.key) await page.keyboard.up(st.key).catch(() => {});
      const row = { shot: id, step: st.shot, label, setting, shape: o.id, file, ...info };
      rows.push(row);
      console.log(JSON.stringify(row));
    }
    await ctx.close();
  }
}
await browser.close();
stopVite();
fs.writeFileSync(path.join(outDir, `trace-${label}-${setting}-${ids.join('+')}.json`), JSON.stringify(rows, null, 1) + '\n');
console.log(bad ? `${bad} NOT PLAYED` : 'all played');
process.exit(bad ? 1 : 0);
