// job 11e: on a FRESH page (new context, empty cache), at 3-9's first engine frame after the title card: is every w39Art picture and
// every friendsArt picture baked? (a piece whose picture is not baked draws its code stand-in that frame). A still of that frame.
//   node firstframe39.mjs <upright|sideways> <out.json> <port>
import { createRequire } from 'node:module';
import fs from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const [orient, out, port] = process.argv.slice(2);
const vp = orient === 'upright' ? { width: 390, height: 844 } : { width: 844, height: 390 };
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await ctx.route(/script\.google\.com/, (r) => r.abort());
// (a phone's network: every painted picture (.webp) arrives FF_DELAY ms late, as on a slow connection; the dev server's are instant)
const DELAY = Number(process.env.FF_DELAY ?? 0);
if (DELAY) await ctx.route(/\.webp(\?|$)/, async (r) => { await new Promise((s) => setTimeout(s, DELAY)); await r.continue(); });
await ctx.addInitScript(() => {
  try { performance.setResourceTimingBufferSize(100000); localStorage.setItem('sloth_difficulty', 'normal'); localStorage.setItem('sloth_story_w3', '1'); } catch {}
  const R = (window.__FF = { first: null, mumFirst: null, hooked: false });
  (async () => {
    for (let k = 0; k < 600 && !R.hooked; k++) {
      try {
        const em = await import('/src/game/engine.ts');
        const w39 = await import('/src/game/w39Art.ts');
        const fa = await import('/src/game/friendsArt.ts');
        const NAMES = ['mum-stand', 'ball-curl', 'pup-stand', 'pup-curl', 'sal-walk', 'crack', 'mum-stride', 'mum-sniff', 'mum-curl', 'sal-doze', 'crack-lit'];
        const here = (u) => performance.getEntriesByName(u).some((x) => x.responseEnd > 0);
        const ready = () => ({ w39: w39.W39_URLS.filter((u) => !here(u)).map((u) => u.split('/').pop().split('?')[0]), friends: fa.friendsArtReady() });
        const D = em.GameEngine.prototype.render ?? em.GameEngine.prototype.draw;
        const key = em.GameEngine.prototype.render ? 'render' : 'draw';
        em.GameEngine.prototype[key] = function (...a) {
          if (this.currentStage?.config?.id === '3-9') {
            window.__E39 = this;
            if (!R.first) R.first = { t: performance.now(), g: this.gameTime, x: this.player.x, notBaked: ready() };
            const mum = (this.enemies ?? []).find((e) => e.type === 'pangolinMum');
            const cam = this.camera;
            if (mum && !R.mumFirst && cam && mum.x > cam.x - 60 && mum.x < cam.x + (this.viewW ?? 800) / (this.zoom ?? 1) + 60) R.mumFirst = { t: performance.now(), g: this.gameTime, notBaked: ready() };
          }
          return D.apply(this, a);
        };
        R.hooked = key;
      } catch { await new Promise((r) => setTimeout(r, 25)); }
    }
  })();
});
const page = await ctx.newPage();
const errs = [];
page.on('pageerror', (e) => errs.push(e.message.slice(0, 200)));
await page.goto(`http://127.0.0.1:${port}/index.html?autostart=1&level=3-9&layout=1`, { timeout: 300000 });
const t0 = Date.now();
let r = null;
while (Date.now() - t0 < 60000) { r = await page.evaluate(() => window.__FF); if (r.first) break; await new Promise((s) => setTimeout(s, 100)); }
// (the title card is its own overlay: wait until its words are gone, then read the pictures at once and take that frame's still)
let afterCard = null;
try {
  await page.waitForFunction(() => !document.body.innerText.includes('Everyone Who Hurried'), null, { timeout: 120000, polling: 16 });
  afterCard = await page.evaluate(async () => {
    const w39 = await import('/src/game/w39Art.ts');
    const fa = await import('/src/game/friendsArt.ts');
    const here = (u) => performance.getEntriesByName(u).some((x) => x.responseEnd > 0);
    const e = window.__E39;
    return { g: e ? +e.gameTime.toFixed(2) : null, notLoadedW39: w39.W39_URLS.filter((u) => !here(u)).map((u) => u.split('/').pop().split('?')[0]), friendsReady: fa.friendsArtReady() };
  });
} catch (err) { afterCard = { error: String(err).slice(0, 200) }; }
await page.screenshot({ path: out.replace(/\.json$/, '-first.png') });
// (the crowd comes as he passes its trigger: step him there, as a walk would, and see the parade's first frames)
let parade = null;
try {
  await page.evaluate(() => { const e = window.__E39; if (e) { e.player.x = 320; } });
  await new Promise((s) => setTimeout(s, 700));
  parade = await page.evaluate(async () => {
    const fa = await import('/src/game/friendsArt.ts');
    const e = window.__E39;
    const run = (e?.parades ?? e?.paradeRun ?? null);
    return { g: e ? +e.gameTime.toFixed(2) : null, x: e ? Math.round(e.player.x) : null, friendsReady: fa.friendsArtReady() };
  });
  await page.screenshot({ path: out.replace(/\.json$/, '-parade.png') });
} catch (err) { parade = { error: String(err).slice(0, 200) }; }
// (and the mum's first frame: step him up to her, as a walk would, and read her pictures the frame she is on screen)
let mum = null;
try {
  await page.evaluate(() => { const e = window.__E39; if (e) e.player.x = 4700; });
  await new Promise((s) => setTimeout(s, 150));
  mum = await page.evaluate(async () => {
    const w39 = await import('/src/game/w39Art.ts');
    const here = (u) => performance.getEntriesByName(u).some((x) => x.responseEnd > 0);
    const e = window.__E39;
    const m = (e?.enemies ?? []).find((q) => q.type === 'pangolinMum');
    return { g: e ? +e.gameTime.toFixed(2) : null, heroX: e ? Math.round(e.player.x) : null, mumX: m ? Math.round(m.x) : null, camX: e?.camera ? Math.round(e.camera.x) : null,
      notLoadedW39: w39.W39_URLS.filter((u) => !here(u)).map((u) => u.split('/').pop().split('?')[0]) };
  });
  await page.screenshot({ path: out.replace(/\.json$/, '-mum.png') });
} catch (err) { mum = { error: String(err).slice(0, 200) }; }
const res = { orient, delayMs: DELAY, hooked: r?.hooked, firstEngineFrame: r?.first, afterCard, parade, mum, errs };
fs.writeFileSync(out, JSON.stringify(res, null, 1));
console.log(JSON.stringify(res));
await b.close();
