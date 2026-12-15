// job 21 (from job 17's m17): at rest under or facing a shelf just out of reach, sideways and upright: where its top and his feet are on screen.
// spot = name:x:facing:shelfY:yHint. Was: On the real page of a stage (direct or not), both shapes. For each
// spot (x he stands at, the edge he faces, facing, the landing's near edge x): he is put at x on the floor there, facing, still, for 3 s;
// then read: the camera, the zoom, the engine's chosen landing (camLand), and the landing's near edge's screen x (css px from the left;
// `seen`: inside the screen by `margin`). A still each.   node m17.mjs <port> <outdir> <level> <setting> <name:x:facing:landX[:yHint]>...
import { createRequire } from 'node:module';
import fs from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const [port, out, level, setting, ...spots] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await chromium.launch();
const res = [];
for (const o of [{ id: 'sideways', vp: { width: 844, height: 390 } }, { id: 'upright', vp: { width: 390, height: 844 } }]) {
  const ctx = await b.newContext({ viewport: o.vp, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  await ctx.addInitScript(([lv, st]) => {
    try { localStorage.setItem('sloth_difficulty', st); for (let w = 1; w <= 10; w++) localStorage.setItem('sloth_story_w' + w, '1'); } catch {}
    (async () => { for (let k = 0; k < 600 && !window.__Eh; k++) { try { const em = await import('/src/game/engine.ts'); const U = em.GameEngine.prototype.update; em.GameEngine.prototype.update = function (dt) { if (this.currentStage?.config?.id === lv) window.__E = this; return U.call(this, dt); }; window.__Eh = true; } catch { await new Promise((r) => setTimeout(r, 25)); } } })();
  }, [level, setting]);
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message.slice(0, 160)));
  await page.goto(`http://127.0.0.1:${port}/index.html?autostart=1&level=${level}&layout=1&lessons=off`, { timeout: 300000 });
  await page.waitForFunction(() => window.__E && (window.__E.inputGrace ?? 0) <= 0, null, { timeout: 120000 });
  await page.waitForFunction(() => document.documentElement.dataset.hudCard !== '1', null, { timeout: 30000 }).catch(() => {});
  await page.evaluate(() => {
    const e = window.__E, R = Object.getPrototypeOf(e).render;
    e.render = function () { const pin = window.__pin; if (pin) Object.assign(this.player, { x: pin.x, y: pin.y, vx: 0, vy: 0, grounded: true, hanging: false, facing: pin.f }); R.call(this); };
  });
  for (const sp of spots) {
    const [name, xs, fs_, lxs, yh] = sp.split(':');
    const x = +xs, f = +fs_, lx = +lxs;
    const r = await page.evaluate(([x, f, yh]) => {
      const e = window.__E;
      const under = e.platforms.filter((q) => !q.broken && x >= q.x && x <= q.x + q.width && (yh ? Math.abs(q.y - yh) < 30 : true)).sort((a, c) => a.y - c.y)[0];
      if (!under) return null;
      window.__pin = { x, y: under.y, f };
      Object.assign(e.player, { x, y: under.y, facing: f });
      e.standingOnId = under.id;
      return { y: under.y, id: under.id, ledge: [under.x, under.x + under.width] };
    }, [x, f, yh ? +yh : 0]);
    // (deterministic: 150 frames stepped at once with him pinned, then the game held still for the shot; the live page's timing made the
    //  same build differ run to run on a tower)
    await page.evaluate(() => {
      const e = window.__E, pin = window.__pin;
      window.__U = window.__U ?? e.update;
      for (let i = 0; i < 150; i++) { Object.assign(e.player, { x: pin.x, y: pin.y, vx: 0, vy: 0, grounded: true, hanging: false, facing: pin.f }); window.__U.call(e, 1 / 30); }
      Object.assign(e.player, { x: pin.x, y: pin.y, vx: 0, vy: 0, grounded: true, hanging: false, facing: pin.f });
      e.update = function () {};
    });
    await sleep(400);
    const m = await page.evaluate(([sy]) => {
      const e = window.__E, z = e.zoom, cssW = e.viewCssW, cssH = e.viewCssH;
      const band = cssH > cssW ? 140 : 112;
      return { cam: [Math.round(e.camera.x), Math.round(e.camera.y), +z.toFixed(3)], css: [cssW, cssH], band, shelfTopCss: Math.round((sy - e.camera.y) * z), feetCss: Math.round((e.player.y - e.camera.y) * z), shelfClear: (sy - e.camera.y) * z >= band, pull: +(e.camUpPull ?? 0).toFixed(2) };
    }, [lx]);
    await page.screenshot({ path: `${out}/${level}-${name}-${o.id}.jpg`, type: 'jpeg', quality: 80 });
    res.push({ shape: o.id, spot: name, stand: r, ...m });
    if (process.env.TURN) {
      // (he turns away from the gap: the view eases back; frames at 0, 0.5 and 1.5 s)
      await page.evaluate(() => { window.__pin.f = -window.__pin.f; });
      let at = 0;
      for (const ms of [0, 500, 1500]) {
        if (ms > at) { await sleep(ms - at); at = ms; }
        const z = await page.evaluate(() => [Math.round(window.__E.camera.x), +window.__E.zoom.toFixed(3)]);
        await page.screenshot({ path: `${out}/${level}-${name}-${o.id}-turn-${ms}ms.jpg`, type: 'jpeg', quality: 80 });
        res.push({ shape: o.id, spot: name + '-turn-' + ms, cam: z });
      }
    }
  }
  await ctx.close();
}
console.log(JSON.stringify(res));
await b.close();
