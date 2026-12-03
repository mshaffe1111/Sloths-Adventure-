// ENG-WALL31-e (R-165.684 ruling 5): the AFTER stills of a trimmed bough end from a FRESH load of the BUILT page (a development-mode build,
// for its __engine hook; served statically), upright 390 x 844 and sideways 844 x 390 at 2x. Pokey is SETTLED BY PHYSICS, never pinned
// (CI #127): he is set down 6 px over the run, his middle `his`, at rest, then the engine's own update runs 45 frames with no input, and the
// dump is read from the engine AFTER that: his feet y, grounded, the piece under him, the run's top y and its end x (the trimmed end).
// usage: node probe/settleshot.mjs <port> <out dir> <tag> <stage> <layout> <normal|easy> <end x> <run y> <dir -1|1> <his x>
import fs from 'node:fs';
import path from 'node:path';
const pw = await import(process.env.PW ?? 'playwright'); const chromium = pw.chromium ?? pw.default.chromium;
const [port, out, tagB, id, layout, diff, ex, ey, dr, hx] = process.argv.slice(2);
const end = +ex, y = +ey, dir = +dr, his = +hx;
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
  const dump = await p.evaluate(([end, y, dir, his, E]) => {
    const e = eval(E);
    e.isPaused = true;
    const run = e.platforms.find((q) => !q.decorative && Math.abs(q.y - y) <= 1 && Math.abs((dir < 0 ? q.x : q.x + q.width) - end) <= 1);
    // (set down over the run at rest, then the engine's own physics: no input, 45 frames)
    Object.assign(e.player, { x: his, y: y - 6, vx: 0, vy: 0, grounded: false, hanging: false, climbing: false, facing: dir, invincibleTimer: 0 });
    for (const hh of e.currentStage?.proto?.hints ?? []) hh.shown = true;
    for (let i = 0; i < 45; i++) e.update(1 / 30);
    e.clearGuide?.();
    const P = e.player;
    const under = e.platforms.filter((q) => !q.decorative && Math.abs(q.y - P.y) <= 2 && q.x <= P.x + 12 && q.x + q.width >= P.x - 12)[0];
    const flags = (e.checkpoints ?? e.currentStage?.checkpoints ?? []).map((c) => [Math.round(c.x), Math.round(c.y)]).filter(([cx, cy]) => Math.abs(cy - y) < 400 && Math.abs(cx - end) < 500);
    return { seed: e.currentStage?.gen2?.seed, easy: e.easy, feetY: +P.y.toFixed(2), x: +P.x.toFixed(2), vx: P.vx, vy: P.vy, grounded: P.grounded,
      under: under ? [Math.round(under.x), Math.round(under.x + under.width), +under.y.toFixed(2), under.height, under.type] : null,
      run: run ? [run.x, run.x + run.width, run.y, run.height] : null, endX: run ? (dir < 0 ? run.x : run.x + run.width) : null, flagsNear: flags };
  }, [end, y, dir, his, E]);
  for (let i = 0; i < 6; i++) { await p.evaluate(([E]) => { const e = eval(E); e.render(); }, [E]); await p.evaluate(() => new Promise((res) => requestAnimationFrame(() => res(0)))); }
  const file = path.join(out, `${id}-L${layout}-${diff}-end${end}-${tag}-${tagB}.jpg`);
  await p.screenshot({ path: file, type: 'jpeg', quality: 82 });
  console.log(`STILL ${path.basename(file)} DUMP ${JSON.stringify(dump)}`);
  await ctx.close();
}
await b.close();
