// ENG-W3LOOK-b: each 3-1 teach card on the REAL page (gen2 draft, lessons ON), Pokey set at the hint's point, the engine run in real time
import fs from 'node:fs'; import path from 'node:path';
const { chromium } = await import('/opt/node-tools/node_modules/playwright/index.mjs');
const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch();
const E = "(typeof window.__engine === 'function' ? window.__engine() : window.__engine)";
for (const [tag, w, h] of [['upright', 412, 915], ['sideways', 915, 412]]) {
  for (let hi = 0; hi < 3; hi++) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await ctx.route(/script\.google\.com/, (r) => r.abort());
    await ctx.addInitScript(() => { globalThis.__GEN2_DRAFT = '3-1'; });
    await ctx.route(/\/src\/main\.tsx(\?.*)?$/, async (r) => { const resp = await r.fetch(); r.fulfill({ response: resp, body: `import "/tools/engine/draftBoot.ts";\n${await resp.text()}` }); });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => console.log('ERR', e.message.slice(0, 200)));
    await p.goto('http://127.0.0.1:5199/'); await p.waitForTimeout(3500);
    await p.evaluate(() => window.__play('3-1', 1)); await p.waitForTimeout(6000);
    await p.waitForFunction(() => document.documentElement.dataset.hudCard !== '1', null, { timeout: 30000 }).catch(() => {});
    const at = await p.evaluate(([hi, E]) => {
      const e = eval(E); const st = e.currentStage; const H = st.proto.hints[hi];
      // mark the earlier teach lines heard (as a player who read them would have)
      for (let k = 0; k < hi; k++) st.proto.hints[k].shown = true;
      const x = H.x; const [y0, y1] = H.band;
      const under = e.platforms.filter((q) => !q.broken && !q.decorative && q.type !== 'bouncy' && x >= q.x && x <= q.x + q.width && q.y >= y0 && q.y <= y1 + 40).sort((a, c) => a.y - c.y)[0];
      const y = under ? under.y : (y0 + y1) / 2;
      Object.assign(e.player, { x, y, vx: 0, vy: 0, grounded: !!under, hanging: false, climbing: false, facing: -1, invincibleTimer: 0 });
      if (e.lives < 3) e.lives = 5;
      return { x, y, under: !!under };
    }, [hi, E]);
    await p.waitForTimeout(3500);
    const read = await p.evaluate((E) => { const e = eval(E); const bub = document.querySelector('.dg-bub'); const r = bub?.getBoundingClientRect(); const cs = bub ? getComputedStyle(bub) : null;
      return { hint: e.stageHint && (e.stageHint.text || JSON.stringify(e.stageHint)).slice(0, 60), guideN: e.guideN, bub: bub ? { text: bub.textContent.slice(0, 70), x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), op: cs.opacity, vis: cs.visibility } : null,
        pokey: (() => { const z = e.camera.zoom ?? 1; return null; })(), px: Math.round(e.player.x), py: Math.round(e.player.y) }; }, E);
    const file = path.join(out, `teach${hi + 1}-${tag}.jpg`);
    await p.screenshot({ path: file, type: 'jpeg', quality: 80 });
    console.log(tag, hi + 1, JSON.stringify(at), JSON.stringify(read));
    await ctx.close();
  }
}
await b.close();
