// first look, b64e880403e53e113d0cccb08dd5770f9929e800: stills of the gen2 DRAFT 3-1 on the real page (draftBoot), Pokey placed on a tower leg
// spot = name:leg:share:settleFrames  (settle = frames stepped standing still before the shot; <21 = dark (0.7 s), 60+ = woken)
import fs from 'node:fs'; import path from 'node:path';
const { chromium } = await import('/opt/node-tools/node_modules/playwright/index.mjs');
const [out, diff, ...spots] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch();
const E = "(typeof window.__engine === 'function' ? window.__engine() : window.__engine)";
for (const [tag, w, h] of [['upright', 412, 915], ['sideways', 915, 412]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  await ctx.addInitScript(([d, diff]) => { globalThis.__GEN2_DRAFT = d; try { localStorage.setItem('sloth_difficulty', diff); } catch {} }, ['3-1', diff]);
  await ctx.route(/\/src\/main\.tsx(\?.*)?$/, async (r) => { const resp = await r.fetch(); r.fulfill({ response: resp, body: `import "/tools/engine/draftBoot.ts";\n${await resp.text()}` }); });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => console.log('ERR', e.message.slice(0, 200)));
  await p.goto('http://127.0.0.1:5199/' + (process.env.LESSONS_ON ? '' : '?lessons=off')); await p.waitForTimeout(3000);
  await p.evaluate(() => window.__play('3-1', 1)); await p.waitForTimeout(6000);
  await p.waitForFunction(() => document.documentElement.dataset.hudCard !== '1', null, { timeout: 30000 }).catch(() => {});
  await p.waitForTimeout(2000);
  const built = await p.evaluate((E) => { const e = eval(E); return { seed: e.currentStage.gen2?.seed, diff: e.easy ? "easy" : "normal", code: e.currentStage.gen2?.codeString }; }, E);
  console.log(tag, 'BUILT', JSON.stringify(built));
  for (const spot of spots) {
    const [name, legS, shareS, settleS] = spot.split(':');
    const at = await p.evaluate(([legS, shareS, settleS, E]) => {
      const e = eval(E); e.isPaused = true; const st = e.currentStage, T = st.gen2.tower;
      let x, y, facing = 1;
      if (legS === 'spawn') { x = st.spawnX; y = st.spawnY; }
      else if (legS === 'exit') { x = st.exitTotemX - 140; y = st.exitTotemY; }
      else { const g = T.route.legs[+legS], s = +shareS; x = g.entry.x + (g.exit.x - g.entry.x) * s; facing = g.exit.x < g.entry.x ? -1 : 1; const want = g.entry.y + (g.exit.y - g.entry.y) * s;
        const under = e.platforms.filter((q) => !q.broken && !q.soil && !q.decorative && q.type !== 'bouncy' && x >= q.x && x <= q.x + q.width && q.y >= want - 60).sort((a, c) => Math.abs(a.y - want) - Math.abs(c.y - want))[0]; y = under ? under.y : want; }
      Object.assign(e.player, { x, y, vx: 0, vy: 0, grounded: true, hanging: false, climbing: false, facing, invincibleTimer: 9 });
      if (e.lives < 3) e.lives = 5; e.glowStill = 0; e.glowWake.clear();
      const n = +settleS; for (let i = 0; i < n; i++) { e.player.vx = 0; e.update(1 / 30); }
      return { hints: (st.proto?.hints||[]).map(h=>h.shown?1:0).join(""), guide: JSON.stringify(e.stageHint), n: e.guideN, x: Math.round(e.player.x), y: Math.round(e.player.y), camY: Math.round(e.camera.y), glowStill: +(e.glowStill ?? 0).toFixed?.(2) };
    }, [legS, shareS, settleS, E]);
    if (process.env.UNPAUSE) await p.evaluate((E) => { const e = eval(E); e.isPaused = false; }, E);
    await p.waitForTimeout(+(process.env.WAIT_MS ?? 0));
    if (process.env.UNPAUSE) await p.evaluate((E) => { const e = eval(E); e.isPaused = true; }, E);
    for (let i = 0; i < 12; i++) { await p.evaluate((E) => { const e = eval(E); e.player.invincibleTimer = 0; e.render(); }, E); await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => r(0)))); }
    const file = path.join(out, `${name}-${built.diff}-${tag}.jpg`);
    await p.screenshot({ path: file, type: 'jpeg', quality: 80 });
    console.log('wrote', file, JSON.stringify(at));
  }
  await ctx.close();
}
await b.close();
