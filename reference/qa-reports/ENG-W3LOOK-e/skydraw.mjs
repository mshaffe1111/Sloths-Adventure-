// ENG-W3LOOK-e (box d's step 4): the draw check on 3-1 WITH THE SKY AWAKE, upright and sideways, judged by tools/perf/drawcheck.mjs itself.
// 3-1 is not in limits.json's scenarios and the sky only wakes after he stands still on the lip, so the stock harness never sees it.
// This plays the real 3-1 draft page (a vite dev server of the tree under test on :5199), sets the sky on the lip exactly as box d's sky.mjs
// does, stands him still to the held moment (frame 126) and then to shelf 1 (frame 291), lets the art there settle (rendered frames with
// real time between them, as run.mjs's SETTLE does: the first frames after a jump bake and decode), and then counts COUNT frames of
// Engine.render at q0 through tools/perf/instrument.js (the harness's own recorder; S.main = the game canvas, else every call is
// counted as offscreen and the judge sees zeros). It writes port.json/land.json in run.mjs's shape, so
// `DRAWCHECK_RESULTS=<out> node tools/perf/drawcheck.mjs` judges them against limits.json, unchanged.
// NOSKY=1: the same spots with the sky never set (3-1's own baseline, to tell the sky's cost from the stage's).
// Usage (from the repo root): npx tsx reference/qa-reports/ENG-W3LOOK-e/skydraw.mjs <outdir>
import fs from 'node:fs'; import path from 'node:path';
import { SKY } from '../../../src/game/glowSky.ts';
const { chromium } = await import('/opt/node-tools/node_modules/playwright/index.mjs');
const [out] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const COUNT = 10, SETTLE = 12, NOSKY = !!process.env.NOSKY; const E = "(typeof window.__engine === 'function' ? window.__engine() : window.__engine)";
const b = await chromium.launch();
for (const [orient, w, h] of [['port', 412, 915], ['land', 915, 412]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  await ctx.addInitScript({ path: path.resolve('tools/perf/instrument.js') });
  await ctx.addInitScript((d) => { globalThis.__GEN2_DRAFT = d; try { localStorage.setItem('sloth_difficulty', 'normal'); } catch {} }, '3-1');
  await ctx.route(/\/src\/main\.tsx(\?.*)?$/, async (r) => { const resp = await r.fetch(); r.fulfill({ response: resp, body: `import "/tools/engine/draftBoot.ts";\n${await resp.text()}` }); });
  const p = await ctx.newPage(); const errors = [];
  p.on('pageerror', (e) => errors.push(e.message.slice(0, 200)));
  await p.goto('http://127.0.0.1:5199/?lessons=off'); await p.waitForTimeout(3000);
  await p.evaluate(() => window.__play('3-1', 1)); await p.waitForTimeout(6000);
  await p.waitForFunction(() => document.documentElement.dataset.hudCard !== '1', null, { timeout: 30000 }).catch(() => {});
  await p.waitForTimeout(1500);
  const set = await p.evaluate(([E, ABOVE, BELOW, NOSKY]) => {
    const e = eval(E); e.isPaused = true; const st = e.currentStage; const S = window.__perf;
    if (e.quality !== 0) { e.quality = 0; e.resizeCanvas(); }
    const sec = st.gen2.sections.find((s) => s.template === 'w3-31-sig-lip-fall'); if (!sec) return { error: 'no lip-fall brick' };
    const g = st.gen2.tower.route.legs.find((l) => l.uid === sec.uid); const lo = Math.min(g.entry.y, g.exit.y), hi = Math.max(g.entry.y, g.exit.y);
    const ps = e.platforms.filter((q) => !q.decorative && !q.soil && q.x + q.width > sec.x0 && q.x < sec.x1 && q.y > lo - 5 && q.y < hi + 5).sort((a, c) => a.y - c.y);
    const A = ps[0], B = ps.find((q) => q.y - A.y >= 185 && q.y - A.y <= 205), c = ps.find((q) => B && B.y - q.y >= 40 && B.y - q.y <= 60 && q.width >= 140 && q.width <= 160);
    if (!c) return { error: 'no lip piece' };
    const z = st.zones.find((q) => q.kind === 'dark' && q.glow && c.x < q.x1 && c.x + c.width > q.x0 && c.y >= q.top && c.y <= q.bottom);
    const lip = { x0: c.x, x1: c.x + c.width, y: c.y }; const box = { lip, x0: z.x0, x1: z.x1, top: lip.y - ABOVE, bottom: lip.y + BELOW };
    if (!NOSKY) z.sky = box; window.__skyBox = box; window.__skyZone = z;
    Object.assign(e.player, { x: (lip.x0 + lip.x1) / 2, y: lip.y, vx: 0, vy: 0, grounded: true, hanging: false, climbing: false, facing: -1, invincibleTimer: 0 });
    e.glowStill = 0; e.glowWake.clear(); e.skyWoke.clear();
    for (let i = 0; i < 20; i++) { e.player.vx = 0; e.update(1 / 30); }
    e.skyWoke.clear(); e.glowWake.clear(); e.glowStill = 0;
    S.reset(); S.main = e.canvas; return { lip };
  }, [E, SKY.above, SKY.below, NOSKY]);
  if (set.error) { console.log(orient, set.error); fs.writeFileSync(path.join(out, `${orient}.json`), JSON.stringify({ results: [{ scenario: '3-1-sky', orient, error: set.error }] })); await ctx.close(); continue; }
  const spots = []; let done = 0;
  for (const [frames, shelf] of [[126, 0], [291, 1]]) {
    await p.evaluate(([E, frames, done, shelf]) => {
      const e = eval(E); const L = window.__skyBox.lip, box = window.__skyBox;
      if (shelf) {
        const qs = e.platforms.filter((q) => !q.decorative && !q.soil && q.width >= 60 && q.x < box.x1 && q.x + q.width > box.x0 && q.y > L.y + 100 && q.y < L.y + 1500).sort((a, c) => a.y - c.y);
        const lv = []; for (const q of qs) if (!lv.length || q.y - lv[lv.length - 1].y > 100) lv.push(q);
        const q = lv[0]; if (q) Object.assign(e.player, { x: q.x + q.width / 2, y: q.y, vx: 0, vy: 0, grounded: true });
      }
      for (let i = done; i < frames; i++) { e.player.vx = 0; e.update(1 / 30); }
    }, [E, frames, done, shelf]);
    done = frames;
    // (the settle: rendered frames with real time between them, so the art at this spot is baked and decoded before counting)
    for (let k = 0; k < SETTLE; k++) { await p.evaluate((E) => { const e = eval(E); e.update(1 / 30); e.render(); }, E); await p.waitForTimeout(150); }
    done += SETTLE;
    const spot = await p.evaluate(([E, COUNT, si]) => {
      const e = eval(E); const S = window.__perf; const z = window.__skyZone;
      S.install();
      for (let k = 0; k < COUNT; k++) { e.update(1 / 30); S.beginFrame({ spot: si }); e.render(); S.endFrame(); }
      S.uninstall();
      return { x: Math.round(e.player.x), y: Math.round(e.player.y), canvas: `${e.canvas.width}x${e.canvas.height}`, quality: e.quality, awake: !!e.skyWoke.get(z), skyZ: +e.skyZ.toFixed(3), keep: e.skyKeep.length };
    }, [E, COUNT, spots.length]);
    done += COUNT; spots.push(spot);
  }
  const d = await p.evaluate(() => window.__perf.dump());
  const res = { scenario: NOSKY ? '3-1-nosky' : '3-1-sky', orient, spots, ...d, errors };
  fs.writeFileSync(path.join(out, `${orient}.json`), JSON.stringify({ results: [res] }));
  console.log(orient, JSON.stringify({ spots, frames: d.frames.length, sites: d.sites.length }), errors.length ? `errors: ${errors.slice(0, 2)}` : '');
  await ctx.close();
}
await b.close();
