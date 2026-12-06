// R-165.669 (ENG-CAM31-a): stills of a tower stage with Pokey stood at each side wall, by a turn's vine (the trunk at the wall), from a
// FRESH load of the BUILT page (a development-mode build for the page's __engine hook, served statically; never a dev server, gates.md
// "A proof still comes from the built page"). Upright 390 x 844 and sideways 844 x 390, 2x. Each still's line prints the build tag, his
// body box and the trunk's x on the screen, and the margins from the view's sides (CSS px), so a still is labelled by what the page BUILT.
//   (cd <dist> && python3 -m http.server <port>) &
//   (a draft: build with `import '../tools/engine/draftBoot.ts';` as src/main.tsx's first line, never committed; DRAFT=<id> node ...)
//   node tools/engine/runs/camwall.mjs <port> <out dir> <build tag> <stage> <layout> [turn indexes...]
import fs from 'node:fs';
import path from 'node:path';
const { chromium } = await import(process.env.PW ?? 'playwright');
const [port, out, tagB, id, layout, ...only] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch();
const E = "(typeof window.__engine === 'function' ? window.__engine() : window.__engine)";
for (const [tag, w, h] of [['upright', 390, 844], ['sideways', 844, 390]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
  // (DRAFT=<id>: a draft stage, readied in the page before the game's entry by tools/engine/draftBoot.ts, which the build imports first)
  if (process.env.DRAFT) await ctx.addInitScript((d) => { globalThis.__GEN2_DRAFT = d; }, process.env.DRAFT);
  const p = await ctx.newPage();
  p.on('pageerror', (e) => console.log('ERR', e.message));
  await p.goto(`http://127.0.0.1:${port}/?lessons=off`);
  await p.waitForTimeout(2500);
  await p.evaluate(([id, v]) => window.__play(id, v), [id, +layout]);
  await p.waitForTimeout(4000);
  await p.waitForFunction(() => document.documentElement.dataset.hudCard !== '1', null, { timeout: 30000 }).catch(() => {});
  await p.waitForTimeout(4000);
  const info = await p.evaluate((E) => {
    const e = eval(E); const st = e.currentStage; const T = st?.gen2?.tower;
    return { seed: st?.gen2?.seed ?? null, travel: st?.config?.travel, W: st?.config?.levelWidth, walls: e.walls, view: [e.camera.viewportWidth, e.camera.viewportHeight], turns: (T?.turns ?? []).map((t) => ({ x: t.x, from: t.from, to: t.to })) };
  }, E);
  console.log(tag, id, 'L' + layout, JSON.stringify(info));
  const W = info.W;
  const picks = info.turns.map((t, i) => ({ ...t, i })).filter((t) => (only.length ? only.includes(String(t.i)) : true) && (t.x < 400 || t.x > W - 400));
  for (const t of picks) {
    const side = t.x < W / 2 ? -1 : 1;
    const r = await p.evaluate(([t, side, E]) => {
      const e = eval(E);
      e.isPaused = true;
      const x = side < 0 ? e.walls.minX : e.walls.maxX;
      const top = Math.min(t.from, t.to);
      const under = e.platforms.filter((q) => !q.broken && !q.decorative && x >= q.x && x <= q.x + q.width).sort((a, c) => Math.abs(a.y - top) - Math.abs(c.y - top))[0];
      Object.assign(e.player, { x, y: under ? under.y : top, vx: 0, vy: 0, grounded: true, hanging: false, climbing: false, facing: side, invincibleTimer: 9 });
      for (const hh of e.currentStage?.proto?.hints ?? []) hh.shown = true;
      for (let i = 0; i < 60; i++) { e.player.x = x; e.update(1 / 30); }
      return { x, y: under ? under.y : top };
    }, [t, side, E]);
    for (let i = 0; i < 30; i++) {
      await p.evaluate(([x, E]) => { const e = eval(E); e.player.x = x; e.update(1 / 30); e.clearGuide?.(); e.player.invincibleTimer = 0; e.render(); }, [r.x, E]);
      await p.evaluate(() => new Promise((res) => requestAnimationFrame(() => res(0))));
    }
    const m = await p.evaluate(([t, E]) => {
      const e = eval(E); e.player.invincibleTimer = 0; e.render();
      const c = e.camera, k = c.viewportWidth / window.innerWidth, px = e.player.x, half = 22;
      return { camX: Math.round(c.x), heroL: Math.round((px - half - c.x) / k), heroR: Math.round((px + half - c.x) / k), trunk: Math.round((t.x - c.x) / k), cssW: window.innerWidth };
    }, [t, E]);
    const margin = Math.min(m.heroL, m.cssW - m.heroR);
    const file = path.join(out, `${id}-L${layout}-turn${t.i}-${side < 0 ? 'left' : 'right'}-${tag}-${tagB}.jpg`);
    await p.screenshot({ path: file, type: 'jpeg', quality: 80 });
    console.log(`STILL ${path.basename(file)} at x=${r.x} y=${Math.round(r.y)} camX=${m.camX} body(css)=[${m.heroL},${m.heroR}] trunk(css)=${m.trunk} viewCss=${m.cssW} margin=${margin}`);
  }
  await p.context().close();
}
await b.close();
