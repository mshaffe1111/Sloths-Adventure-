// ENG-WALL31-b (R-165.684 show first): stills of a band end from a FRESH load of the BUILT page (a development-mode build of the tree,
// for its __engine hook; served statically). Pokey stood where the engine holds him at the end (his middle `at`), facing the end,
// upright 390 x 844 and sideways 844 x 390 at 2x. MOCK=<px>: the AFTER mock, the run's end trimmed that far (the plan B trim), drawn only.
// usage: node probe/bandshot.mjs <port> <out dir> <tag> <stage> <layout> <normal|easy> <end x> <run y> <dir> <his x>
import fs from 'node:fs';
import path from 'node:path';
const pw = await import(process.env.PW ?? 'playwright'); const chromium = pw.chromium ?? pw.default.chromium;
const [port, out, tagB, id, layout, diff, ex, ey, dr, hx] = process.argv.slice(2);
const end = +ex, y = +ey, dir = +dr, his = +hx, trim = +(process.env.MOCK ?? 0), drop = +(process.env.DROP ?? 0);
// (DROP=<px>: the AFTER mock shows him that far down the gap, falling: the end is a way off)
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch();
const E = "(typeof window.__engine === 'function' ? window.__engine() : window.__engine)";
for (const [tag, w, h] of [['upright', 390, 844], ['sideways', 844, 390]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
  await ctx.addInitScript((d) => { try { localStorage.setItem('sloth_difficulty', d); } catch {} }, diff);
  const p = await ctx.newPage();
  p.on('pageerror', (e) => console.log('ERR', e.message));
  await p.goto(`http://127.0.0.1:${port}/?lessons=off`);
  await p.waitForTimeout(2500);
  await p.evaluate(([id, v]) => window.__play(id, v), [id, +layout]);
  await p.waitForTimeout(4000);
  await p.waitForFunction(() => document.documentElement.dataset.hudCard !== '1', null, { timeout: 30000 }).catch(() => {});
  await p.waitForTimeout(3000);
  const info = await p.evaluate(([end, y, dir, trim, E]) => {
    const e = eval(E);
    e.isPaused = true;
    const run = e.platforms.find((q) => !q.decorative && Math.abs(q.y - y) <= 1 && Math.abs((dir < 0 ? q.x : q.x + q.width) - end) <= 1);
    if (run && trim) { if (dir < 0) { run.x += trim; run.width -= trim; } else run.width -= trim; }
    return { seed: e.currentStage?.gen2?.seed, easy: e.easy, run: run ? [run.x, run.x + run.width, run.y, run.height] : null };
  }, [end, y, dir, trim, E]);
  console.log(tag, id, 'L' + layout, diff, JSON.stringify(info));
  const x = his + (dir < 0 ? trim : -trim), fy = y + drop;
  for (let i = 0; i < 40; i++) {
    await p.evaluate(([x, y, dir, fall, E]) => {
      const e = eval(E);
      Object.assign(e.player, { x, y, vx: 0, vy: fall ? 220 : 0, grounded: !fall, hanging: false, climbing: false, facing: dir, invincibleTimer: 0 });
      for (const hh of e.currentStage?.proto?.hints ?? []) hh.shown = true;
      e.update(1 / 30); e.player.x = x; e.player.y = y; if (fall) { e.player.grounded = false; e.player.vy = 220; } e.clearGuide?.(); e.render();
    }, [x, fy, dir, drop > 0, E]);
    await p.evaluate(() => new Promise((res) => requestAnimationFrame(() => res(0))));
  }
  const m = await p.evaluate(([E]) => { const e = eval(E); const c = e.camera, k = c.viewportWidth / window.innerWidth; return { px: Math.round(e.player.x), py: Math.round(e.player.y), heroCss: Math.round((e.player.x - c.x) / k), cssW: window.innerWidth }; }, [E]);
  const file = path.join(out, `${id}-L${layout}-${diff}-end${end}-${tag}-${tagB}.jpg`);
  await p.screenshot({ path: file, type: 'jpeg', quality: 82 });
  console.log(`STILL ${path.basename(file)} his middle x=${m.px} y=${m.py} (css ${m.heroCss} of ${m.cssW})`);
  await ctx.close();
}
await b.close();
