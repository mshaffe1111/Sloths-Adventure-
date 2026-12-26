// ENG-SPIREFOOT: the look down on the REAL page (vite dev, 4-9), Right HELD the whole way. He comes back at the last flag before it (the
// engine's own respawn, x 34700) and walks: the panel stops him, plays by itself, the look follows, he walks on. He is never stood on the spot.
//   node lookwalk.mjs strip  <outdir> <port> <WxH> [setting]   a still every 0.2 s of GAME time from the panel's close (the game is held
//                                                              for each still), and a log of his x, y, the view's top and the white's top
//   node lookwalk.mjs frames <outdir> <port> <WxH> [setting]   nothing held: every frame's own ms (update + draw, then a 1 px readback so
//                                                              the queued drawing is paid for), on the walk to it and in the pan
import { createRequire } from 'node:module';
import fs from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const [mode, out, port, size, setting = 'normal', stage = '4-9', flag = '34700'] = process.argv.slice(2);
const [W, H] = size.split('x').map(Number);
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, ...(process.env.STILL ? { reducedMotion: 'reduce' } : {}) });
await ctx.addInitScript(([d, mode]) => {
  try { localStorage.setItem('sloth_difficulty', d); localStorage.setItem('sloth_story_w3', '1'); } catch {}
  (async () => {
    for (let k = 0; k < 600; k++) {
      try {
        const { GameEngine } = await import('/src/game/engine.ts');
        const P = GameEngine.prototype, U = P.update, R = P.render;
        window.__n = 0; window.__rows = []; window.__hold = false;
        P.update = function (dt) {
          window.__E = this;
          if (window.__hold) return;
          const was = !!this.panelHold;
          const t0 = performance.now(); U.call(this, dt); window.__upd = performance.now() - t0;
          if (was && !this.panelHold) window.__since = 0;
          else if (window.__since !== undefined) window.__since++;
          if (mode === 'strip' && window.__since !== undefined && window.__since % 6 === 0) window.__hold = true;
        };
        if (mode === 'frames') P.render = function () {
          const t0 = performance.now(); R.call(this);
          const c = this.ctx ?? this.canvas.getContext('2d'); c.getImageData(0, 0, 1, 1);
          window.__rows.push([+(performance.now() - t0 + (window.__upd ?? 0)).toFixed(1), this.panelHold ? 'panel' : this.panelLook ? 'pan' : window.__since !== undefined ? 'after' : 'walk', Math.round(this.camera.y), Math.round(this.player.x)]);
        };
        return;
      } catch { await new Promise((r) => setTimeout(r, 50)); }
    }
  })();
}, [setting, mode]);
const page = await ctx.newPage();
const errs = []; page.on('pageerror', (e) => errs.push(e.message.slice(0, 200)));
await page.goto(`http://127.0.0.1:${port}/index.html?autostart=1&level=${stage}&lessons=off`, { timeout: 300000 });
for (let k = 0; k < 1500; k++) { if (await page.evaluate(() => !!window.__E && (window.__E.inputGrace ?? 0) <= 0).catch(() => false)) break; await sleep(200); }
const tap = () => page.evaluate(() => { document.querySelector('.dg-bub')?.click(); }).catch(() => {});
await sleep(1500); await tap();
await page.evaluate(([x]) => { const e = window.__E, cp = e.currentStage.checkpoints.find((c) => Math.abs(c.x - x) < 5); e.checkpoint = { x: cp.x, y: cp.y }; e.respawnAtCheckpoint('pit'); window.__rows.length = 0; }, [Number(flag)]);
await sleep(1200);
await page.keyboard.down('ArrowRight');
const st = () => page.evaluate(() => { const e = window.__E, c = e.camera; return { x: Math.round(e.player.x), y: Math.round(e.player.y), vx: Math.round(e.player.vx), viewTop: Math.round(c.y), viewFoot: Math.round(c.y + c.viewportHeight), zoom: +e.zoom.toFixed(3), look: !!e.panelLook, hp: e.player.hp }; });
if (mode === 'strip') {
  const log = [];
  for (let i = 0; i < 22; i++) {
    await page.waitForFunction(() => window.__hold, null, { timeout: 60000, polling: 50 });
    await sleep(120);
    const s = await st(); log.push({ t: +(i * 0.2).toFixed(1), ...s });
    await page.screenshot({ path: `${out}/t${(i * 0.2).toFixed(1)}.png` });
    await page.evaluate(() => { window.__hold = false; });
    await sleep(60);
  }
  for (const l of log) console.log(JSON.stringify(l));
} else {
  await page.waitForFunction(() => window.__rows.filter((r) => r[1] === 'after').length > 20, null, { timeout: 90000, polling: 200 });
  const rows = await page.evaluate(() => window.__rows);
  const q = (a, k) => a.length ? [...a].sort((p, r) => p - r)[Math.min(a.length - 1, Math.floor(a.length * k))] : null;
  for (const part of ['walk', 'panel', 'pan', 'after']) { const a = rows.filter((r) => r[1] === part && (part !== 'walk' || r[3] > 34720)).map((r) => r[0]); console.log(`${size} ${part}: n ${a.length} p50 ${q(a, 0.5)} p95 ${q(a, 0.95)} worst ${a.length ? Math.max(...a) : null}`); }
  fs.writeFileSync(`${out}/frames-${size}.json`, JSON.stringify(rows));
}
console.log('ERRORS', errs.length, errs.slice(0, 3));
await b.close();
