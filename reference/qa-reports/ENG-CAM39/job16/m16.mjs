// job 16: on the real page of 3-9 (layout 1, normal), the pangolin mum's pup: is it findable? For each shape and each moment, ONE frame's
// canvas calls are recorded with their call sites (as trace14.mjs) and read:
//   pupOnScreen: the pup's own painting drawn in the world inside the screen (draw39 'pup-stand' from puzzlePlay's drawItem)
//   marker:      the want's thing's edge marker drawn (edgeMarker.ts drawThingMark)
//   glow:        the want glow drawn behind it (readable.ts drawAura from puzzlePlay's drawMid)
// Moments: 'mum' (he stands by the mum, her lane, she waiting), 'bank' (he stands on the bank by the pup), 'carried' (he holds it, by the
// mum). A still at each.   node m16.mjs <port> <outdir>
import { createRequire } from 'node:module';
import fs from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const [port, out] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await chromium.launch();
const res = [];
for (const o of [{ id: 'upright', vp: { width: 390, height: 844 } }, { id: 'sideways', vp: { width: 844, height: 390 } }]) {
  const ctx = await b.newContext({ viewport: o.vp, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  await ctx.addInitScript(() => {
    try { localStorage.setItem('sloth_difficulty', 'normal'); for (let w = 1; w <= 10; w++) localStorage.setItem('sloth_story_w' + w, '1'); } catch {}
    window.__rec = null;
    const P = CanvasRenderingContext2D.prototype;
    const site = () => (new Error().stack || '').split('\n').slice(2, 7).join(' < ');
    for (const name of ['drawImage', 'fillRect', 'arc']) {
      const f = P[name];
      P[name] = function (...a) {
        if (window.__rec && this.canvas === window.__recCanvas) {
          let bx = null;
          if (name === 'drawImage') {
            const m = this.getTransform(); const [dx, dy, dw, dh] = a.length === 9 ? a.slice(5) : a.length === 5 ? a.slice(1) : [a[1], a[2], a[0].width, a[0].height];
            bx = [m.a * dx + m.e, m.d * dy + m.f, m.a * (dx + dw) + m.e, m.d * (dy + dh) + m.f];
          }
          window.__rec.push({ m: name, bx, site: site() });
        }
        return f.apply(this, a);
      };
    }
    (async () => { for (let k = 0; k < 600 && !window.__Eh; k++) { try { const em = await import('/src/game/engine.ts'); const U = em.GameEngine.prototype.update; em.GameEngine.prototype.update = function (dt) { if (this.currentStage?.config?.id === '3-9') window.__E = this; return U.call(this, dt); }; window.__Eh = true; } catch { await new Promise((r) => setTimeout(r, 25)); } } })();
  });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message.slice(0, 160)));
  await page.goto(`http://127.0.0.1:${port}/index.html?autostart=1&level=3-9&layout=1`, { timeout: 300000 });
  await page.waitForFunction(() => window.__E && (window.__E.inputGrace ?? 0) <= 0, null, { timeout: 120000 });
  await page.waitForFunction(() => document.documentElement.dataset.hudCard !== '1', null, { timeout: 30000 }).catch(() => {});
  // (he is held where each moment wants him, the game running on)
  await page.evaluate(() => {
    const e = window.__E, R = Object.getPrototypeOf(e).render;
    e.render = function () { const pin = window.__pin; if (pin) Object.assign(this.player, { x: pin.x, y: pin.y, vx: 0, vy: 0, grounded: true, hanging: false }); R.call(this); };
  });
  const pinAt = (x, y) => page.evaluate(([x, y]) => { window.__pin = { x, y }; Object.assign(window.__E.player, { x, y }); }, [x, y]);
  const frame = () => page.evaluate(async () => {
    const cv = [...document.querySelectorAll('canvas')].sort((a, c) => c.width * c.height - a.width * a.height)[0];
    window.__recCanvas = cv; window.__rec = [];
    await new Promise((r) => setTimeout(r, 120));
    const rec = window.__rec; window.__rec = null;
    const W = cv.width, H = cv.height;
    const inside = (bx) => bx && bx[2] > 0 && bx[0] < W && bx[3] > 0 && bx[1] < H;
    const e = window.__E, kit = e.kit;
    const room = kit.rooms.find((r) => r.items.some((it) => it.variant === 'pup'));
    const pup = room?.items.find((it) => it.variant === 'pup');
    return {
      pupOnScreen: rec.some((c) => c.m === 'drawImage' && /drawPupStandIn/.test(c.site) && /drawBack|drawItem/.test(c.site) && !/drawThingIcon/.test(c.site) && inside(c.bx)),
      marker: rec.some((c) => /drawThingMark/.test(c.site)),
      glow: rec.some((c) => c.m === 'drawImage' && /drawAura/.test(c.site) && /drawBack/.test(c.site) && inside(c.bx)),
      pupMode: pup?.mode, pupAt: pup ? [Math.round(pup.x), Math.round(pup.y)] : null, him: [Math.round(e.player.x), Math.round(e.player.y)],
      cam: [Math.round(e.camera.x), Math.round(e.camera.y), +e.zoom.toFixed(3)],
    };
  });
  const row = { shape: o.id, errs };
  // the mum: he stands by her, on her lane's floor
  await pinAt(5560, 1070);
  await sleep(2500);
  row.mum = await frame();
  await page.screenshot({ path: `${out}/3-9-mum-${o.id}.jpg`, type: 'jpeg', quality: 82 });
  // the bank: he stands on its top, short of the pup
  await pinAt(6360, 890);
  await sleep(5000);
  row.bank = await frame();
  await page.screenshot({ path: `${out}/3-9-bank-${o.id}.jpg`, type: 'jpeg', quality: 82 });
  // carried: he holds it, back by the mum
  // (the real pick up: he stands on it and taps, the kit's own control as the engine calls it each frame)
  const tap = () => page.evaluate(() => { const e = window.__E; return e.kit.control({ tap: true, up: false, side: false, sideDir: 0 }, e.kitHost(), e.platforms); });
  await pinAt(6400, 890);
  await sleep(1200);
  row.pick = await tap();
  await sleep(800);
  await pinAt(5560, 1070);
  await sleep(2500);
  row.carried = await frame();
  await page.screenshot({ path: `${out}/3-9-carried-${o.id}.jpg`, type: 'jpeg', quality: 82 });
  // delivered: a tap by her with it in his hands (the kit's own control, as the engine calls it each frame)
  const tr = await page.evaluate(() => { const kit = window.__E.kit; const room = kit.rooms.find((r) => r.items.some((it) => it.variant === 'pup')); const t = room.traders.find((q) => q.spec.keep); return { x: t.x, y: t.y, done: t.done }; });
  row.trader = tr;
  await pinAt(Math.round(tr.x), Math.round(tr.y));
  await sleep(800);
  row.give = await tap();
  await sleep(3000);
  row.delivered = await frame();
  await page.screenshot({ path: `${out}/3-9-delivered-${o.id}.jpg`, type: 'jpeg', quality: 82 });
  res.push(row);
  await ctx.close();
}
console.log(JSON.stringify(res));
await b.close();
