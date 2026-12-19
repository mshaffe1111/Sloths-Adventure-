// ENG-FERN: 4-3's fern bridges, PLACED, NOT PLAYED, on the real page (vite dev): every frond unrolled (its patience state set done, the
// engine's own W4Play), Pokey stood still at the start, quarter, half, three-quarters and far end of each bridge, a still at device scale
// FS_DSF, and every frame's drawImage calls (all contexts, during GameEngine.render) and render time recorded at each stand.
//   FS_DSF=2 node frondshots.mjs <upright|sideways> <outdir> <port> <label>
import { createRequire } from 'node:module';
import fs from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const [orient, out, port, label] = process.argv.slice(2);
const DSF = Number(process.env.FS_DSF || 2);
fs.mkdirSync(out, { recursive: true });
const vp = orient === 'upright' ? { width: 390, height: 844 } : { width: 844, height: 390 };
const BR = [['r1', 1100, 1500], ['r2', 3900, 1340], ['r2b', 4820, 1340], ['A', 13260, 820], ['r8f', 18100, 820]];
const AT = [['start', 20], ['quarter', 175], ['half', 350], ['three-quarters', 525], ['far-end', 680]];
const ONLY = process.env.FS_AT ? process.env.FS_AT.split(',') : null;
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: DSF, isMobile: true, hasTouch: true });
await ctx.route(/script\.google\.com/, (r) => r.abort());
await ctx.addInitScript(() => {
  try { localStorage.setItem('sloth_difficulty', 'normal'); for (let w = 1; w <= 10; w++) localStorage.setItem(`sloth_story_w${w}`, '1'); } catch {}
  const FS = (window.__FS = { at: null, frames: [], hooked: false });
  const D = CanvasRenderingContext2D.prototype.drawImage;
  let n = 0;
  CanvasRenderingContext2D.prototype.drawImage = function (...a) { n++; return D.apply(this, a); };
  (async () => {
    for (let k = 0; k < 600 && !FS.hooked; k++) {
      try {
        const em = await import('/src/game/engine.ts');
        const U = em.GameEngine.prototype.update, R = em.GameEngine.prototype.render;
        em.GameEngine.prototype.update = function (dt) {
          if (this.currentStage?.config?.id === '4-3') {
            window.__E = this;
            const w4 = this.w4;
            if (w4) w4.w4.patience.forEach((s, i) => { if (s.kind === 'frond') w4.patience[i] = { level: 1, stillFor: 0, done: true, lift: 0 }; });
            const p = this.player;
            if (FS.at) Object.assign(p, { x: FS.at[0], y: FS.at[1], vx: 0, vy: 0, grounded: true });
          }
          const v = U.call(this, dt);
          if (FS.at && this.currentStage?.config?.id === '4-3') Object.assign(this.player, { x: FS.at[0], y: FS.at[1], vx: 0, vy: 0, grounded: true });
          return v;
        };
        em.GameEngine.prototype.render = function (...a) {
          n = 0;
          const t = performance.now();
          const v = R.apply(this, a);
          if (FS.rec) FS.frames.push({ n, ms: +(performance.now() - t).toFixed(2), x: Math.round(this.player.x), cx: Math.round(this.camera?.x ?? 0) });
          return v;
        };
        FS.hooked = true;
      } catch { await new Promise((r) => setTimeout(r, 50)); }
    }
  })();
});
const page = await ctx.newPage();
const errs = [];
page.on('pageerror', (e) => errs.push(e.message.slice(0, 200)));
await page.goto(`http://127.0.0.1:${port}/index.html?autostart=1&level=4-3&layout=1`, { timeout: 300000 });
for (let k = 0; k < 900; k++) { if (await page.evaluate(() => !!window.__E).catch(() => false)) break; await sleep(500); }
if (!(await page.evaluate(() => !!window.__E).catch(() => false))) { console.log("NO STAGE: 4-3 never started in 450 s"); process.exit(2); }
await sleep(3000);
const rows = [];
for (const [id, bx, by] of BR) for (const [name, dx] of AT) {
  if (ONLY && !ONLY.includes(name)) continue;
  const x = bx + dx;
  await page.evaluate(([x, y]) => { window.__FS.at = [x, y]; }, [x, by]);
  await sleep(1500); // (the camera settles on him)
  // (a Dot card over the view is tapped away, as a reader would)
  await page.evaluate(() => document.querySelector('.dg-bub')?.click()).catch(() => {});
  await sleep(700);
  await page.evaluate(() => { window.__FS.frames = []; window.__FS.rec = true; });
  await sleep(1000);
  const fr = await page.evaluate(() => { window.__FS.rec = false; return window.__FS.frames; });
  const f = `${out}/${label}-${orient}-dsf${DSF}-${id}-${name}-x${x}.png`;
  await page.screenshot({ path: f });
  const ns = fr.map((q) => q.n), ms = fr.map((q) => q.ms).sort((a, b) => a - b);
  const p = await page.evaluate(() => ({ x: Math.round(window.__E.player.x), y: Math.round(window.__E.player.y), cx: Math.round(window.__E.camera.x), cy: Math.round(window.__E.camera.y) }));
  rows.push({ id, at: name, x, feet: by, frames: fr.length, drawImageMax: Math.max(...ns), drawImageMin: Math.min(...ns), renderMsMedian: ms[ms.length >> 1], renderMsMax: ms[ms.length - 1], player: p, still: f });
  console.log(JSON.stringify(rows[rows.length - 1]));
}
fs.writeFileSync(`${out}/${label}-${orient}-dsf${DSF}.json`, JSON.stringify({ label, orient, DSF, rows, errs }, null, 1));
console.log('ERRORS', errs.length, errs.slice(0, 3));
await b.close();
