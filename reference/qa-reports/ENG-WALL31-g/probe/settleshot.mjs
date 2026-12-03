// ENG-WALL31-g (f's step 4, the lead's note (3)): ENG-WALL31-e's probe/settleshot.mjs with the CAMERA SETTLED after the placed start and
// the piece under him read from the ENGINE. e's L64 Easy upright still had Pokey at the screen's right edge and the slab's right end cut
// off: the camera had not caught up after the placed start (45 frames moved him into place, not the camera's eased follow).
// Here: a FRESH load of the BUILT page (development build, for its __engine hook; served statically), upright 390 x 844 and sideways
// 844 x 390 at 2x. Pokey set down 6 px over the run at rest, then the engine's own update with no input (never pinned, CI #127):
// 45 frames, then on until the camera has not moved 0.25 px for 10 frames running (cap 600), the camera never set by hand.
// The dump is read from the engine after that: feet y = player.y (landings set p.y = plat.y, engine.ts:2985 on the kit merge 3fbbdc2bc, 2976 on this branch), grounded, the piece the
// engine stands him on (its standingOnId), its top y and |feet - top| (within 2 px), the run and its end x, the camera's view and which
// of the run's ends, the gap and the pieces either side of it are in frame (in world x/y against the view).
// usage: node settleshot.mjs <port> <out dir> <tag> <stage> <layout> <normal|easy> <end x> <run y> <dir -1|1> <his x>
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
    Object.assign(e.player, { x: his, y: y - 6, vx: 0, vy: 0, grounded: false, hanging: false, climbing: false, facing: dir, invincibleTimer: 0 });
    for (const hh of e.currentStage?.proto?.hints ?? []) hh.shown = true;
    for (let i = 0; i < 45; i++) e.update(1 / 30);
    const at45 = { x: +e.player.x.toFixed(2), y: +e.player.y.toFixed(2), g: e.player.grounded };
    // (the camera's own eased follow, run on by the engine until it rests; never set by hand)
    let still = 0, k = 0, cx = e.camera.x, cy = e.camera.y;
    for (; k < 600 && still < 10; k++) { e.update(1 / 30); const d = Math.max(Math.abs(e.camera.x - cx), Math.abs(e.camera.y - cy)); still = d < 0.25 ? still + 1 : 0; cx = e.camera.x; cy = e.camera.y; }
    e.clearGuide?.();
    const P = e.player;
    const on = e.platforms.find((q) => q.id === e.standingOnId);
    const vw = e.camera.viewportWidth, vh = e.camera.viewportHeight;
    const inX = (x) => x >= e.camera.x && x <= e.camera.x + vw, inY = (yy) => yy >= e.camera.y && yy <= e.camera.y + vh;
    const near = e.platforms.filter((q) => !q.decorative && q !== run && Math.abs(q.y - y) < 200 && q.x < end + 250 && q.x + q.width > end - 250)
      .map((q) => ({ x: [Math.round(q.x), Math.round(q.x + q.width)], top: Math.round(q.y), inFrame: (inX(q.x) || inX(q.x + q.width)) && inY(q.y) }));
    return { seed: e.currentStage?.gen2?.seed, easy: e.easy, after45: at45, cameraFramesToRest: k, cameraRested: still >= 10,
      feetY: +P.y.toFixed(2), x: +P.x.toFixed(2), vx: P.vx, vy: P.vy, grounded: P.grounded, settled: P.grounded && Math.abs(P.y - at45.y) < 0.01,
      engineOn: on ? { id: on.id, x: [Math.round(on.x), Math.round(on.x + on.width)], top: +on.y.toFixed(2), type: on.type, feetMinusTop: +Math.abs(P.y - on.y).toFixed(2) } : null,
      run: run ? [run.x, run.x + run.width, run.y, run.height] : null, endX: run ? (dir < 0 ? run.x : run.x + run.width) : null,
      view: { x: Math.round(e.camera.x), y: Math.round(e.camera.y), w: Math.round(vw), h: Math.round(vh), zoom: e.zoom },
      inFrame: run ? { trimmedEnd: inX(end) && inY(y), otherEnd: inX(dir < 0 ? run.x + run.width : run.x), pokey: inX(P.x) && inY(P.y) } : null, near };
  }, [end, y, dir, his, E]);
  for (let i = 0; i < 6; i++) { await p.evaluate(([E]) => { const e = eval(E); e.render(); }, [E]); await p.evaluate(() => new Promise((res) => requestAnimationFrame(() => res(0)))); }
  const file = path.join(out, `${id}-L${layout}-${diff}-end${end}-${tag}-${tagB}.jpg`);
  await p.screenshot({ path: file, type: 'jpeg', quality: 82 });
  console.log(`STILL ${path.basename(file)} DUMP ${JSON.stringify(dump)}`);
  await ctx.close();
}
await b.close();
